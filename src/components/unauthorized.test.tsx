/** The API answers 403 when a session has expired: the page signs the player out. */
import type {Mock} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import ProtectedRoute from "components/ProtectedRoute";
import {AuthProvider} from "hooks/useAuth";
import LineupPage from "pages/lineup/LineupPage";
import UnauthorizedError from "api/errors/UnauthorizedError";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import saveLineups from "api/saveLineups";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getQuestions");
vi.mock("api/getRiders");
vi.mock("api/saveLineups");

const here = {leagueId: 1, name: "Zirauki"};
const other = {leagueId: 2, name: "Lagunak"};
const saveButton = () => screen.getByRole("button", {name: /^guardar$/i});

const openLineup = () => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter initialEntries={["/lineup"]}>
                <Routes>
                    <Route path="/lineup" element={<ProtectedRoute><LineupPage/></ProtectedRoute>}/>
                    <Route path="/signout" element={<p>Signed out</p>}/>
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", leagues: [here, other]}, isSignedIn: true, isAdmin: false, league: here
    }));
    (getCompetitions as Mock).mockResolvedValue([
        {code: "giro", name: "Giro", year: 2026, state: "NOT_STARTED", kind: "GRAND_TOUR", teamSize: 12, budget: 150}
    ]);
    (getNotifications as Mock).mockResolvedValue([]);
    (getQuestions as Mock).mockResolvedValue([]);
    (getRiders as Mock).mockResolvedValue(Array.from({length: 12}, (_, index) => ({
        riderId: index + 1, name: `Rider ${index + 1}`, team: "Team", value: 10, selected: true, captain: index === 0
    })));
    (saveLineups as Mock).mockResolvedValue(undefined);
    // React and the query cache both report the errors these tests are about.
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

test("a session that expired before opening the page", async () => {
    (getRiders as Mock).mockRejectedValue(new UnauthorizedError());
    openLineup();
    await screen.findByText("Signed out");
});

test("a session that expires with the page open, noticed when saving", async () => {
    (saveLineups as Mock).mockRejectedValue(new UnauthorizedError());
    openLineup();
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await userEvent.click(saveButton());
    await screen.findByText("Signed out");
});

test("any other error is explained in the page, without signing out", async () => {
    (saveLineups as Mock).mockRejectedValue(new Error("Request failed with status code 500"));
    openLineup();
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await userEvent.click(saveButton());
    await screen.findByText("Prueba a intentarlo de nuevo.");
    expect(screen.queryByText("Signed out")).not.toBeInTheDocument();
});

test("a league that can't be copied from doesn't sign the player out", async () => {
    openLineup();
    await waitFor(() => expect(saveButton()).toBeEnabled());
    // Also a 403, but only because the player has left that league meanwhile.
    (getRiders as Mock).mockRejectedValue(new UnauthorizedError());
    await userEvent.click(screen.getByRole("button", {name: "Copiar de otra liga"}));
    await userEvent.click(await screen.findByText("Lagunak"));
    await screen.findByText("Error al copiar de Lagunak");
    expect(saveButton()).toBeInTheDocument();
    expect(screen.queryByText("Signed out")).not.toBeInTheDocument();
});
