/** Adding and removing the penalties of a player. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import AddPenaltyPage from "pages/admin/pages/add_penalty/AddPenaltyPage";
import RemovePenaltyPage from "pages/admin/pages/remove_penalty/RemovePenaltyPage";
import addPenalty from "api/addPenalty";
import getCompetitions from "api/getCompetitions";
import getLeagues from "api/getLeagues";
import getNotifications from "api/getNotifications";
import getUsers from "api/getUsers";
import removePenalty from "api/removePenalty";
import "i18n";

vi.mock("api/addPenalty");
vi.mock("api/getCompetitions");
vi.mock("api/getLeagues");
vi.mock("api/getNotifications");
vi.mock("api/getUsers");
vi.mock("api/removePenalty");

const mocked = (fn: unknown) => fn as Mock;

const ane = {uid: "ane", name: "Ane", email: "ane@example.com"};
const jon = {uid: "jon", name: "Jon", email: "jon@example.com"};
const PLAYERS: Record<number, object[]> = {1: [ane], 2: [jon]};

const field = (label: string) => createWrapper().findAllFormFields()
    .find(found => found.findLabel()?.getElement().textContent === label);
const select = (label: string) => field(label)!.findControl()!.findSelect()!;
const chosen = (label: string) => select(label).findTrigger().getElement().textContent;
const choose = async (label: string, value: string) => {
    await waitFor(() => expect(field(label)?.findControl()?.findSelect()).toBeTruthy());
    act(() => select(label).openDropdown());
    act(() => select(label).selectOptionByValue(value));
};
const points = () => screen.getByRole("textbox", {name: "Puntos"});
const button = () => screen.getByRole("button", {name: /^(Añadir|Eliminar) penalización$/});
/** It's only written while the button has the focus. */
const reason = () => {
    act(() => button().focus());
    return screen.getAllByText(/^(Elige la liga|Escribe cuántos)/).at(-1)?.textContent;
};

const dialog = () => screen.queryByRole("dialog");
const inDialog = (name: string) => userEvent.click(within(dialog()!).getByRole("button", {name}));

const open = (page: React.ReactElement) => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCompetitions).mockResolvedValue([
        {code: "giro", name: "Giro", year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21},
        {code: "tour", name: "Tour", year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", numberOfStages: 21}
    ]);
    mocked(getLeagues).mockResolvedValue([{leagueId: 1, name: "Zirauki"}, {leagueId: 2, name: "Garesti"}]);
    mocked(getUsers).mockImplementation(async (leagueId: number) => PLAYERS[leagueId]);
    mocked(addPenalty).mockReset().mockResolvedValue(undefined);
    mocked(removePenalty).mockReset().mockResolvedValue(undefined);
});

test("a penalty is added to one player, and it says to whom, how many and where", async () => {
    open(<AddPenaltyPage/>);
    await choose("Liga", "1");
    await choose("Jugador", "ane");
    await userEvent.type(points(), "15");
    await userEvent.click(button());

    expect(await screen.findByText("Ane: 15 puntos menos en Giro 2027 (Zirauki)")).toBeInTheDocument();
    expect(addPenalty).toHaveBeenCalledExactlyOnceWith(ane, "giro", 1, 15, "token");
    // Pressed twice, it would count twice.
    expect(points()).toHaveValue("");
    expect(button()).toBeDisabled();
});

test("it says what is missing", async () => {
    open(<AddPenaltyPage/>);
    // In the order of the page.
    expect(reason()).toBe("Elige la liga y el jugador");
    await choose("Liga", "1");
    await userEvent.type(points(), "15");
    expect(button()).toBeDisabled();
    expect(reason()).toBe("Elige la liga y el jugador");

    await choose("Jugador", "ane");
    expect(button()).toBeEnabled();
    await userEvent.clear(points());
    expect(button()).toBeDisabled();
    expect(reason()).toBe("Escribe cuántos puntos, sin decimales");
});

test.each(["0", "-3", "1.5", "2,5", "diez", "3e2"])("%s isn't a number of points", async written => {
    open(<AddPenaltyPage/>);
    await choose("Liga", "1");
    await choose("Jugador", "ane");
    await userEvent.type(points(), written);
    expect(field("Puntos")?.findError()?.getElement()).toHaveTextContent("Escribe cuántos puntos, sin decimales");
    expect(button()).toBeDisabled();
});

test("another league has other players, and none is chosen", async () => {
    open(<AddPenaltyPage/>);
    await choose("Liga", "1");
    await choose("Jugador", "ane");
    await userEvent.type(points(), "15");
    await choose("Liga", "2");
    await waitFor(() => expect(field("Jugador")?.findControl()?.findSelect()).toBeTruthy());
    expect(chosen("Jugador")).toBe("");
    expect(button()).toBeDisabled();

    await choose("Jugador", "jon");
    await choose("Carrera", "tour");
    await userEvent.click(button());
    await waitFor(() => expect(addPenalty).toHaveBeenCalledExactlyOnceWith(jon, "tour", 2, 15, "token"));
});

test("if it can't be added, it says so and nothing has to be written again", async () => {
    mocked(addPenalty).mockRejectedValue(new Error("Network Error"));
    open(<AddPenaltyPage/>);
    await choose("Liga", "1");
    await choose("Jugador", "ane");
    await userEvent.type(points(), "15");
    await userEvent.click(button());
    expect(await screen.findByText("Error al añadir la penalización")).toBeInTheDocument();
    expect(points()).toHaveValue("15");
    expect(chosen("Jugador")).toContain("Ane");
    expect(button()).toBeEnabled();
});

test("the ones of a player are removed without asking how many points, but asking first", async () => {
    open(<RemovePenaltyPage/>);
    expect(await screen.findByText("Se quitan todas las que tenga en esa carrera, en esa liga.")).toBeInTheDocument();
    await choose("Liga", "2");
    expect(button()).toBeDisabled();
    expect(reason()).toBe("Elige la liga y el jugador");
    await choose("Jugador", "jon");
    expect(field("Puntos")).toBeUndefined();
    await userEvent.click(button());
    expect(within(dialog()!).getByText("Jon: Giro 2027 (Garesti)")).toBeInTheDocument();
    await inDialog("Cancelar");
    expect(dialog()).not.toBeInTheDocument();
    expect(removePenalty).not.toHaveBeenCalled();

    await userEvent.click(button());
    await inDialog("Eliminar penalización");
    expect(await screen.findByText("Jon: sin penalización en Giro 2027 (Garesti)")).toBeInTheDocument();
    expect(dialog()).not.toBeInTheDocument();
    expect(removePenalty).toHaveBeenCalledExactlyOnceWith(jon, "giro", 2, "token");
    expect(addPenalty).not.toHaveBeenCalled();
});

test("if they can't be removed, it says so", async () => {
    mocked(removePenalty).mockRejectedValue(new Error("Network Error"));
    open(<RemovePenaltyPage/>);
    await choose("Liga", "2");
    await choose("Jugador", "jon");
    await userEvent.click(button());
    await inDialog("Eliminar penalización");
    expect(await screen.findByText("Error al eliminar la penalización")).toBeInTheDocument();
    expect(dialog()).not.toBeInTheDocument();
});
