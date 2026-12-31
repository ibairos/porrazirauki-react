/** Adding up again the points of a race. */
import type {Mock} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import RecalculatePointsPage from "pages/admin/pages/recalculate_points/RecalculatePointsPage";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import recalculatePoints from "api/recalculatePoints";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/recalculatePoints");

const mocked = (fn: unknown) => fn as Mock;

const tour = {code: "tour", name: "Tour", year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21};
const button = () => screen.getByRole("button", {name: "Recalcular puntos"});

const open = (...competitions: object[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><RecalculatePointsPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(recalculatePoints).mockReset().mockResolvedValue(undefined);
});

test("it says which race it was, and it can be done again", async () => {
    open(tour);
    await waitFor(() => expect(button()).toBeEnabled());
    await userEvent.click(button());
    expect(await screen.findByText("Puntos recalculados correctamente")).toBeInTheDocument();
    expect(screen.getByText("Tour 2027")).toBeInTheDocument();
    expect(recalculatePoints).toHaveBeenCalledExactlyOnceWith(tour, "token");
    expect(button()).toBeEnabled();
});

test("if it fails, it says so", async () => {
    mocked(recalculatePoints).mockRejectedValue(new Error("Network Error"));
    open(tour);
    await waitFor(() => expect(button()).toBeEnabled());
    await userEvent.click(button());
    expect(await screen.findByText("Error al recalcular los puntos")).toBeInTheDocument();
    expect(screen.queryByText("Puntos recalculados correctamente")).not.toBeInTheDocument();
});

test("with no race under way or finished, there is nothing to press", async () => {
    open({...tour, state: "NOT_STARTED"});
    expect(await screen.findByText("Ahora mismo no hay ninguna carrera en marcha.")).toBeInTheDocument();
    expect(screen.queryByRole("button", {name: "Recalcular puntos"})).not.toBeInTheDocument();
});
