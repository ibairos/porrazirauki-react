/** Competitions that close by themselves at their start time. */
import React from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {fetchApiClient} from "common/fetchApiClient";
import {createQueryClient} from "common/queryClient";
import {formatDateTime, formatTimeLeft} from "common/formatTime";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import HomePage from "pages/home/HomePage";
import LineupPage from "pages/lineup/LineupPage";
import QuestionsPage from "pages/questions/QuestionsPage";
import getNotifications from "api/getNotifications";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import saveLineups from "api/saveLineups";
import i18n from "i18n";

vi.mock("common/fetchApiClient");
vi.mock("api/getNotifications");
vi.mock("api/getQuestions");
vi.mock("api/getRiders");
vi.mock("api/saveLineups");

const mocked = (fn: unknown) => fn as Mock;
const getFromApi = vi.fn();

const HOUR = 60 * 60;
const grandTour = {year: 2027, kind: "GRAND_TOUR", teamSize: 12, budget: 150, features: ["QUESTIONS", "CAPTAIN"], hasQuestions: true};
const giro = (secondsToStart: number | null, state = "NOT_STARTED") => ({
    ...grandTour, code: "giro", name: "Giro", state, secondsToStart
}) as Competition;
const tour = {...grandTour, code: "tour", name: "Tour", state: "NOT_STARTED", secondsToStart: null} as Competition;

const answer = (...competitions: Competition[]) => getFromApi.mockResolvedValue({data: competitions});
/**
 * Only what is due right now: TanStack Query tells the page of an answer in a timer of 0 ms, and the page may ask for
 * more. The fake clock makes that 1 ms if another timer starts it.
 */
const settle = async () => {
    for (let round = 0; round < 3; round++) {
        await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    }
};
const wait = async (seconds: number) => {
    act(() => { vi.advanceTimersByTime(seconds * 1000); });
    await settle();
};

const open = async (page: React.ReactElement) => {
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter>{page}</MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
    await waitFor(() => expect(getFromApi).toHaveBeenCalled());
    await settle();
};

const countdown = () => screen.getByRole("timer");
const saveButton = () => screen.queryByRole("button", {name: /^guardar$/i});

beforeEach(async () => {
    vi.useFakeTimers();
    // A phone that is a year late.
    vi.setSystemTime(new Date(2026, 4, 8, 10));
    await i18n.changeLanguage("es");
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ane"}, isSignedIn: true, isAdmin: false, league: {leagueId: 1, name: "Zirauki"}
    }));
    getFromApi.mockReset();
    mocked(fetchApiClient).mockReturnValue({get: getFromApi});
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getRiders).mockResolvedValue(Array.from({length: 12}, (_, index) => ({
        riderId: index + 1, name: `Rider ${index + 1}`, team: "Team", value: 10, selected: true, captain: index === 0
    })));
    mocked(getQuestions).mockImplementation(async (competition: Competition) => [{
        questionId: 1, text: `${competition.name} question`, answers: [{answerId: 1, text: "Yes", selected: false}]
    }]);
    mocked(saveLineups).mockResolvedValue(undefined);
});

afterEach(() => {
    vi.useRealTimers();
});

describe.each([
    ["home", <HomePage/>],
    ["lineup", <LineupPage/>],
    ["questions", <QuestionsPage/>]
])("the %s page", (_name, page) => {

    test("counts down what the server says is left, whatever the clock of the device", async () => {
        answer(giro(3 * HOUR));
        await open(page);
        expect(countdown()).toHaveTextContent("Cierra en 3 h (viernes, 8 de mayo, 13:00)");

        await wait(60);
        expect(countdown()).toHaveTextContent("Cierra en 2 h 59 min");
    });

    test("says nothing about a competition that is started by hand", async () => {
        answer(tour);
        await open(page);
        expect(screen.queryByRole("timer")).not.toBeInTheDocument();
        expect(screen.getAllByText(/Tour/).length).toBeGreaterThan(0);
    });

    test("asks the server once when the time is over", async () => {
        answer(giro(30));
        await open(page);
        await wait(29);
        expect(getFromApi).toHaveBeenCalledTimes(1);

        answer(giro(null, "STARTED"));
        await wait(1);
        await wait(60);
        expect(getFromApi).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    });

    test("goes on if the start has been put back in the meantime", async () => {
        answer(giro(30));
        await open(page);
        answer(giro(2 * HOUR));
        await wait(30);
        await wait(1);
        expect(countdown()).toHaveTextContent("Cierra en 1 h 59 min");
        expect(getFromApi).toHaveBeenCalledTimes(2);
    });

    test("keeps saying it's over if the server can't be asked", async () => {
        answer(giro(30));
        await open(page);
        vi.spyOn(console, "error").mockImplementation(() => undefined);
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        getFromApi.mockRejectedValue(new Error("offline"));
        await wait(30);
        await wait(60);
        expect(countdown()).toHaveTextContent("El plazo ha terminado.");
        expect(getFromApi).toHaveBeenCalledTimes(2);
    });
});

test("the home page has the countdown of each competition with a start time", async () => {
    answer(giro(3 * HOUR), tour, {...giro(26 * HOUR), code: "vuelta", name: "Vuelta"} as Competition);
    await open(<HomePage/>);
    const cards = createWrapper().findCards()?.findItems() || [];
    expect(cards.map(card => [
        card.findCardHeader()?.getElement().textContent, within(card.getElement()).queryByRole("timer")?.textContent
    ])).toEqual([
        ["Giro 2027", "Cierra en 3 h (viernes, 8 de mayo, 13:00)"],
        ["Vuelta 2027", "Cierra en 1 d 2 h (sábado, 9 de mayo, 12:00)"],
        ["Tour 2027", undefined]
    ]);
});

test("a lineup that closes while it's being filled in can't be saved, and nobody is sent to the questions", async () => {
    answer(giro(30), tour);
    await open(<LineupPage/>);
    await userEvent.click(saveButton() as HTMLElement, {delay: null});
    await settle();
    await wait(1);
    expect(screen.getByText("Te faltan las preguntas de Giro")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", {name: "Quedarme aquí"}), {delay: null});

    answer(giro(null, "STARTED"), tour);
    await wait(29);

    // Still in the Giro, instead of jumping to the Tour without a word.
    expect(screen.getByText("Giro ya ha empezado")).toBeInTheDocument();
    expect(screen.getByText(/cuenta lo último que guardaste/)).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "la clasificación"})).toHaveAttribute("href", "/standings?competition=giro");
    expect(screen.getByRole("button", {name: /Giro/})).toBeInTheDocument();
    expect(createWrapper().findSplitPanel()).toBeNull();
    expect(saveButton()).not.toBeInTheDocument();

    // The other one can still be chosen.
    act(() => createWrapper().findSelect()?.openDropdown());
    act(() => createWrapper().findSelect()?.selectOptionByValue("tour"));
    await settle();
    expect(saveButton()).toBeInTheDocument();
    expect(screen.queryByText("Giro ya ha empezado")).not.toBeInTheDocument();
});

test("the questions close too", async () => {
    answer(giro(30));
    await open(<QuestionsPage/>);
    expect(screen.getByText("Giro question")).toBeInTheDocument();
    answer(giro(null, "STARTED"));
    await wait(30);
    expect(screen.getByText("Giro ya ha empezado")).toBeInTheDocument();
    expect(screen.queryByText("Giro question")).not.toBeInTheDocument();
    // It says why, instead of only that there is no other one.
    expect(screen.queryByText("Ahora mismo no hay ninguna carrera abierta con preguntas.")).not.toBeInTheDocument();
    expect(saveButton()).not.toBeInTheDocument();
});

test.each([
    ["with", true, ["/about", "/standings", "/lineup", "/questions", "/stats", "/leagues"]],
    ["without", false, ["/about", "/standings", "/lineup", "/stats", "/leagues"]]
])("the pages named on the home page are links to them, %s questions", async (_, hasQuestions, hrefs) => {
    answer({...tour, hasQuestions});
    await open(<HomePage/>);
    const text = screen.getByText(/Para ver resultados/).parentElement as HTMLElement;
    expect(within(text).getAllByRole("link").map(link => link.getAttribute("href"))).toEqual(hrefs);
    expect(/preguntas/i.test(text.textContent)).toBe(hasQuestions);
});

describe("in every language", () => {

    test.each([
        [0, "0 s"],
        [1, "1 s"],
        [59_001, "1 min"],
        [90_000, "1 min 30 s"],
        [HOUR * 1000, "1 h"],
        [(5 * HOUR + 61) * 1000, "5 h 1 min"],
        [(24 * HOUR - 1) * 1000, "23 h 59 min"],
        [(3 * 24 + 4) * HOUR * 1000, "3 d 4 h"]
    ])("%d ms are written as %s", (milliseconds, text) => {
        expect(formatTimeLeft(milliseconds, "es")).toBe(text);
    });

    test.each([
        ["es", "Cierra en 3 d 4 h (sábado, 8 de mayo, 13:00)"],
        ["eu", "3 egun 4 h barru itxiko da (larunbata, maiatzaren 8a, 13:00)"],
        ["ca", "Tanca d'aquí a 3 dies 4 h (dissabte, 8 de maig, 13:00)"],
        ["en", "Closes in 3 days 4 hr (Saturday, May 8, 1:00 PM)"]
    ])("the countdown in %s", (language, text) => {
        const closesAt = new Date(2027, 4, 8, 13).getTime();
        expect(i18n.getFixedT(language, "common")("closing.in", {
            left: formatTimeLeft((3 * 24 + 4) * HOUR * 1000, language),
            date: formatDateTime(closesAt, language)
        }).replace(/[\u00a0\u202f]/g, " ")).toBe(text);
    });

    test("the browser is never asked for Basque, because Chrome answers in another language", () => {
        const asked = [
            vi.spyOn(Intl, "NumberFormat"),
            vi.spyOn(Date.prototype, "toLocaleDateString"),
            vi.spyOn(Date.prototype, "toLocaleTimeString")
        ];
        formatTimeLeft(90_000, "eu");
        formatDateTime(0, "eu");
        const languages = asked.flatMap(spy => spy.mock.calls.map(([language]) => language));
        asked.forEach(spy => spy.mockRestore());
        expect(languages).toEqual(["es"]);
    });
});
