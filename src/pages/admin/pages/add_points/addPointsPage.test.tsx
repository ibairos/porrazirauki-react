/** Scoring a race: which stage comes next, and the most combative rider set by hand. */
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
import getCombative from "api/getCombative";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getRiders from "api/getRiders";
import setCombative from "api/setCombative";
import "i18n";

vi.mock("api/addPoints");
vi.mock("api/getCombative");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getRiders");
vi.mock("api/setCombative");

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
const COMBATIVE_STAGE = 2;
const COMBATIVE_RIDER = 3;
const submit = () => screen.getByRole("button", {name: "Submit"});
const save = () => screen.getByRole("button", {name: "Save"});
const ttt = () => screen.queryByRole("checkbox", {name: "TTT"});
const byHand = () => screen.queryByText("Most combative rider, by hand");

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
    await screen.findByText("Points added correctly");
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(addPoints).mockReset().mockResolvedValue({notInCompetition: [], combative: [], withoutCombative: []});
    mocked(getCombative).mockReset().mockResolvedValue([]);
    mocked(setCombative).mockReset().mockResolvedValue(undefined);
    mocked(getRiders).mockResolvedValue([{riderId: 7, name: "Joan BOU"}, {riderId: 8, name: "Ben HEALY"}]);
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

test("a race of one day has nothing to choose, only to score", async () => {
    mocked(getCombative).mockResolvedValue([{stage: 1, riderId: null}]);
    await open(sanRemo);
    expect(createWrapper().findAllSelects()).toHaveLength(1);
    expect(ttt()).not.toBeInTheDocument();
    expect(byHand()).not.toBeInTheDocument();
    await score();
    expect(scored()).toEqual([["sanremo", 1, false]]);
});

test("the most combative rider can be set by hand", async () => {
    mocked(getCombative).mockResolvedValue([{stage: 1, riderId: null}, {stage: 2, riderId: 7}]);
    await open(tour);
    await userEvent.click(await screen.findByText("Most combative rider, by hand"));
    // The last one with points, which is the one that may be missing.
    expect(text(COMBATIVE_STAGE)).toContain("Stage 2");
    expect(text(COMBATIVE_RIDER)).toBe("Joan BOU");
    expect(save()).toBeDisabled();

    choose(COMBATIVE_RIDER, "8");
    choose(COMBATIVE_STAGE, "1");
    expect(text(COMBATIVE_RIDER)).toBe("Nobody");
    choose(COMBATIVE_RIDER, "8");
    mocked(getCombative).mockResolvedValue([{stage: 1, riderId: 8}, {stage: 2, riderId: 7}]);
    await userEvent.click(save());
    await screen.findByText("Most combative of stage 1: Ben HEALY");
    expect(setCombative).toHaveBeenLastCalledWith(tour, 1, 8, "token");
    await waitFor(() => expect(save()).toBeDisabled());

    choose(COMBATIVE_STAGE, "2");
    choose(COMBATIVE_RIDER, "");
    await userEvent.click(save());
    await screen.findByText("Most combative of stage 2: Nobody");
    expect(setCombative).toHaveBeenLastCalledWith(tour, 2, null, "token");
});

test("there is no most combative rider to set before the first stage has points", async () => {
    await open(tour);
    await waitFor(() => expect(getCombative).toHaveBeenCalledTimes(1));
    expect(byHand()).not.toBeInTheDocument();

    mocked(getCombative).mockResolvedValue([{stage: 5, riderId: 7}]);
    await score();
    await waitFor(() => expect(byHand()).toBeInTheDocument());
});
