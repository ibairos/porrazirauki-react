/** Creating a league, from the page where they are all listed. */
import type {Mock} from "vitest";
import {render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import LeaguesPage from "pages/leagues/LeaguesPage";
import LeagueAlreadyExistsError from "api/errors/LeagueAlreadyExistsError";
import createNewLeague from "api/createNewLeague";
import getCompetitions from "api/getCompetitions";
import getLeagues from "api/getLeagues";
import getNotifications from "api/getNotifications";
import "i18n";

vi.mock("api/createNewLeague");
vi.mock("api/getCompetitions");
vi.mock("api/getLeagues");
vi.mock("api/getNotifications");

const zirauki = {leagueId: 1, name: "Zirauki", members: 12, isPrivate: true};
const lagunak = {leagueId: 2, name: "Lagunak", members: 5, isPrivate: false};

/** The name of each league in the table, and what can be done with it. */
const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1)
    .map(row => within(row).getAllByRole("cell").map(cell => cell.textContent?.trim()))
    .map(cells => [cells[0], cells[3]]);

const create = async (name: string) => {
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><LeaguesPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
    await screen.findByText("Lagunak");
    await userEvent.click(screen.getByRole("button", {name: "Nueva liga"}));
    await userEvent.type(within(screen.getByRole("dialog")).getByRole("textbox"), name);
    await userEvent.click(screen.getByRole("button", {name: "Crear liga"}));
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ane", leagues: [zirauki]}, isSignedIn: true, isAdmin: false, league: zirauki
    }));
    (getCompetitions as Mock).mockResolvedValue([]);
    (getNotifications as Mock).mockResolvedValue([]);
    (getLeagues as Mock).mockResolvedValue([zirauki, lagunak]);
});

test("a new league shows in the table and is the one selected, without loading them again", async () => {
    (createNewLeague as Mock).mockResolvedValue({leagueId: 3, name: "Berria", members: 1, isPrivate: false});
    await create("Berria");

    await screen.findByText("¡Liga Berria creada!");
    const mine = "¡Ya perteneces a esta liga!";
    expect(rows()).toEqual([["Zirauki", mine], ["Lagunak", "Unirse"], ["Berria", mine]]);
    expect(screen.getByText(/La liga seleccionada es/)).toHaveTextContent("Berria");
    expect(getLeagues).toHaveBeenCalledTimes(1);
});

test("a name that is taken is explained, and nothing changes", async () => {
    (createNewLeague as Mock).mockRejectedValue(new LeagueAlreadyExistsError());
    await create("Lagunak");

    await screen.findByText("Error al crear la liga Lagunak");
    await waitFor(() => expect(rows()).toHaveLength(2));
    expect(screen.getByText(/La liga seleccionada es/)).toHaveTextContent("Zirauki");
});
