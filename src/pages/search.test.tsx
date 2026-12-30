/**
 * The search over the tables: what somebody writes on a phone, in a hurry and
 * without accents, has to find who they are looking for.
 */
import React from "react";
import type {Mock} from "vitest";
import {render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import LineupPage from "pages/lineup/LineupPage";
import PalmaresPage from "pages/palmares/PalmaresPage";
import StatsPage from "pages/stats/StatsPage";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getPalmares from "api/getPalmares";
import getRiders from "api/getRiders";
import getStats from "api/getStats";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getPalmares");
vi.mock("api/getRiders");
vi.mock("api/getStats");

const mocked = (fn: unknown) => fn as Mock;

const rider = (riderId: number, name: string, team: string, country: string, value: number) => ({
    riderId, name, team, country, value, points: 7, selected: false,
    link: `https://www.procyclingstats.com/rider/${riderId}`, img: "https://commons.wikimedia.org/photo.jpg"
});
const riders = [
    rider(1, "Tadej POGAČAR", "UAE Team Emirates", "Slovenia", 60),
    rider(2, "Søren WÆRENSKJOLD", "Uno-X Mobility", "Norway", 12.5),
    rider(3, "Ben O'CONNOR", "Jayco AlUla", "Australia", 20),
    rider(4, "Isaac DEL TORO", "UAE Team Emirates", "Mexico", 41)
];

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", leagues: []}, isSignedIn: true, isAdmin: false, league: {leagueId: 7, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCompetitions).mockResolvedValue([{
        code: "tour", name: "Tour", year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", teamSize: 12, budget: 150,
        features: ["CAPTAIN"], hasQuestions: false
    }]);
    mocked(getRiders).mockResolvedValue(riders);
    mocked(getStats).mockResolvedValue(riders);
    mocked(getPalmares).mockResolvedValue([
        {position: 1, user: "Iñaki", points: 950, results: []},
        {position: 2, user: "Ane", points: 910, results: []}
    ]);
});

const open = (page: React.ReactElement) => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);
const search = (text: string) => userEvent.type(screen.getByRole("searchbox"), text);
const found = (names: string[]) => {
    const table = within(screen.getAllByRole("table")[0]);
    return names.filter(name => table.queryByText(name));
};
const names = riders.map(({name}) => name);

describe.each([["lineup", <LineupPage/>], ["stats", <StatsPage/>]])("in the %s", (_, page) => {
    test.each([
        ["without accents", "tadej pogacar", ["Tadej POGAČAR"]],
        ["with them", "pogačar", ["Tadej POGAČAR"]],
        ["with other letters", "waerenskjold", ["Søren WÆRENSKJOLD"]],
        ["the other way round", "del toro isaac", ["Isaac DEL TORO"]],
        ["without the apostrophe", "oconnor", ["Ben O'CONNOR"]],
        ["with the apostrophe of a phone", "O’Connor", ["Ben O'CONNOR"]],
        ["by team", "emirates", ["Tadej POGAČAR", "Isaac DEL TORO"]],
        ["by surname and team", "toro uae", ["Isaac DEL TORO"]],
        ["by country", "norway", ["Søren WÆRENSKJOLD"]],
        ["by price", "12.5", ["Søren WÆRENSKJOLD"]],
        ["with a space at the end, as phones leave it", "pogacar ", ["Tadej POGAČAR"]],
        ["only by what is on screen, and not by links", "procyclingstats", []]
    ])("a rider is found %s", async (_case, written, expected) => {
        open(page);
        await screen.findByText("Tadej POGAČAR");
        expect(found(names)).toEqual(names);
        await search(written);
        expect(found(names)).toEqual(expected);
    });
});

test("a player is found without accents too", async () => {
    open(<PalmaresPage/>);
    await screen.findByText("Ane");
    await search("inaki");
    expect(found(["Iñaki", "Ane"])).toEqual(["Iñaki"]);
});
