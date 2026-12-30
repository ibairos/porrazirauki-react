/** How the standings changed: the arrows of the table and the chart by stage. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import StandingsPage from "pages/standings/StandingsPage";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getStageStandings from "api/getStageStandings";
import getStandings from "api/getStandings";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getStageStandings");
vi.mock("api/getStandings");

const mocked = (fn: unknown) => fn as Mock;

const giro = {code: "giro", name: "Giro", year: 2026, state: "FINISHED", numberOfStages: 21} as Competition;
const tour = {code: "tour", name: "Tour", year: 2026, state: "STARTED", numberOfStages: 21, hasQuestions: true} as Competition;
const vuelta = {code: "vuelta", name: "Vuelta", year: 2026, state: "NOT_STARTED", numberOfStages: 21} as Competition;

const standing = (position: number, user: string, previousPosition: number | null = null) => ({
    position, previousPosition, membershipId: position, user, mine: false, points: 100 - position, value: 150,
    lineupPoints: 100 - position, questionsPoints: 0, penaltyPoints: 0, answeredQuestions: true, completeLineup: true
});

const NAMES = ["Jon", "Ane", "Mikel", "Ane", "Iker", "Nerea", "Unai", "Me"];
// The one who is looking goes up from the first place to the last one.
const progress = (stages: number[], names = NAMES) => ({
    jerseys: null,
    dayWinner: null,
    stages,
    players: names.map((user, index) => ({
        membershipId: index + 1, user, mine: user === "Me", positions: stages.map((_, stage) => stage ? index + 1 : names.length - index),
        points: stages.map((_, stage) => stage ? 80 + (names.length - index) * 10 * stage : (index + 1) * 10)
    }))
});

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
const openByStage = async (...competitions: Competition[]) => {
    open(...competitions);
    await userEvent.click(await screen.findByRole("tab", {name: "Etapa a etapa"}));
    await waitFor(() => expect(getStageStandings).toHaveBeenCalled());
};
const chart = () => {
    const found = createWrapper().findLineChart();
    if (!found) {
        throw new Error("There is no chart.");
    }
    return found;
};
const shown = () => chart().findLegend()?.findItems().map(item => item.getElement().textContent?.trim());
const players = () => {
    const found = createWrapper().findMultiselect();
    if (!found) {
        throw new Error("There is no list of players.");
    }
    return found;
};
const toggle = (membershipId: number) => act(() => players().selectOptionByValue(`${membershipId}`));
const choose = (competition: Competition) => {
    act(() => createWrapper().findSelect()?.openDropdown());
    act(() => createWrapper().findSelect()?.selectOptionByValue(`${competition.code}`));
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Me"}, isSignedIn: true, isAdmin: false, league: {leagueId: 7, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getStandings).mockResolvedValue([standing(1, "Jon")]);
    mocked(getStageStandings).mockReset().mockResolvedValue(progress([1, 2, 4, 0]));
});

test("arrows say what the last stage changed", async () => {
    mocked(getStandings).mockResolvedValue([
        standing(1, "Up", 4), standing(2, "Same", 2), standing(3, "Down", 1), standing(4, "New")
    ]);
    open(tour);
    await screen.findByText("Up");
    const positions = screen.getAllByRole("row").slice(1).map(row => within(row).getAllByRole("cell")[0]);
    expect(positions.map(cell => cell.textContent)).toEqual(["1 3", "2", "3 2", "4"]);
    expect(within(positions[0]).getByRole("img", {name: "Sube 3 puestos en la última etapa"})).toBeInTheDocument();
    expect(within(positions[2]).getByRole("img", {name: "Baja 2 puestos en la última etapa"})).toBeInTheDocument();
    expect(within(positions[1]).queryByRole("img")).not.toBeInTheDocument();
});

test("the chart starts with whoever is looking and the first five", async () => {
    await openByStage(tour);
    // Two players with the same name are told apart by their position.
    await waitFor(() => expect(shown()).toEqual(["Me (Tú)", "Jon", "Ane (2)", "Mikel", "Ane (4)", "Iker"]));
    expect(getStageStandings).toHaveBeenCalledTimes(1);
    expect(mocked(getStageStandings).mock.calls[0].slice(0, 2)).toEqual([tour, {leagueId: 7, name: "Zirauki"}]);
});

test("the text above the chart only talks about questions if there are any", async () => {
    await openByStage(giro, tour);
    expect(screen.getByText(/^El puesto de cada uno .* y las preguntas cuentan en el último punto, «Final»\.$/)).toBeInTheDocument();
    choose(giro);
    expect(await screen.findByText(/^El puesto de cada uno .* finales cuentan en el último punto, «Final»\.$/)).toBeInTheDocument();
});

test("among the first five, nobody is there twice", async () => {
    mocked(getStageStandings).mockResolvedValue(progress([1], ["Jon", "Me", "Ane", "Mikel", "Iker", "Nerea"]));
    await openByStage(tour);
    await waitFor(() => expect(shown()).toEqual(["Me (Tú)", "Jon", "Ane", "Mikel", "Iker"]));
});

test("a player with the same name as whoever is looking doesn't need a number", async () => {
    const {players: rows, ...others} = progress([1], ["Jon", "Me"]);
    mocked(getStageStandings).mockResolvedValue({...others, players: rows.map(row => ({...row, user: "Jon"}))});
    await openByStage(tour);
    await waitFor(() => expect(shown()).toEqual(["Jon (Tú)", "Jon"]));
});

test("players can be added and removed, and nobody changes colour", async () => {
    await openByStage(tour);
    await waitFor(() => expect(shown()).toHaveLength(6));
    const colourOf = (name: string) => chart().findSeries()[shown()?.indexOf(name) ?? -1]
        ?.find("[stroke]")?.getElement().getAttribute("stroke");
    const before = colourOf("Iker");
    expect(before).toBeTruthy();

    act(() => players().openDropdown());
    toggle(1);
    toggle(7);
    expect(shown()).toEqual(["Me (Tú)", "Ane (2)", "Mikel", "Ane (4)", "Iker", "Unai"]);
    expect(colourOf("Iker")).toBe(before);
});

test("without anybody chosen, it says what to do", async () => {
    await openByStage(tour);
    await waitFor(() => expect(shown()).toHaveLength(6));
    act(() => players().openDropdown());
    [1, 2, 3, 4, 5, 8].forEach(toggle);
    expect(chart().findStatusContainer()?.getElement()).toHaveTextContent("Elige al menos un jugador.");
});

test("the box of a stage has its name, and the position, the total and the new points of each player", async () => {
    const {players: rows, ...others} = progress([1, 2, 4, 0]);
    rows[2].points[3] = rows[2].points[2] - 20;  // Mikel, with a penalty
    mocked(getStageStandings).mockResolvedValue({...others, players: rows});
    await openByStage(giro);
    await waitFor(() => expect(shown()).toHaveLength(6));
    const plot = chart().find("[role=\"application\"]")?.getElement() as HTMLElement;
    act(() => plot.focus());
    const read = () => {
        const popover = chart().findDetailPopover();
        return [popover?.findHeader()?.getElement().textContent, popover?.findContent()?.getElement().textContent];
    };
    const points: (string | null | undefined)[][] = [];
    for (let step = 0; step < 4; step++) {
        fireEvent.keyDown(createWrapper().find(":focus")?.getElement() || plot, {key: "ArrowRight", keyCode: 39});
        points.push(read());
    }
    expect(points.map(([stage]) => stage)).toEqual(["1", "2", "4", "Final"]);
    // "_" is a space where the line can't break.
    const box = points.map(([, content]) => content?.replace(/\u00a0/g, "_"));
    expect(box[0]).toMatch(/^1\. Me \(Tú\)80_puntos_\(\+80\)/);
    expect(box[1]).toMatch(/^8\. Me \(Tú\)90_puntos_\(\+10\)/);
    expect(box[3]).toMatch(/^8\. Me \(Tú\)110_puntos_\(\+10\)/);
    expect(box[3]).toContain("1. Jon320_puntos_(+80)");
    expect(box[3]).toContain("3. Mikel180_puntos_(−20)");
});

test("before the first results there is nothing to draw", async () => {
    mocked(getStageStandings).mockResolvedValue(progress([], []));
    await openByStage(tour);
    expect(await screen.findByText("Todavía no hay etapas con puntos.")).toBeInTheDocument();
});

test("a chart that can't be loaded says so", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocked(getStageStandings).mockRejectedValue(new Error("Network Error"));
    await openByStage(tour);
    expect(await screen.findByText("Network Error")).toBeInTheDocument();
});

test("another competition stays in the same tab, with its own players", async () => {
    // It starts with the one under way.
    await openByStage(giro, tour);
    await waitFor(() => expect(shown()).toHaveLength(6));
    act(() => players().openDropdown());
    toggle(1);
    expect(shown()).toHaveLength(5);

    mocked(getStageStandings).mockResolvedValue(progress([1, 2], ["Olatz", "Me"]));
    choose(giro);
    await waitFor(() => expect(shown()).toEqual(["Me (Tú)", "Olatz"]));
});

test("before the start there is only the table", async () => {
    open(vuelta);
    await screen.findByText("Jon");
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(getStageStandings).not.toHaveBeenCalled();
});
