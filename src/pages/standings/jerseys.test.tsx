/** Who wears each jersey, and what the standings of some races don't have. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import StageStandings from "model/StageStandings";
import StandingsPage from "pages/standings/StandingsPage";
import getCompetitions from "api/getCompetitions";
import getLineups from "api/getLineups";
import getNotifications from "api/getNotifications";
import getStageStandings from "api/getStageStandings";
import getStandings from "api/getStandings";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getLineups");
vi.mock("api/getNotifications");
vi.mock("api/getStageStandings");
vi.mock("api/getStandings");

const mocked = (fn: unknown) => fn as Mock;

const tour = {
    code: "tour_de_france_2027", name: "Tour", year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21, hasQuestions: true
} as Competition;
const itzulia = {...tour, code: "itzulia_2027", name: "Itzulia", kind: "ONE_WEEK", numberOfStages: 6} as Competition;
const sanRemo = {...tour, code: "milano_sanremo_2027", name: "San Remo", kind: "ONE_DAY", numberOfStages: 1, hasQuestions: false} as Competition;

// Two of them have the same name, and the third is the one who is looking.
const NAMES = ["Jon", "Ane", "Ane", "Miren"];
const standings = NAMES.map((user, index) => ({
    position: index + 1, membershipId: index + 1, user, mine: index === 2, points: 100 - index, value: 150, lineupPoints: 100 - index,
    questionsPoints: 0, penaltyPoints: 0, answeredQuestions: true, completeLineup: true
}));
const stageStandings: StageStandings = {
    stages: [1, 2],
    players: NAMES.map((user, index) => ({
        membershipId: index + 1, user, mine: index === 2, positions: [index + 1, index + 1], points: [50 - index, 100 - index]
    })),
    jerseys: {leader: 1, green: 3, mountain: 2},
    dayWinner: {stage: 2, points: 47, membershipIds: [4]}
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
const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve)); });
/** What the summary says: [label, value]. */
const summary = () => createWrapper().findKeyValuePairs()?.findItems()
    .map(item => [item.findLabel(), item.findValue()].map(part => part?.getElement().textContent?.trim()));
const columns = () => within(screen.getAllByRole("table")[0]).getAllByRole("columnheader").map(header => header.textContent);
/** The jerseys next to the name of each player. */
const worn = () => screen.getAllByRole("row").slice(1).map(row => (
    within(within(row).getAllByRole("cell")[1]).queryAllByRole("img").map(icon => icon.getAttribute("aria-label"))
));

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ane"}, isSignedIn: true, isAdmin: false, league: {leagueId: 7, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getStandings).mockResolvedValue(standings);
    mocked(getLineups).mockResolvedValue([{
        membershipId: 1, username: "Jon", points: 60,
        riders: [{riderId: 1, name: "Everybody's favourite", team: "Team", value: 40, points: 60, captain: true, captainBonus: 9}]
    }]);
    mocked(getStageStandings).mockReset().mockResolvedValue(stageStandings);
});

test.each([["a grand tour", tour], ["a race of one week", itzulia]])("%s has jerseys, and a winner of the day", async (_, race) => {
    open(race);
    await waitFor(() => expect(summary()).toEqual([
        ["Líder", "Jon"],
        ["Regularidad", "Ane (Tú)"],
        ["Montaña", "Ane"],
        ["Ganador de la etapa 2", "Miren (47 puntos)"]
    ]));
    expect(worn()).toEqual([["Líder"], ["Montaña"], ["Regularidad"], []]);
    // The table, the summary and the chart share it.
    expect(getStageStandings).toHaveBeenCalledTimes(1);
});

test("whoever ties on the last stage wins it too, and a jersey can be for nobody yet", async () => {
    mocked(getStageStandings).mockResolvedValue({
        ...stageStandings,
        jerseys: {leader: 1, green: 2, mountain: null},
        dayWinner: {stage: 2, points: 47, membershipIds: [1, 4]}
    });
    open(tour);
    await waitFor(() => expect(summary()?.slice(2)).toEqual([
        ["Montaña", "-"],
        ["Ganador de la etapa 2", "Jon, Miren (47 puntos)"]
    ]));
    expect(worn()).toEqual([["Líder"], ["Regularidad"], [], []]);
});

test("without stages with points there is no summary", async () => {
    mocked(getStageStandings).mockResolvedValue({
        stages: [], players: [], jerseys: {leader: null, green: null, mountain: null}, dayWinner: null
    });
    open(tour);
    await screen.findByText("Miren");
    await settle();
    expect(summary()).toBeUndefined();
    expect(worn()).toEqual([[], [], [], []]);
});

test("a race without jerseys has no summary either", async () => {
    mocked(getStageStandings).mockResolvedValue({...stageStandings, jerseys: null, dayWinner: null});
    open(tour);
    await screen.findByText("Miren");
    await settle();
    expect(summary()).toBeUndefined();
    expect(worn()).toEqual([[], [], [], []]);
    expect(screen.getByRole("tab", {name: "Etapa a etapa"})).toBeInTheDocument();
});

test("the table doesn't need the jerseys to be there", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocked(getStageStandings).mockRejectedValue(new Error("Network Error"));
    open(tour);
    await screen.findByText("Miren");
    await settle();
    expect(summary()).toBeUndefined();
    expect(screen.queryByText("Network Error")).not.toBeInTheDocument();
});

test("a race of one day has just a table, without questions", async () => {
    open(sanRemo);
    await screen.findByText("Miren");
    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    await screen.findByText("Everybody's favourite");
    await settle();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(columns()).toEqual(["Puesto", "Usuario", "Puntos totales", "Valor alineación", "Puntos alineación"]);
    expect(getStageStandings).not.toHaveBeenCalled();
    // Nor a stage to choose for the lineups, next to the competition.
    expect(createWrapper().findAllSelects()).toHaveLength(1);
});

test.each([
    ["of one day with questions", {...sanRemo, hasQuestions: true}, true, 1],
    ["of several days with questions", itzulia, true, 2],
    ["of several days without them", {...itzulia, hasQuestions: false}, false, 2]
])("a race %s has their points and answers, or neither", async (_, race, hasQuestions, selects) => {
    open(race);
    await screen.findByText("Miren");
    await userEvent.click(screen.getByRole("button", {name: "Todas las porras"}));
    await screen.findByText("Everybody's favourite");
    expect(!!screen.queryByRole("tab", {name: "Preguntas"})).toBe(hasQuestions);
    expect(columns().includes("Puntos preguntas")).toBe(hasQuestions);
    expect(createWrapper().findAllSelects()).toHaveLength(selects);
});
