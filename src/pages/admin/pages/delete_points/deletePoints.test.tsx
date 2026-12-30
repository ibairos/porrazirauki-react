/** Deleting the points of a stage: never by accident. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import DeletePointsPage from "pages/admin/pages/delete_points/DeletePointsPage";
import deletePoints from "api/deletePoints";
import getCombative from "api/getCombative";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import "i18n";

vi.mock("api/deletePoints");
vi.mock("api/getCombative");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");

const mocked = (fn: unknown) => fn as Mock;

const race = {year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21};
const tour = {...race, code: "tour", name: "Tour", lastStage: 4} as Competition;
const itzulia = {...race, code: "itzulia", name: "Itzulia", kind: "ONE_WEEK", numberOfStages: 6, lastStage: 0} as Competition;
const sanRemo = {...race, code: "sanremo", name: "San Remo", kind: "ONE_DAY", numberOfStages: 1, lastStage: 1} as Competition;
const giro = {...race, code: "giro", name: "Giro", state: "FINISHED"} as Competition;

/** The stages with points of each race. */
let scored: Record<string, number[]>;

const COMPETITION = 0;
const STAGE = 1;
const select = (position: number) => createWrapper().findAllSelects()[position];
const choose = (position: number, value: string) => {
    act(() => select(position).openDropdown());
    act(() => select(position).selectOptionByValue(value));
};
const text = (position: number) => select(position).findTrigger().getElement().textContent;
/** It opens the list, so never inside a waitFor: that would make it try again for ever. */
const stages = () => {
    act(() => select(STAGE).openDropdown());
    const options = select(STAGE).findDropdown().findOptions().map(option => option.getElement().textContent);
    act(() => select(STAGE).closeDropdown());
    return options;
};
const noStageYet = () => waitFor(() => expect(text(STAGE)).toBe("Elige una etapa"));
const dialog = () => screen.queryByRole("dialog");
const button = () => screen.getAllByRole("button", {name: "Borrar puntos"})[0];
const inDialog = (name: string) => within(dialog()!).getByRole("button", {name});

const open = (...competitions: Competition[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><DeletePointsPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    scored = {tour: [1, 2, 4], itzulia: [1, 2, 3, 4, 5, 6], sanremo: [1]};
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCombative).mockReset().mockImplementation(async ({code}: Competition) => scored[code!].map(stage => ({stage, riderId: null})));
    mocked(deletePoints).mockReset().mockImplementation(async ({code}: Competition, stage: number) => {
        scored[code!] = scored[code!].filter(other => other !== stage);
    });
    vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

test("no stage is chosen by itself, and only the ones with points can be", async () => {
    open(tour);
    await noStageYet();
    expect(button()).toBeDisabled();
    expect(stages()).toEqual(["Etapa 1", "Etapa 2", "Etapa 4"]);
});

test("it asks before, naming the race and the stage, and then does it", async () => {
    open(tour);
    await noStageYet();
    choose(STAGE, "2");
    await userEvent.click(button());
    expect(within(dialog()!).getByText("Tour 2027: Etapa 2")).toBeInTheDocument();
    expect(deletePoints).not.toHaveBeenCalled();

    await userEvent.click(inDialog("Borrar puntos"));
    await screen.findByText("Puntos borrados");
    expect(mocked(deletePoints).mock.calls).toEqual([[tour, 2, "token"]]);
    expect(dialog()).not.toBeInTheDocument();
    expect(screen.getByText("Tour 2027: Etapa 2")).toBeInTheDocument();
    // Back to choosing: neither that one again, nor the next one by mistake.
    expect(text(STAGE)).toBe("Elige una etapa");
    await waitFor(() => expect(getCombative).toHaveBeenCalledTimes(2));
    await act(async () => undefined);
    expect(stages()).toEqual(["Etapa 1", "Etapa 4"]);
    expect(getCompetitions).toHaveBeenCalledTimes(2);
});

test("a stage that is scored again in the meantime isn't chosen either", async () => {
    mocked(deletePoints).mockResolvedValue(undefined);
    open(tour);
    await noStageYet();
    choose(STAGE, "4");
    await userEvent.click(button());
    await userEvent.click(inDialog("Borrar puntos"));
    await screen.findByText("Puntos borrados");
    await waitFor(() => expect(getCombative).toHaveBeenCalledTimes(2));
    expect(text(STAGE)).toBe("Elige una etapa");
    expect(stages()).toContain("Etapa 4");
});

test("it can be called off", async () => {
    open(tour);
    await noStageYet();
    choose(STAGE, "4");
    await userEvent.click(button());
    await userEvent.click(inDialog("Cancelar"));
    expect(dialog()).not.toBeInTheDocument();
    expect(deletePoints).not.toHaveBeenCalled();
    expect(text(STAGE)).toBe("Etapa 4");
});

test("once it has been sent it waits, and says so if it fails", async () => {
    let fail: () => void = () => undefined;
    mocked(deletePoints).mockReturnValue(new Promise((_, reject) => { fail = () => reject(new Error("offline")); }));
    open(tour);
    await noStageYet();
    choose(STAGE, "4");
    await userEvent.click(button());
    await userEvent.click(inDialog("Borrar puntos"));
    await userEvent.click(inDialog("Cancelar"));
    expect(dialog()).toBeInTheDocument();

    await act(async () => fail());
    expect(await screen.findByText("Error al borrar los puntos")).toBeInTheDocument();
    expect(screen.getByText("Tour 2027: Etapa 4. Prueba a intentarlo de nuevo.")).toBeInTheDocument();
    expect(dialog()).not.toBeInTheDocument();
    expect(text(STAGE)).toBe("Etapa 4");
});

test("the final classifications are there once they have points, and another race starts from nothing", async () => {
    open(tour, itzulia);
    await noStageYet();
    choose(COMPETITION, "tour");
    await noStageYet();
    expect(stages()).toEqual(["Etapa 1", "Etapa 2", "Etapa 4"]);
    choose(STAGE, "2");
    choose(COMPETITION, "itzulia");
    await noStageYet();
    expect(button()).toBeDisabled();
    expect(stages()).toEqual([...[1, 2, 3, 4, 5, 6].map(stage => `Etapa ${stage}`), "General final"]);
    choose(STAGE, "0");
    await userEvent.click(button());
    expect(within(dialog()!).getByText("Itzulia 2027: General final")).toBeInTheDocument();
});

test("a race of one day has no stage to choose, but it asks too", async () => {
    open(sanRemo);
    await waitFor(() => expect(button()).toBeEnabled());
    expect(createWrapper().findAllSelects()).toHaveLength(1);
    await userEvent.click(button());
    expect(within(dialog()!).getByText("San Remo 2027")).toBeInTheDocument();
    await userEvent.click(inDialog("Borrar puntos"));
    expect(await screen.findByText("Esta carrera no tiene puntos que borrar.")).toBeInTheDocument();
    expect(mocked(deletePoints).mock.calls).toEqual([[sanRemo, 1, "token"]]);
});

test("with no race under way it says so", async () => {
    open(giro);
    expect(await screen.findByText("Ahora mismo no hay ninguna carrera en marcha.")).toBeInTheDocument();
});

test("if the stages can't be loaded it says so", async () => {
    mocked(getCombative).mockRejectedValue(new Error("offline"));
    open(tour);
    expect(await screen.findByText("Prueba a recargar la página.")).toBeInTheDocument();
});
