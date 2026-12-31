/** The home page: what there is to do now, before anything else. */
import React from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import {NotificationCode} from "model/NotificationCode";
import HomePage from "pages/home/HomePage";
import LineupPage from "pages/lineup/LineupPage";
import QuestionsPage from "pages/questions/QuestionsPage";
import LeagueSelector from "components/LeagueSelector";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import saveAnswers from "api/saveAnswers";
import saveLineups from "api/saveLineups";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getQuestions");
vi.mock("api/getRiders");
vi.mock("api/saveAnswers");
vi.mock("api/saveLineups");

const mocked = (fn: unknown) => fn as Mock;

const DAY = 24 * 60 * 60 * 1000;
const race = {year: 2027, state: "NOT_STARTED", kind: "ONE_DAY", teamSize: 1, budget: 40, features: ["QUESTIONS"], hasQuestions: true};
const giro = {...race, code: "giro", name: "Giro", closesAt: Date.now() + 5 * DAY} as Competition;
const sanremo = {...race, code: "sanremo", name: "Sanremo", closesAt: Date.now() + 2 * DAY, hasQuestions: false} as Competition;
const byHand = {...race, code: "itzulia", name: "Itzulia"} as Competition;
const tour = {...race, code: "tour", name: "Tour", year: 2026, state: "STARTED", kind: "GRAND_TOUR", lastStage: 13} as Competition;
const vuelta = {...race, code: "vuelta", name: "Vuelta", year: 2026, state: "FINISHED"} as Competition;

const zirauki = {leagueId: 1, name: "Zirauki"};
const lagunak = {leagueId: 2, name: "Lagunak"};
const signIn = (auth = {}) => window.localStorage.setItem("auth", JSON.stringify({
    user: {token: "token", uid: "me", name: "Ane", leagues: [zirauki, lagunak]}, isSignedIn: true, isAdmin: false, league: zirauki, ...auth
}));

beforeEach(() => {
    signIn();
    mocked(getCompetitions).mockReset().mockResolvedValue([giro, vuelta, tour, byHand, sanremo]);
    mocked(getNotifications).mockReset().mockResolvedValue([
        {code: NotificationCode.LINEUP_NOT_DONE, competition: giro},
        {code: NotificationCode.QUESTIONS_NOT_ANSWERED, competition: byHand}
    ]);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

const open = (page: React.ReactElement) => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

/** The cards on the page, in order: their header and, line by line, what they say and where their button goes. */
const cards = () => createWrapper().findAllCards().flatMap(list => list.findItems()).map(card => [
    card.findCardHeader()?.getElement().textContent,
    ...within(card.getElement()).queryAllByRole("link").map(link => `${link.textContent} -> ${link.getAttribute("href")}`)
]);
const card = (name: string) => within(
    createWrapper().findAllCards().flatMap(list => list.findItems())
        .find(item => item.findCardHeader()?.getElement().textContent?.startsWith(name))!.getElement()
);

test("the open races go first, the first to close before, and each one leads to its own page", async () => {
    open(<HomePage/>);
    await screen.findByText("Competiciones abiertas");
    expect(cards()).toEqual([
        ["Sanremo 2027", "Ver mi equipo -> /lineup?competition=sanremo"],
        ["Giro 2027", "Hacer mi equipo -> /lineup?competition=giro", "Ver respuestas -> /questions?competition=giro"],
        ["Itzulia 2027", "Ver mi equipo -> /lineup?competition=itzulia", "Contestar -> /questions?competition=itzulia"],
        ["Tour 2026", "Ver la clasificación -> /standings?competition=tour"]
    ]);
});

test("each one says what is in and what is missing", async () => {
    open(<HomePage/>);
    await screen.findByText("Competiciones abiertas");
    expect(card("Giro").getByText("Te falta el equipo")).toBeInTheDocument();
    expect(card("Giro").getByText("Preguntas contestadas")).toBeInTheDocument();
    expect(card("Itzulia").getByText("Equipo guardado")).toBeInTheDocument();
    expect(card("Itzulia").getByText("Te faltan las preguntas")).toBeInTheDocument();
    // It has none, so there is nothing to say about them.
    expect(card("Sanremo").queryByText(/preguntas/i)).not.toBeInTheDocument();
    expect(card("Tour").getByText("Puntos hasta la etapa 13")).toBeInTheDocument();
});

test("the buttons that look the same say which race they are for", async () => {
    open(<HomePage/>);
    expect(await screen.findByRole("link", {name: "Hacer mi equipo: Giro 2027"})).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Ver mi equipo: Sanremo 2027"})).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Contestar: Itzulia 2027"})).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Ver la clasificación: Tour 2026"})).toBeInTheDocument();
});

test("nothing is said about the teams if it can't be known, but the way there stays", async () => {
    mocked(getNotifications).mockRejectedValue(new Error("offline"));
    open(<HomePage/>);
    await screen.findByText("Competiciones abiertas");
    expect(screen.queryByText("Equipo guardado")).not.toBeInTheDocument();
    expect(screen.queryByText("Te falta el equipo")).not.toBeInTheDocument();
    expect(card("Giro").getByRole("link", {name: /Ver mi equipo/})).toHaveAttribute("href", "/lineup?competition=giro");
});

test("the races wait for what is missing in them, so no button changes on the way", async () => {
    let answer: (notifications: unknown[]) => void = () => undefined;
    mocked(getNotifications).mockReturnValue(new Promise(resolve => { answer = resolve; }));
    open(<HomePage/>);
    await waitFor(() => expect(getCompetitions).toHaveBeenCalled());
    await act(async () => undefined);
    expect(cards()).toEqual([]);
    expect(screen.getByText("Cargando")).toBeInTheDocument();
    await act(async () => answer([]));
    await waitFor(() => expect(cards()).toHaveLength(4));
});

describe("coming back to the page", () => {

    const comeBack = () => act(async () => { window.dispatchEvent(new Event("visibilitychange")); });

    test("asks again what is missing, as it may have been saved on another tab", async () => {
        open(<HomePage/>);
        await screen.findByText("Te falta el equipo");
        mocked(getNotifications).mockResolvedValue([{code: NotificationCode.LINEUP_NOT_DONE, competition: sanremo}]);
        await comeBack();
        await waitFor(() => expect(card("Giro").getByText("Equipo guardado")).toBeInTheDocument());
        expect(card("Sanremo").getByText("Te falta el equipo")).toBeInTheDocument();
    });

    test("says nothing about the teams if it can't be asked again", async () => {
        open(<HomePage/>);
        await screen.findByText("Te falta el equipo");
        mocked(getNotifications).mockRejectedValue(new Error("offline"));
        await comeBack();
        await waitFor(() => expect(screen.queryByText("Equipo guardado")).not.toBeInTheDocument());
        expect(screen.queryByText("Te falta el equipo")).not.toBeInTheDocument();
        expect(cards()).toHaveLength(4);
    });

    test("asks for nothing where there may be a team to save", async () => {
        mocked(getRiders).mockResolvedValue([{riderId: 1, name: "Rider", team: "Team", value: 10, selected: true, captain: false}]);
        mocked(getCompetitions).mockResolvedValue([sanremo]);
        open(<LineupPage/>);
        await screen.findByRole("button", {name: "Guardar"});
        await comeBack();
        expect(getNotifications).toHaveBeenCalledTimes(1);
    });
});

test("somebody without a league sees the races too", async () => {
    signIn({league: undefined});
    open(<HomePage/>);
    await screen.findByText("Competiciones abiertas");
    expect(getNotifications).not.toHaveBeenCalled();
    expect(cards()).toHaveLength(4);
    expect(screen.queryByText("Equipo guardado")).not.toBeInTheDocument();
});

test.each([
    ["only races that are on", [tour], ["Competiciones en marcha"]],
    ["only open ones", [giro], ["Competiciones abiertas"]],
    ["neither", [vuelta], ["Competiciones abiertas"]]
])("with %s, only their part is there", async (_, competitions, titles) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    open(<HomePage/>);
    await screen.findByText(titles[0]);
    expect(screen.queryAllByText(/^Competiciones (abiertas|en marcha)$/).map(title => title.textContent)).toEqual(titles);
    expect(!!screen.queryByText("No hay competiciones abiertas")).toBe(competitions[0] === vuelta);
});

test("not being able to load the races isn't the same as there being none", async () => {
    mocked(getCompetitions).mockRejectedValue(new Error("offline"));
    open(<HomePage/>);
    expect(await screen.findByText("Error al cargar las competiciones")).toBeInTheDocument();
    expect(screen.queryByText("No hay competiciones abiertas")).not.toBeInTheDocument();
});

test("somebody who isn't signed in gets the welcome, and nothing is asked for", async () => {
    window.localStorage.clear();
    open(<HomePage/>);
    expect(screen.getByText(/Bienvenido a la porra de Zirauki/i)).toBeInTheDocument();
    expect(screen.queryByText("Competiciones abiertas")).not.toBeInTheDocument();
    expect(getCompetitions).not.toHaveBeenCalled();
    expect(getNotifications).not.toHaveBeenCalled();
});

describe("the reminders of the menu", () => {

    test("are the ones of the league that is chosen", async () => {
        open(<><LeagueSelector/><HomePage/></>);
        await waitFor(() => expect(getNotifications).toHaveBeenLastCalledWith(zirauki, "token"));
        expect(await screen.findByText("Te falta el equipo")).toBeInTheDocument();
        mocked(getNotifications).mockResolvedValue([]);
        await userEvent.click(screen.getByRole("button", {name: "Lagunak"}));
        await waitFor(() => expect(getNotifications).toHaveBeenLastCalledWith(lagunak, "token"));
        await waitFor(() => expect(card("Giro").getByText("Equipo guardado")).toBeInTheDocument());
    });

    test("go away once the team is saved", async () => {
        mocked(getRiders).mockResolvedValue([{riderId: 1, name: "Rider", team: "Team", value: 10, selected: true, captain: false}]);
        mocked(saveLineups).mockResolvedValue(undefined);
        mocked(getCompetitions).mockResolvedValue([sanremo]);
        open(<LineupPage/>);
        await userEvent.click(await screen.findByRole("button", {name: "Guardar"}));
        await waitFor(() => expect(getNotifications).toHaveBeenCalledTimes(2));
    });

    test("go away once the questions are answered", async () => {
        mocked(getQuestions).mockResolvedValue([{questionId: 1, text: "Who?", answers: [{answerId: 1, text: "Me", selected: true}]}]);
        mocked(saveAnswers).mockResolvedValue(undefined);
        open(<QuestionsPage/>);
        await userEvent.click(await screen.findByRole("button", {name: "Guardar"}));
        await waitFor(() => expect(getNotifications).toHaveBeenCalledTimes(2));
    });
});
