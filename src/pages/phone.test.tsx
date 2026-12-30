/**
 * The tables on a phone: only what fits, with what matters in it, and the rest
 * one tap away. On a computer, everything.
 */
import React from "react";
import type {Mock} from "vitest";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import LeaguesPage from "pages/leagues/LeaguesPage";
import LineupPage from "pages/lineup/LineupPage";
import PalmaresPage from "pages/palmares/PalmaresPage";
import StandingsPage from "pages/standings/StandingsPage";
import StatsPage from "pages/stats/StatsPage";
import getCompetitions from "api/getCompetitions";
import getLeagues from "api/getLeagues";
import getNotifications from "api/getNotifications";
import getPalmares from "api/getPalmares";
import getRiders from "api/getRiders";
import getStageStandings from "api/getStageStandings";
import getStandings from "api/getStandings";
import getStats from "api/getStats";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getLeagues");
vi.mock("api/getNotifications");
vi.mock("api/getPalmares");
vi.mock("api/getRiders");
vi.mock("api/getStageStandings");
vi.mock("api/getStandings");
vi.mock("api/getStats");

const mocked = (fn: unknown) => fn as Mock;

const zirauki = {leagueId: 7, name: "Zirauki", members: 12, isPrivate: true};
const pogacar = {
    riderId: 1, name: "Tadej POGAČAR", team: "UAE Team Emirates", country: "Slovenia", value: 60, selected: false,
    points: 1971, efficiency: 32.85, ideal: true, pickedPercentage: 50
};
const race = {
    code: "tour", name: "Tour", year: 2027, kind: "GRAND_TOUR", teamSize: 12, budget: 150, features: [], hasQuestions: false
};

const turnTo = (width: number) => act(() => {
    window.innerWidth = width;
    window.dispatchEvent(new Event("resize"));
});

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", leagues: [zirauki]}, isSignedIn: true, isAdmin: false, league: zirauki
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCompetitions).mockResolvedValue([{...race, state: "STARTED"}]);
    mocked(getRiders).mockResolvedValue([pogacar]);
    mocked(getStats).mockResolvedValue([pogacar]);
    mocked(getStageStandings).mockResolvedValue({stages: [], jerseys: null, players: []});
    mocked(getStandings).mockResolvedValue([
        {membershipId: 1, position: 1, user: "Ane", points: 450, lineupPoints: 450, value: 149.5, mine: true}
    ]);
    mocked(getPalmares).mockResolvedValue([{position: 1, user: "Ane", points: 950, results: []}]);
    mocked(getLeagues).mockResolvedValue([zirauki, {leagueId: 2, name: "Lagunak", members: 5, isPrivate: false}]);
});

afterEach(() => turnTo(1024));

const open = (page: React.ReactElement) => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

/** What the headers and the first row of the table say. */
const table = () => {
    const [headers, first] = within(screen.getAllByRole("table")[0]).getAllByRole("row");
    return {
        // The one of the checkboxes has no text.
        headers: within(headers).getAllByRole("columnheader").map(({textContent}) => textContent?.trim()).filter(Boolean),
        first: within(first).getAllByRole("cell").map(({textContent}) => textContent)
    };
};

describe.each([
    ["standings", <StandingsPage/>, "Ane", ["#", "Usuario", "Puntos"], 5, "450"],
    ["stats", <StatsPage/>, "Tadej POGAČAR", ["Nombre", "Puntos"], 8, "1971"],
    ["palmarés", <PalmaresPage/>, "Ane", ["#", "Usuario", "Puntos"], 7, "950"],
    ["lineup", <LineupPage/>, "Tadej POGAČAR", ["Nombre", "Valor"], 4, "60\u00a0mls."],
    ["leagues", <LeaguesPage/>, "Zirauki", ["Nombre", "Unirse"], 4, "¡Ya perteneces a esta liga!"]
])("the %s", (name, page, text, phoneHeaders, allHeaders, last) => {

    beforeEach(() => {
        // A lineup can only be chosen while the race is open.
        mocked(getCompetitions).mockResolvedValue([{...race, state: name === "lineup" ? "NOT_STARTED" : "STARTED"}]);
    });

    const load = async () => {
        open(page);
        await waitFor(() => expect(table().first.join()).toContain(text));
    };

    test("have on a phone the columns that fit, and every one on a computer", async () => {
        turnTo(390);
        await load();
        expect(table().headers).toEqual(phoneHeaders);
        expect(table().first.at(-1)).toBe(last);

        // Or on the same phone, turned, if it's wide enough.
        turnTo(844);
        expect(table().headers).toHaveLength(allHeaders);
        turnTo(390);
        expect(table().headers).toEqual(phoneHeaders);
    });

    test("have on a phone all of the columns too, for who asks for them", async () => {
        turnTo(390);
        await load();
        await userEvent.click(screen.getByRole("button", {name: "Preferencias"}));
        await userEvent.click(screen.getByRole("checkbox", {name: "Mostrar todas las columnas"}));
        await userEvent.click(screen.getByRole("button", {name: "Confirmar"}));
        expect(table().headers).toHaveLength(allHeaders);
    });

    test("don't ask on a computer which columns to show", async () => {
        await load();
        await userEvent.click(screen.getByRole("button", {name: "Preferencias"}));
        expect(screen.getByRole("button", {name: "Confirmar"})).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", {name: "Mostrar todas las columnas"})).not.toBeInTheDocument();
    });
});

test("what loses its column on a phone and still matters is under the name", async () => {
    turnTo(390);
    const {unmount} = open(<StatsPage/>);
    await screen.findByText("Tadej POGAČAR");
    expect(table().first[0]).toContain("UAE Team Emirates · 60\u00a0mls.");
    unmount();

    open(<LeaguesPage/>);
    await waitFor(() => expect(table().first[0]).toBe("ZiraukiMiembros: 12 · Privada"));
});
