/** The most combative rider by hand, for when the sources take too long or can't be read. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import SetCombativePage from "pages/admin/pages/set_combative/SetCombativePage";
import getCombative from "api/getCombative";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getRiders from "api/getRiders";
import setCombative from "api/setCombative";
import "i18n";

vi.mock("api/getCombative");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getRiders");
vi.mock("api/setCombative");

const mocked = (fn: unknown) => fn as Mock;

const race = {year: 2027, state: "STARTED", kind: "GRAND_TOUR", numberOfStages: 21, features: ["COMBATIVE"]};
const tour = {...race, code: "tour", name: "Tour"} as Competition;
const giro = {...race, code: "giro", name: "Giro", state: "FINISHED"} as Competition;
const itzulia = {...race, code: "itzulia", name: "Itzulia", kind: "ONE_WEEK", features: ["CAPTAIN"]} as Competition;
const vuelta = {...race, code: "vuelta", name: "Vuelta", state: "NOT_STARTED"} as Competition;

const RIDERS = [
    {riderId: 7, name: "Søren WÆRENSKJOLD", team: "Uno-X Mobility"},
    {riderId: 8, name: "Ben HEALY", team: "EF Education"},
    {riderId: 9, name: "Tadej POGAČAR", team: "UAE Team Emirates"},
    {riderId: 10, name: "Zoe ÁLVAREZ", team: "EF Education"},
    ...Array.from({length: 10}, (_, index) => ({riderId: 100 + index, name: `Rider ${index}`, team: "Others"}))
];

/** The stages with points, and who has each one. */
let saved: Record<number, number | null>;

const select = (position: number) => createWrapper().findAllSelects()[position];
const text = (position: number) => select(position).findTrigger().getElement().textContent;
const choose = (position: number, value: string) => {
    act(() => select(position).openDropdown());
    act(() => select(position).selectOptionByValue(value));
};
const COMPETITION = 0;
const STAGE = 1;
const search = () => screen.getByRole("searchbox", {name: "Buscar por nombre o equipo"});
const names = () => screen.getAllByRole("row").slice(1).map(row => within(row).getAllByRole("cell")[1].textContent);
const rider = (name: string) => screen.getByRole("radio", {name});
const save = () => screen.getByRole("button", {name: "Guardar"});
const nobody = () => screen.queryByRole("button", {name: "Dejarla sin nadie"});

const open = (competitions: Competition[], url = "/admin/set_combative") => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter initialEntries={[url]}><SetCombativePage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    saved = {1: 8, 2: null, 3: 9};
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getRiders).mockResolvedValue(RIDERS);
    mocked(getCombative).mockImplementation(async () => (
        Object.entries(saved).map(([stage, riderId]) => ({stage: Number(stage), riderId}))
    ));
    mocked(setCombative).mockReset().mockImplementation(async (_, stage, riderId) => { saved[stage] = riderId; });
});

test("it starts with the last stage that lacks one, and a rider is searched for and saved", async () => {
    saved = {1: null, 2: null, 3: 9};
    open([tour]);
    await screen.findByText("Etapa 2: nadie elegido");
    expect(text(STAGE)).toBe("Etapa 2Nadie todavía");
    expect(save()).toBeDisabled();
    expect(nobody()).not.toBeInTheDocument();

    await userEvent.type(search(), "healy");
    expect(names()).toEqual(["Ben HEALY"]);
    await userEvent.click(rider("Ben HEALY"));
    expect(screen.getByText("Etapa 2: Ben HEALY")).toBeInTheDocument();
    await userEvent.click(save());

    await screen.findByText("Más combativo de la etapa 2: Ben HEALY");
    expect(setCombative).toHaveBeenCalledExactlyOnceWith(tour, 2, 8, "token");
    // Still there, and ready to look for another one.
    await waitFor(() => expect(text(STAGE)).toBe("Etapa 2Ben HEALY"));
    expect(save()).toBeDisabled();
    expect(search()).toHaveValue("");
    expect(names()).toHaveLength(10);
});

test.each([
    ["without accents", "pogacar", ["Tadej POGAČAR"]],
    ["with them", "Álvarez", ["Zoe ÁLVAREZ"]],
    ["with other letters", "waerenskjold", ["Søren WÆRENSKJOLD"]],
    ["the other way round", "healy ben", ["Ben HEALY"]],
    ["by team", "ef education", ["Ben HEALY", "Zoe ÁLVAREZ"]],
    ["by name and team", "ben ef", ["Ben HEALY"]]
])("a rider is found %s", async (_, written, found) => {
    open([tour]);
    await screen.findByText("Ben HEALY");
    await userEvent.type(search(), written);
    expect(names()).toEqual(found);
});

test("pressing anywhere in the row is enough", async () => {
    open([tour]);
    await userEvent.click((await screen.findAllByText("EF Education"))[0]);
    expect(rider("Ben HEALY")).toBeChecked();
    expect(save()).toBeEnabled();
});

describe("on a phone", () => {

    const width = window.innerWidth;
    beforeEach(() => { window.innerWidth = 390; });
    afterEach(() => { window.innerWidth = width; });

    test("the team is under the name, where it isn't cut off", async () => {
        open([tour]);
        await screen.findByText("Ben HEALY");
        expect(screen.queryByRole("columnheader", {name: "Equipo"})).not.toBeInTheDocument();
        await userEvent.type(search(), "healy");
        expect(names()).toEqual(["Ben HEALYEF Education"]);
        await userEvent.click(screen.getByText("EF Education"));
        expect(rider("Ben HEALY")).toBeChecked();
    });
});

test("on a computer, the team has its own column", async () => {
    open([tour]);
    await screen.findByText("Ben HEALY");
    expect(screen.getByRole("columnheader", {name: "Equipo"})).toBeInTheDocument();
});

test("a wrong one can be changed or taken away, and each stage keeps its own", async () => {
    saved = {1: 10, 3: 9};
    open([tour]);
    // None is missing, so it's the last one.
    await screen.findByText("Etapa 3: Tadej POGAČAR");
    await userEvent.click(rider("Ben HEALY"));
    expect(save()).toBeEnabled();

    choose(STAGE, "1");
    expect(screen.getByText("Etapa 1: Zoe ÁLVAREZ")).toBeInTheDocument();
    expect(save()).toBeDisabled();
    await userEvent.click(nobody() as HTMLElement);
    await screen.findByText("Más combativo de la etapa 1: nadie");
    expect(setCombative).toHaveBeenCalledExactlyOnceWith(tour, 1, null, "token");
    await waitFor(() => expect(nobody()).not.toBeInTheDocument());
});

test("only the races with a most combative rider that have started are there", async () => {
    open([itzulia, giro, tour, vuelta], "/admin/set_combative?competition=giro");
    await screen.findByText("Etapa 2: nadie elegido");
    expect(text(COMPETITION)).toBe("Giro");
    act(() => select(COMPETITION).openDropdown());
    const options = select(COMPETITION).findDropdown().findOptions().map(option => option.getElement());
    expect(options.map(({textContent}) => textContent)).toEqual(["Giro", "Tour", "Vuelta"]);
    expect(options[2].querySelector("[aria-disabled=true]") ?? options[2].closest("[aria-disabled=true]")).not.toBeNull();
});

test("another race has its own stages and riders", async () => {
    open([tour, giro]);
    await screen.findByText("Etapa 2: nadie elegido");
    await userEvent.click(rider("Ben HEALY"));
    saved = {21: null};
    choose(COMPETITION, "giro");
    await screen.findByText("Etapa 21: nadie elegido");
    expect(getRiders).toHaveBeenLastCalledWith(giro, expect.anything(), "token");
});

test.each([
    ["no race can have one", [itzulia, vuelta], /Todavía no ha empezado ninguna carrera con más combativo/],
    ["no stage has points", [tour], /Esta carrera todavía no tiene ninguna etapa con puntos/]
])("when %s, it says so", async (_, competitions, message) => {
    saved = {};
    open(competitions);
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});

test("if the stages can't be loaded, it says so", async () => {
    mocked(getCombative).mockRejectedValue(new Error("Network Error"));
    open([tour]);
    expect(await screen.findByText("Prueba a recargar la página.")).toBeInTheDocument();
});

test("if it can't be saved, it says so and the rider is still chosen", async () => {
    mocked(setCombative).mockRejectedValue(new Error("Network Error"));
    open([tour]);
    await screen.findByText("Etapa 2: nadie elegido");
    await userEvent.click(rider("Ben HEALY"));
    await userEvent.click(save());
    await screen.findByText("No se ha podido guardar el más combativo");
    expect(rider("Ben HEALY")).toBeChecked();
    expect(save()).toBeEnabled();
});
