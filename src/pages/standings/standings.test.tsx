/** From the standings to everyone's team. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import StandingsPage from "pages/standings/StandingsPage";
import getAnswers from "api/getAnswers";
import getCompetitions from "api/getCompetitions";
import getLineups from "api/getLineups";
import getNotifications from "api/getNotifications";
import getStageStandings from "api/getStageStandings";
import getStandings from "api/getStandings";
import "i18n";

vi.mock("api/getAnswers");
vi.mock("api/getCompetitions");
vi.mock("api/getLineups");
vi.mock("api/getNotifications");
vi.mock("api/getStageStandings");
vi.mock("api/getStandings");

const mocked = (fn: unknown) => fn as Mock;

const giro = {code: "giro", name: "Giro", year: 2026, state: "FINISHED", numberOfStages: 21} as Competition;
const tour = {code: "tour", name: "Tour", year: 2026, state: "STARTED", numberOfStages: 21} as Competition;
const vuelta = {code: "vuelta", name: "Vuelta", year: 2026, state: "NOT_STARTED", numberOfStages: 21} as Competition;

const standing = (position: number, membershipId: number, user: string, mine = false) => ({
    position, membershipId, user, mine, points: 100 - position, value: 150, lineupPoints: 100 - position,
    questionsPoints: 0, penaltyPoints: 0, answeredQuestions: true, completeLineup: true
});

const lineup = (membershipId: number, username: string, rider: string, points: number) => ({
    membershipId, username, points,
    riders: [
        {riderId: 1, name: rider, team: "Team", value: 9.9, points: 40, captain: true, captainBonus: 80},
        {riderId: 2, name: "Everybody's favourite", team: "Team", value: 40, points: 60, captain: false, captainBonus: 0}
    ]
});

const panel = () => createWrapper().findSplitPanel()?.getElement();
const name = (user: string) => screen.findAllByRole("button", {name: `Ver el equipo de ${user}`});
const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve)); });
const choose = (competition: Competition) => {
    const select = createWrapper().findSelect();
    act(() => select?.openDropdown());
    act(() => select?.selectOptionByValue(`${competition.code}`));
};

const open = (...competitions: Competition[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><StandingsPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ane"}, isSignedIn: true, isAdmin: false, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getAnswers).mockResolvedValue({questions: [], answers: []});
    mocked(getStageStandings).mockResolvedValue({stages: [], players: [], jerseys: null, dayWinner: null});
    mocked(getStandings).mockResolvedValue([standing(1, 11, "Jon"), standing(2, 12, "Ane"), standing(3, 13, "Ane", true)]);
    mocked(getLineups).mockImplementation(async (competition: Competition) => [
        lineup(11, "Jon", `${competition.name} star`, 180),
        lineup(12, "Ane", "Rider of the other Ane", 150),
        lineup(13, "Ane", "Rider of mine", 120)
    ]);
});

test("clicking a player opens their team, and clicking another one swaps it", async () => {
    open(tour);
    const [jon] = await name("Jon");
    expect(panel()).toBeUndefined();

    await userEvent.click(jon);
    await waitFor(() => expect(panel()).toHaveTextContent("Tour star Capitán x3"));
    expect(panel()).toHaveTextContent("40 +80");
    expect(panel()).toHaveTextContent("180 puntos");
    expect(screen.getByRole("heading", {name: "Jon"})).toBeInTheDocument();

    // Two players with the same name are still two teams.
    const [first, second] = await name("Ane");
    await userEvent.click(second);
    await waitFor(() => expect(panel()).toHaveTextContent("Rider of mine"));
    expect(panel()).not.toHaveTextContent("Tour star");
    await userEvent.click(first);
    await waitFor(() => expect(panel()).toHaveTextContent("Rider of the other Ane"));

    act(() => createWrapper().findSplitPanel()?.findCloseButton()?.click());
    expect(panel()).toBeUndefined();
});

test("only your own row is marked, even if somebody has the same name", async () => {
    open(tour);
    await name("Jon");
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map(row => !!within(row).queryByText("Tú"))).toEqual([false, false, true]);
});

test("another competition doesn't keep the team of the previous one", async () => {
    open(giro, tour);
    await userEvent.click((await name("Jon"))[0]);
    await waitFor(() => expect(panel()).toHaveTextContent("Tour star"));

    choose(giro);
    await settle();
    expect(panel()).toBeUndefined();

    await userEvent.click((await name("Jon"))[0]);
    await waitFor(() => expect(panel()).toHaveTextContent("Giro star"));
});

test("each competition has its own standings", async () => {
    mocked(getStandings).mockImplementation(async (competition: Competition) => [
        standing(1, 11, `Winner of the ${competition.name}`)
    ]);
    open(giro, tour);
    await name("Winner of the Tour");
    choose(giro);
    await name("Winner of the Giro");
    expect(screen.queryByText("Winner of the Tour")).not.toBeInTheDocument();
});

test("before the start there are no teams to open", async () => {
    open(vuelta);
    await screen.findByText("Jon");
    expect(screen.queryByRole("button", {name: /Ver el equipo/})).not.toBeInTheDocument();
    expect(screen.queryByText("Todas las porras")).not.toBeInTheDocument();
    await settle();
    expect(getLineups).not.toHaveBeenCalled();
});

test("the table of every player waits closed, and loads when it's opened", async () => {
    open(tour);
    await name("Jon");
    await settle();
    expect(getLineups).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    expect(await screen.findByText("Tour star")).toBeInTheDocument();
    expect(screen.getByText("Rider of mine")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    expect(screen.queryByText("Tour star")).not.toBeInTheDocument();
});

test("each lineup is there in full, with no pages to choose from", async () => {
    const riders = Array.from({length: 12}, (_, index) => ({riderId: index, name: `Rider ${index}`, team: "Team", value: 5, points: 10}));
    mocked(getLineups).mockResolvedValue([{membershipId: 11, username: "Jon", points: 120, riders}]);
    open(tour);
    await name("Jon");
    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    await screen.findByText("Rider 11");
    const table = createWrapper().findAllTables().slice(-1)[0];
    expect(table.findRows()).toHaveLength(12);
    expect(table.findPagination()).toBeNull();
    expect(table.findCollectionPreferences()).toBeNull();
});

test("each answer is green if it's right and red if it's wrong, once that is known", async () => {
    const question = (questionId: number, state: string, answerId?: number) => ({
        questionId, state, answerId, text: `Question ${questionId}`,
        answers: ["Yes", "No", "Maybe"].map((text, index) => ({answerId: questionId * 10 + index, text: `${text} ${questionId}`}))
    });
    mocked(getAnswers).mockResolvedValue({
        questions: [question(1, "ANSWERED", 10), question(2, "ANSWERED", 21), question(3, "NOT_ANSWERED")],
        answers: [{username: "Jon", points: 50, userAnswers: [
            {questionId: 1, answerId: 10}, {questionId: 2, answerId: 20}, {questionId: 3, answerId: 31}
        ]}]
    });
    open({...tour, hasQuestions: true});
    await name("Jon");
    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    await userEvent.click(screen.getByRole("tab", {name: "Preguntas"}));
    await screen.findByText("Question 1");

    /** The text of an answer, what its mark says and its color. */
    const describe = (answer: HTMLElement) => [
        answer.textContent?.trim(), within(answer).queryByRole("img")?.getAttribute("aria-label"),
        /color-text-status-([a-z]+)/.exec(answer.outerHTML)?.[1]
    ];
    const answers = createWrapper().findAllTables().slice(-1)[0].findRows().map(row => row.findAll("td")[1].getElement());
    expect(answers.map(describe)).toEqual([
        ["Yes 1", "Acertada", "success"], ["Yes 2", "Fallada", "error"], ["No 3", "Sin resolver", undefined]
    ]);

    // The other possible ones: the right one stands out too.
    await userEvent.click(within(answers[1]).getByRole("button"));
    const possible = within(screen.getByRole("dialog"));
    expect(["Yes 2", "No 2", "Maybe 2"].map(text => describe(possible.getByText(text)))).toEqual([
        ["Yes 2", "Fallada", "error"], ["No 2", "Acertada", "success"], ["Maybe 2", undefined, undefined]
    ]);
});

test("choosing a stage shows the points of that stage", async () => {
    mocked(getLineups).mockImplementation(async (_competition: Competition, stage: number) => [
        lineup(11, "Jon", stage === -1 ? "Star of the race" : `Star of stage ${stage}`, 180)
    ]);
    open(tour);
    await name("Jon");
    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    await screen.findByText("Star of the race");

    const [, stages] = createWrapper().findAllSelects();
    act(() => stages.openDropdown());
    act(() => stages.selectOptionByValue("3"));

    expect(await screen.findByText("Star of stage 3")).toBeInTheDocument();
    expect(screen.queryByText("Star of the race")).not.toBeInTheDocument();
});

test("a team that can't be loaded says so", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocked(getLineups).mockRejectedValue(new Error("Network Error"));
    open(tour);
    await userEvent.click((await name("Jon"))[0]);
    await waitFor(() => expect(panel()).toHaveTextContent("Network Error"));
});
