import type {Mock} from "vitest";
import {render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import PalmaresPage from "pages/palmares/PalmaresPage";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getPalmares from "api/getPalmares";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getPalmares");

const mocked = (fn: unknown) => fn as Mock;
const result = (competitionCode: string, position: number, points: number) => ({competitionCode, position, points});

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", leagues: []}, isSignedIn: true, isAdmin: false, league: {leagueId: 7, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCompetitions).mockResolvedValue([
        {code: "vuelta", name: "Vuelta", year: 2026, state: "STARTED"},
        {code: "tour", name: "Tour", year: 2026, state: "FINISHED"},
        {code: "giro", name: "Giro", year: 2026, state: "FINISHED"}
    ]);
    mocked(getPalmares).mockResolvedValue([
        {position: 1, user: "Jon", points: 950, results: [result("tour", 2, 450), result("giro", 1, 500)]},
        {position: 2, user: "Ane", points: 910, results: [result("tour", 1, 460), result("giro", 4, 450)]},
        {position: 3, user: "Miren", points: 460, results: [result("tour", 1, 460)]},
        {position: 4, user: "Unai", points: 30, results: []}
    ]);
});

const open = () => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter><PalmaresPage/></MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

/** The text of every cell in the body of a table. */
const rows = (table: number) => within(screen.getAllByRole("table")[table]).getAllByRole("row").slice(1)
    .map(row => within(row).getAllByRole("cell").map(cell => cell.textContent));

test("shows points, wins, podiums, best position and entries of every player", async () => {
    open();
    await screen.findByText("Unai");
    expect(rows(0)).toEqual([
        ["1", "Jon", "950", "1", "2", "1", "2"],
        ["2", "Ane", "910", "1", "1", "1", "2"],
        ["3", "Miren", "460", "1", "1", "1", "1"],
        ["4", "Unai", "30", "-", "-", "-", "-"]
    ]);
});

test("shows the winner of every finished competition, or both if they tied", async () => {
    open();
    await screen.findByText("Ganadores");
    expect(rows(1)).toEqual([
        ["Tour 2026", "Ane, Miren", "460"],
        ["Giro 2026", "Jon", "500"]
    ]);
});

test("starts with the grand tours, and can show another kind of race or all of them", async () => {
    const asked = () => mocked(getPalmares).mock.calls.map(([, kind]) => kind);
    open();
    await screen.findByText("Unai");
    expect(screen.getByRole("button", {name: "Grandes vueltas"})).toHaveAttribute("aria-pressed", "true");
    expect(asked()).toEqual(["GRAND_TOUR"]);

    mocked(getPalmares).mockResolvedValue([{position: 1, user: "Olatz", points: 50, results: []}]);
    await userEvent.click(screen.getByRole("button", {name: "Carreras de un día"}));
    await screen.findByText("Olatz");
    expect(screen.queryByText("Unai")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", {name: "Todas"}));
    await waitFor(() => expect(asked()).toEqual(["GRAND_TOUR", "ONE_DAY", undefined]));
});

test("the search only looks at what is on screen", async () => {
    open();
    await screen.findByText("Unai");
    await userEvent.type(screen.getByRole("searchbox"), "je");  // as in [object Object]
    await waitFor(() => expect(screen.queryByText("Unai")).not.toBeInTheDocument());
});

test("no winners are shown before the first competition finishes", async () => {
    mocked(getPalmares).mockResolvedValue([{position: 1, user: "Unai", points: 30, results: []}]);
    open();
    await screen.findByText("Unai");
    await waitFor(() => expect(getCompetitions).toHaveBeenCalled());
    expect(screen.queryByText("Ganadores")).not.toBeInTheDocument();
});

test("a failure to load is explained", async () => {
    mocked(getPalmares).mockRejectedValue(new Error("offline"));
    open();
    await screen.findByText("offline");
    expect(screen.queryByText("Ganadores")).not.toBeInTheDocument();
});
