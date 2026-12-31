/** Scoring a race: which stage comes next. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import AddPointsPage from "pages/admin/pages/add_points/AddPointsPage";
import addPoints from "api/addPoints";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import "i18n";

vi.mock("api/addPoints");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");

const mocked = (fn: unknown) => fn as Mock;

const race = {year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21};
const tour = {...race, code: "tour", name: "Tour", lastStage: 4} as Competition;
const itzulia = {...race, code: "itzulia", name: "Itzulia", kind: "ONE_WEEK", numberOfStages: 6, lastStage: -1} as Competition;
const sanRemo = {...race, code: "sanremo", name: "San Remo", kind: "ONE_DAY", numberOfStages: 1, lastStage: -1} as Competition;

const select = (position: number) => createWrapper().findAllSelects()[position];
const text = (position: number) => select(position).findTrigger().getElement().textContent;
const choose = (position: number, value: string) => {
    act(() => select(position).openDropdown());
    act(() => select(position).selectOptionByValue(value));
};
const COMPETITION = 0;
const STAGE = 1;
const submit = () => screen.getByRole("button", {name: "Añadir puntos"});
const ttt = () => screen.queryByRole("checkbox", {name: "Contrarreloj por equipos"});

const open = async (...competitions: Competition[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><AddPointsPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
    await waitFor(() => expect(submit()).toBeEnabled());
};
/** The stages that have been scored, and whether each was a team time trial. */
const scored = () => mocked(addPoints).mock.calls.map(([competition, stage, isTTT]) => [competition.code, stage, isTTT]);
const score = async () => {
    const times = mocked(addPoints).mock.calls.length;
    await userEvent.click(submit());
    await waitFor(() => expect(addPoints).toHaveBeenCalledTimes(times + 1));
    await screen.findByText("Puntos añadidos correctamente");
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(addPoints).mockReset().mockResolvedValue({notInCompetition: [], combative: [], withoutCombative: []});
});

test.each([
    ["the first one before any has points", {lastStage: -1}, "Etapa 1"],
    ["the one after the last with points", {lastStage: 4}, "Etapa 5"],
    ["the final classifications after the last stage", {lastStage: 21}, "General final"],
    ["the final classifications again at the end", {lastStage: 0}, "General final"],
    ["the final classifications of a shorter race", {lastStage: 6, numberOfStages: 6}, "General final"]
])("it starts with %s", async (_, changes, stage) => {
    await open({...tour, ...changes} as Competition);
    expect(text(STAGE)).toBe(stage);
});

test("another race has another next stage, and that is the one scored", async () => {
    await open(tour, itzulia);
    await userEvent.click(ttt() as HTMLElement);
    await score();
    expect(submit()).toBeDisabled();

    choose(COMPETITION, "itzulia");
    expect(text(STAGE)).toBe("Etapa 1");
    expect(ttt()).not.toBeChecked();
    await waitFor(() => expect(submit()).toBeEnabled());
    await score();

    choose(STAGE, "3");
    await score();
    expect(scored()).toEqual([["tour", 5, true], ["itzulia", 1, false], ["itzulia", 3, false]]);
});

test("one just scored can be scored again from the other source", async () => {
    await open(tour);
    await score();
    expect(submit()).toBeDisabled();
    expect(screen.getByText("Acabas de puntuarla")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", {name: "Fuente alternativa"}));
    await waitFor(() => expect(submit()).toBeEnabled());
    await score();
    expect(mocked(addPoints).mock.calls.map(([, stage, , alternate]) => [stage, alternate])).toEqual([[5, false], [5, true]]);
});

test("one scored as a normal stage can be scored again as a team time trial", async () => {
    await open(tour);
    await score();
    expect(submit()).toBeDisabled();
    await userEvent.click(ttt() as HTMLElement);
    await waitFor(() => expect(submit()).toBeEnabled());
    await score();
    expect(scored()).toEqual([["tour", 5, false], ["tour", 5, true]]);
});

test.each([
    ["another race", () => choose(COMPETITION, "itzulia")],
    ["another race, at the same stage", () => choose(COMPETITION, "giro")],
    ["another stage", () => choose(STAGE, "6")],
    ["a team time trial", () => userEvent.click(ttt() as HTMLElement)],
    ["the other source", () => userEvent.click(screen.getByRole("checkbox", {name: "Fuente alternativa"}))]
])("with %s chosen before it ends, it says what was scored, and the new one isn't done", async (_, change) => {
    let finish: (report: object) => void = () => undefined;
    mocked(addPoints).mockReturnValue(new Promise(resolve => { finish = resolve; }));
    await open(tour, itzulia, {...tour, code: "giro", name: "Giro"});
    choose(COMPETITION, "tour");
    await waitFor(() => expect(text(STAGE)).toBe("Etapa 5"));
    await userEvent.click(submit());
    await change();
    await act(async () => finish({notInCompetition: [], combative: [], withoutCombative: [{stage: 5, name: null}]}));

    expect(await screen.findByText("Tour 2027: Etapa 5")).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Ponerlo a mano"})).toHaveAttribute("href", "/admin/set_combative?competition=tour");
    expect(submit()).toBeEnabled();
    expect(scored()).toEqual([["tour", 5, false]]);
});

test("with no race under way, it says so", async () => {
    mocked(getCompetitions).mockResolvedValue([{...tour, state: "FINISHED"}]);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><AddPointsPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
    expect(await screen.findByText("Ahora mismo no hay ninguna carrera en marcha.")).toBeInTheDocument();
    expect(screen.queryByRole("button", {name: "Añadir puntos"})).not.toBeInTheDocument();
});

test("stages are scored one by one: there is no way to choose them all", async () => {
    await open(itzulia);
    act(() => select(STAGE).openDropdown());
    expect(select(STAGE).findDropdown().findOptions().map(option => option.getElement().textContent)).toEqual([
        "Etapa 1", "Etapa 2", "Etapa 3", "Etapa 4", "Etapa 5", "Etapa 6", "General final"
    ]);
});

test("a race of one day has nothing to choose, only to score", async () => {
    await open(sanRemo);
    expect(createWrapper().findAllSelects()).toHaveLength(1);
    expect(ttt()).not.toBeInTheDocument();
    await score();
    expect(scored()).toEqual([["sanremo", 1, false]]);
    // Without any stage.
    expect(screen.getByText("San Remo 2027")).toBeInTheDocument();
});
