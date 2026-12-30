/** What the admin has left to do, on top of the page. */
import type {Mock} from "vitest";
import {render, screen, waitFor, within} from "@testing-library/react";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {formatStages, getNextStage} from "common/stages";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import AdminPage from "pages/admin/AdminPage";
import getCombative from "api/getCombative";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import "i18n";

vi.mock("api/getCombative");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getQuestions");
vi.mock("api/getRiders");

const mocked = (fn: unknown) => fn as Mock;

const race = {
    year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21, lastStage: 4, hasQuestions: true,
    features: ["QUESTIONS", "COMBATIVE"]
};
const tour = {...race, code: "tour", name: "Tour"} as Competition;
const sanRemo = {...race, code: "sanremo", name: "San Remo", kind: "ONE_DAY", numberOfStages: 1, lastStage: -1} as Competition;
const open = {...race, state: "NOT_STARTED", lastStage: -1};
const giro = {...open, code: "giro", name: "Giro", closesAt: 2} as Competition;
const itzulia = {...open, code: "itzulia", name: "Itzulia", closesAt: 1} as Competition;

/** A stage with points and who was the most combative, if there is one. */
const scored = (...stages: [number, number | null][]) => stages.map(([stage, riderId]) => ({stage, riderId}));
const ALL_SCORED = scored([1, 10], [2, 10], [3, 10], [4, 10]);
const questions = (...states: string[]) => states.map((state, index) => ({questionId: index, state, text: "?", answers: []}));

const cards = () => within(screen.getByRole("list", {name: "Pendiente"})).getAllByRole("listitem");
const names = () => cards().map(card => within(card).getByText(/ 2027$/).textContent);
/** Each thing to do in a card, and where it leads. */
const tasks = (card = cards()[0]) => within(card).queryAllByRole("link").map(link => [link.textContent, link.getAttribute("href")]);

const show = async (...competitions: Competition[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><AdminPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
    await screen.findByRole("list", {name: "Pendiente"});
    await waitFor(() => cards().forEach(card => expect(within(card).queryAllByRole("link").length || card.textContent!.includes("Nada") || card.textContent!.includes("comprobar")).toBeTruthy()));
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCombative).mockReset().mockResolvedValue(ALL_SCORED);
    mocked(getQuestions).mockReset().mockResolvedValue(questions("ANSWERED"));
    mocked(getRiders).mockReset().mockResolvedValue([{riderId: 1, name: "Juan AYUSO"}]);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => {
    vi.restoreAllMocks();
});

test("a race that is on: the next stage, what it lacks, and the way to each page with that race", async () => {
    mocked(getCombative).mockResolvedValue(scored([1, 10], [2, null], [4, null]));
    mocked(getQuestions).mockResolvedValue(questions("NOT_ANSWERED", "ANSWERED", "NOT_ANSWERED"));
    await show(tour);

    expect(tasks()).toEqual([
        ["Puntos de la etapa 5", "/admin/add_points?competition=tour"],
        ["La etapa 3 no tiene puntos", "/admin/add_points?competition=tour"],
        ["Falta el más combativo de las etapas 2, 4", "/admin/set_combative?competition=tour"],
        ["2 preguntas sin respuesta correcta", "/admin/select_answers?competition=tour"]
    ]);
    expect(screen.getByText("Las contrarreloj no tienen.")).toBeInTheDocument();
    expect(screen.queryByText("Nada pendiente")).not.toBeInTheDocument();
});

test("when it's up to date, only the next stage is left", async () => {
    await show(tour);

    expect(tasks().map(([text]) => text)).toEqual(["Puntos de la etapa 5"]);
    expect(screen.queryByText("Las contrarreloj no tienen.")).not.toBeInTheDocument();
});

test.each([
    ["before the first stage", {lastStage: -1}, [], "Puntos de la etapa 1"],
    ["after the last stage", {numberOfStages: 4}, ALL_SCORED, "Puntos de las clasificaciones finales"],
    ["in a race of one day", {kind: "ONE_DAY", numberOfStages: 1, lastStage: -1}, [], "Puntos de la carrera"]
])("what comes next %s", async (_, changes, stages, expected) => {
    mocked(getCombative).mockResolvedValue(stages);
    await show({...tour, ...changes} as Competition);

    expect(tasks().map(([text]) => text)).toEqual([expected]);
});

test.each([
    ["with the final classifications", {numberOfStages: 4, lastStage: 0}, ALL_SCORED],
    ["of one day", {kind: "ONE_DAY", numberOfStages: 1, lastStage: 1}, scored([1, 10])]
])("a race %s only has to be finished, once its questions are answered", async (_, changes, stages) => {
    mocked(getCombative).mockResolvedValue(stages);
    await show({...tour, ...changes} as Competition);

    expect(tasks()).toEqual([["Darla por terminada", "/admin/edit_competition?competition=tour"]]);
});

test("it can't be finished with questions to answer, and it can with a stage without points", async () => {
    mocked(getCombative).mockResolvedValue(ALL_SCORED.slice(1));
    mocked(getQuestions).mockImplementation(async ({code}: Competition) => questions(code === "tour" ? "NOT_ANSWERED" : "ANSWERED"));
    const over = {...tour, numberOfStages: 4, lastStage: 0} as Competition;
    await show(over, {...over, code: "vuelta", name: "Vuelta"});

    expect(cards().map(card => tasks(card).map(([text]) => text))).toEqual([
        ["La etapa 1 no tiene puntos", "1 pregunta sin respuesta correcta"],
        ["La etapa 1 no tiene puntos", "Darla por terminada"]
    ]);
});

test("a race of one day has no number of stage", async () => {
    mocked(getCombative).mockResolvedValue(scored([1, null]));
    await show({...sanRemo, lastStage: 1});

    expect(tasks().map(([text]) => text)).toEqual(["Falta el más combativo", "Darla por terminada"]);
    expect(screen.queryByText("Las contrarreloj no tienen.")).not.toBeInTheDocument();
});

test("what a race doesn't have isn't missing", async () => {
    mocked(getCombative).mockResolvedValue(scored([1, null], [2, null], [3, null], [4, null]));
    await show({...tour, features: [], hasQuestions: false});

    expect(tasks().map(([text]) => text)).toEqual(["Puntos de la etapa 5"]);
    expect(getQuestions).not.toHaveBeenCalled();
});

test("before the start: its riders and its questions", async () => {
    mocked(getRiders).mockImplementation(async ({code}: Competition) => code === "giro" ? [] : [{riderId: 1}]);
    await show({...giro, hasQuestions: false}, itzulia);

    // The one that closes first goes first.
    expect(names()).toEqual(["Itzulia 2027", "Giro 2027"]);
    expect(cards()[0]).toHaveTextContent("Nada pendiente");
    expect(tasks(cards()[0])).toEqual([]);
    expect(tasks(cards()[1])).toEqual([
        ["Añadir ciclistas", "/admin/add_riders?competition=giro"],
        ["Añadir preguntas", "/admin/add_question?competition=giro"]
    ]);
    expect(getCombative).not.toHaveBeenCalled();
});

test("a race without questions doesn't ask for them", async () => {
    await show({...giro, hasQuestions: false, features: []});

    expect(cards()[0]).toHaveTextContent("Nada pendiente");
});

test("the ones that are on go first, and the ones that are over don't appear", async () => {
    await show(giro, {...tour, code: "vuelta", name: "Vuelta", state: "FINISHED"} as Competition, tour, itzulia);

    expect(names()).toEqual(["Tour 2027", "Itzulia 2027", "Giro 2027"]);
});

test("what couldn't be checked isn't taken as done", async () => {
    mocked(getCombative).mockRejectedValue(new Error("Network Error"));
    mocked(getRiders).mockRejectedValue(new Error("Network Error"));
    await show(tour, giro);

    expect(tasks(cards()[0]).map(([text]) => text)).toEqual(["Puntos de la etapa 5"]);
    // It may have riders.
    expect(tasks(cards()[1])).toEqual([]);
    cards().forEach(card => expect(card).toHaveTextContent("No se ha podido comprobar todo."));
    expect(screen.queryByText("Nada pendiente")).not.toBeInTheDocument();
});

test("without a league there is no way to see the questions, and it says so", async () => {
    window.localStorage.setItem("auth", JSON.stringify({user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true}));
    await show(tour);

    expect(getQuestions).not.toHaveBeenCalled();
    expect(cards()[0]).toHaveTextContent("No se ha podido comprobar todo.");
});

test.each([
    ["the first one", {lastStage: -1}, 1],
    ["the one after the last with points", {lastStage: 4}, 5],
    ["the final classifications after the last stage", {lastStage: 21}, 0],
    ["the final classifications again, once they have points", {lastStage: 0}, 0],
    ["always the same in a race of one day", {kind: "ONE_DAY", numberOfStages: 1, lastStage: 1}, 1]
])("the next stage is %s", (_, changes, expected) => {
    expect(getNextStage({...tour, ...changes} as Competition)).toBe(expected);
});

test.each([
    [[3], "3"], [[2, 3], "2, 3"], [[2, 3, 4], "2–4"], [[1, 3, 4, 5, 7, 8, 10], "1, 3–5, 7, 8, 10"], [[], ""]
])("the stages %j are listed as %j", (stages, expected) => {
    expect(formatStages(stages)).toBe(expected);
});

test.each([
    ["without any race to finish", () => mocked(getCompetitions).mockResolvedValue([]), false],
    ["if the races can't be loaded", () => mocked(getCompetitions).mockRejectedValue(new Error("Network Error")), true]
])("%s, the pages are still there", async (_, prepare, failed) => {
    prepare();
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><AdminPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );

    expect(await screen.findByRole("link", {name: "Añadir competición"})).toHaveAttribute("href", "/admin/add_competition");
    await waitFor(() => expect(screen.queryAllByText("Prueba a recargar la página.")).toHaveLength(failed ? 1 : 0));
    expect(getCompetitions).toHaveBeenCalled();
    expect(screen.queryByText("Pendiente")).not.toBeInTheDocument();
});
