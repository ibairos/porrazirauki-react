/** The list of riders of a race: nothing is saved before seeing what it changes, and the text is never lost. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import AddRidersPage from "pages/admin/pages/add_riders/AddRidersPage";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import addRiders from "api/addRiders";
import addRiderSynonyms from "api/addRiderSynonyms";
import addTeamSynonyms from "api/addTeamSynonyms";
import createRiders from "api/createRiders";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import previewRiders from "api/previewRiders";
import "i18n";

vi.mock("api/addRiders");
vi.mock("api/addRiderSynonyms");
vi.mock("api/addTeamSynonyms");
vi.mock("api/createRiders");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/previewRiders");

const mocked = (fn: unknown) => fn as Mock;

const race = {year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", numberOfStages: 21, lastStage: -1};
const giro = {...race, code: "giro", name: "Giro", closesAt: 1} as Competition;
const vuelta = {...race, code: "vuelta", name: "Vuelta", closesAt: 2} as Competition;

const LIST = "\t\tPogačar, Tadej\t60 mls.\tUAE\n\t\tAyuso, Juan\t24.2 mls.\tLidl\n";
const RIDERS = [{name: "Tadej POGAČAR", value: 60, team: "UAE"}, {name: "Juan AYUSO", value: 24.2, team: "Lidl"}];
const NOTHING = {newRiders: [], keptRiders: [], removedRiders: [], unknownRiders: [], unknownTeams: []};
const ALL_NEW = {...NOTHING, newRiders: RIDERS};
const REMOVED = [{name: "Mikel LANDA MEANA", team: "Soudal", value: 12, lineups: 2}, {name: "Egan BERNAL", team: "Ineos", value: 9, lineups: 0}];

const textarea = () => screen.getByRole("textbox", {name: "Lista de ciclistas"});
const paste = (text: string) => fireEvent.change(textarea(), {target: {value: text}});
const button = (name: string) => screen.getByRole("button", {name});
const press = (name: string) => userEvent.click(button(name));
const dialog = () => screen.queryByRole("dialog");
const page = () => document.body.textContent;
const selectOf = (label: string) => (
    createWrapper().findAllFormFields().find(field => field.findLabel()?.getElement().textContent === label)!.findControl()!.findSelect()!
);
const options = (label: string) => {
    act(() => selectOf(label).openDropdown());
    const texts = selectOf(label).findDropdown().findOptions().map(option => option.getElement().textContent);
    act(() => selectOf(label).closeDropdown());
    return texts;
};
const choose = (label: string, value: string) => {
    act(() => selectOf(label).openDropdown());
    act(() => selectOf(label).selectOptionByValue(value));
};

const open = async (...competitions: Competition[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><AddRidersPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};
const openAndPaste = async (text = LIST) => {
    await open(giro, vuelta);
    await screen.findByRole("textbox", {name: "Lista de ciclistas"});
    paste(text);
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    [addRiders, addRiderSynonyms, addTeamSynonyms, createRiders].forEach(fn => mocked(fn).mockReset().mockResolvedValue(undefined));
    mocked(previewRiders).mockReset().mockResolvedValue(ALL_NEW);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

test("it says how many riders it reads before anything is sent", async () => {
    await openAndPaste("");
    expect(button("Revisar la lista")).toBeDisabled();

    paste("Una cosa cualquiera");
    expect(screen.getByText("No se ha podido leer ningún ciclista.")).toBeInTheDocument();
    expect(button("Revisar la lista")).toBeDisabled();

    paste(LIST);
    expect(screen.getByText("2 ciclistas en la lista")).toBeInTheDocument();
    expect(button("Revisar la lista")).toBeEnabled();
    expect(screen.queryByText(/no se puede leer|No se ha podido leer/)).not.toBeInTheDocument();

    paste(`${LIST}\t\tLanda, Mikel\t\tSoudal\n`);
    expect(screen.getByText("1 fila que no se puede leer")).toBeInTheDocument();
    expect(screen.getByText("Landa, Mikel Soudal")).toBeInTheDocument();
    expect(previewRiders).not.toHaveBeenCalled();
});

test("a new list is saved after seeing it, and then the text goes", async () => {
    await openAndPaste();
    await press("Revisar la lista");

    expect(await screen.findByText("Cambios en Giro 2027")).toBeInTheDocument();
    expect(previewRiders).toHaveBeenCalledWith(expect.objectContaining({code: "giro"}), RIDERS, "token");
    expect(screen.getByText("2 ciclistas nuevos")).toBeInTheDocument();
    expect(page()).toContain("Juan AYUSO Lidl · 24.2\u00a0mls.");
    expect(page()).not.toMatch(/ya estaba|fuera/);
    expect(addRiders).not.toHaveBeenCalled();

    // Nobody goes: there is nothing else to ask.
    await press("Guardar la lista");
    expect(await screen.findByText("Lista guardada")).toBeInTheDocument();
    expect(addRiders).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({code: "giro"}), RIDERS, "token");
    expect(screen.getByText("Giro 2027: 2 ciclistas nuevos")).toBeInTheDocument();
    expect(textarea()).toHaveValue("");
});

test("who would leave the race is asked about, with the saved teams they are in", async () => {
    mocked(previewRiders).mockResolvedValue({...NOTHING, keptRiders: [{...RIDERS[0], listedValue: 60}], removedRiders: REMOVED});
    await openAndPaste();
    await press("Revisar la lista");
    expect(await screen.findByText("2 ciclistas fuera")).toBeInTheDocument();
    expect(page()).toContain("Mikel LANDA MEANA Soudal · en 2 equipos guardados");
    expect(page()).toMatch(/Egan BERNAL Ineos(?! ·)/);

    await press("Guardar la lista");
    expect(within(dialog()!).getByText("¿Quitar a 2 ciclistas?")).toBeInTheDocument();
    expect(dialog()).toHaveTextContent("Giro 2027");
    expect(dialog()).toHaveTextContent("Mikel LANDA MEANA");
    await userEvent.click(within(dialog()!).getByRole("button", {name: "Cancelar"}));
    expect(dialog()).not.toBeInTheDocument();
    expect(addRiders).not.toHaveBeenCalled();

    await press("Guardar la lista");
    await userEvent.click(within(dialog()!).getByRole("button", {name: "Guardar la lista"}));
    expect(await screen.findByText("Giro 2027: 2 ciclistas fuera")).toBeInTheDocument();
    expect(addRiders).toHaveBeenCalledTimes(1);
    expect(dialog()).not.toBeInTheDocument();
});

test("a new price for someone who is already in isn't applied, and it says so", async () => {
    mocked(previewRiders).mockResolvedValue({...NOTHING, keptRiders: [{...RIDERS[0], listedValue: 55}, {...RIDERS[1], listedValue: 24.2}]});
    await openAndPaste();
    await press("Revisar la lista");

    expect(await screen.findByText("2 ciclistas que ya estaban")).toBeInTheDocument();
    expect(screen.getByText("1 tiene otro precio en la lista, que no se aplica:")).toBeInTheDocument();
    expect(page()).toContain("Tadej POGAČAR 60\u00a0mls. (en la lista, 55\u00a0mls.)");
    expect(page()).not.toContain("Juan AYUSO 24.2");
    expect(button("Guardar la lista")).toBeDisabled();
});

describe("with unknown names", () => {
    const suggest = (...names: [number, string][]) => names.map(([preferredNameId, synonym]) => ({preferredNameId, synonym}));
    const UNKNOWN = {
        ...ALL_NEW,
        removedRiders: REMOVED,
        unknownRiders: [
            {riderName: "Tadej POGAČAR", synonyms: suggest([4, "Tadej POGACAR"], [4, "T. POGAČAR"], [5, "Tadeo POGA"])},
            {riderName: "Juan AYUSO", synonyms: suggest([1, "Juan AYUSO PESQUERA"])}],
        unknownTeams: [{teamName: "Lidl", synonyms: suggest([23, "Lidl - Trek"])}]
    };

    beforeEach(() => mocked(previewRiders).mockResolvedValueOnce(UNKNOWN));

    test("every one of them is listed, and what would change isn't known yet", async () => {
        await openAndPaste();
        await press("Revisar la lista");

        expect(await screen.findByText("3 nombres desconocidos")).toBeInTheDocument();
        // Each rider once, by the closest spelling.
        expect(options("Tadej POGAČAR")).toEqual(["Es un ciclista nuevo", "Tadej POGACAR", "Tadeo POGA"]);
        expect(options("Equipo «Lidl»")).toEqual(["Lidl - Trek"]);
        expect(page()).not.toMatch(/fuera|Cambios en/);
        expect(button("Guardar los nombres")).toBeDisabled();
        expect(screen.queryByRole("button", {name: "Guardar la lista"})).not.toBeInTheDocument();
    });

    test("they are matched there, and the list is reviewed again", async () => {
        await openAndPaste();
        await press("Revisar la lista");
        await screen.findByText("3 nombres desconocidos");
        choose("Tadej POGAČAR", "4");
        choose("Juan AYUSO", "new");
        choose("País (opcional)", "Spain");
        choose("Equipo «Lidl»", "23");
        await press("Guardar los nombres");

        expect(await screen.findByText("Cambios en Giro 2027")).toBeInTheDocument();
        expect(addRiderSynonyms).toHaveBeenCalledExactlyOnceWith([{preferredNameId: 4, synonym: "Tadej POGAČAR"}], "token");
        expect(createRiders).toHaveBeenCalledExactlyOnceWith([{name: "Juan AYUSO", country: "Spain"}], "token");
        expect(addTeamSynonyms).toHaveBeenCalledExactlyOnceWith([{preferredNameId: 23, synonym: "Lidl"}], "token");
        expect(previewRiders).toHaveBeenCalledTimes(2);
        expect(addRiders).not.toHaveBeenCalled();
        expect(textarea()).toHaveValue(LIST);
    });

    test("they can be matched one by one", async () => {
        mocked(previewRiders).mockResolvedValueOnce({...UNKNOWN, unknownRiders: UNKNOWN.unknownRiders.slice(1)});
        await openAndPaste();
        await press("Revisar la lista");
        await screen.findByText("3 nombres desconocidos");
        choose("Tadej POGAČAR", "5");
        await press("Guardar los nombres");

        expect(await screen.findByText("2 nombres desconocidos")).toBeInTheDocument();
        expect(addRiderSynonyms).toHaveBeenCalledExactlyOnceWith([{preferredNameId: 5, synonym: "Tadej POGAČAR"}], "token");
        expect(createRiders).not.toHaveBeenCalled();
        expect(addTeamSynonyms).not.toHaveBeenCalled();
    });

    test("if they can't be saved, what was chosen stays", async () => {
        mocked(addRiderSynonyms).mockRejectedValue(new Error("Network Error"));
        await openAndPaste();
        await press("Revisar la lista");
        await screen.findByText("3 nombres desconocidos");
        choose("Tadej POGAČAR", "5");
        await press("Guardar los nombres");

        expect(await screen.findByText("No se han podido guardar los nombres")).toBeInTheDocument();
        expect(selectOf("Tadej POGAČAR").findTrigger().getElement()).toHaveTextContent("Tadeo POGA");
        expect(textarea()).toHaveValue(LIST);
    });
});

test("a season without teams can't have riders yet", async () => {
    mocked(previewRiders).mockResolvedValue({...NOTHING, unknownTeams: [{teamName: "UAE", synonyms: []}, {teamName: "Lidl", synonyms: []}]});
    await openAndPaste();
    await press("Revisar la lista");

    expect(await screen.findByText(/Todavía no hay ningún equipo de 2027/)).toBeInTheDocument();
    expect(screen.queryByText("Equipo «UAE»")).not.toBeInTheDocument();
});

test("the text is still there when the review or the saving fails", async () => {
    mocked(previewRiders).mockRejectedValueOnce(new Error("Network Error"));
    mocked(addRiders).mockRejectedValueOnce(new Error("Network Error"));
    await openAndPaste();

    await press("Revisar la lista");
    expect(await screen.findByText("No se ha podido revisar la lista")).toBeInTheDocument();
    expect(textarea()).toHaveValue(LIST);

    await press("Revisar la lista");
    await screen.findByText("Cambios en Giro 2027");
    // It worked this time.
    expect(screen.queryByText("No se ha podido revisar la lista")).not.toBeInTheDocument();
    await press("Guardar la lista");
    expect(await screen.findByText("No se ha podido guardar la lista")).toBeInTheDocument();
    expect(textarea()).toHaveValue(LIST);

    await press("Guardar la lista");
    expect(await screen.findByText("Lista guardada")).toBeInTheDocument();
});

test("trying again isn't the way out once the race has started", async () => {
    const started = "La competición ya ha empezado y no se pueden hacer cambios.";
    mocked(previewRiders).mockRejectedValueOnce(new CompetitionStartedError());
    mocked(addRiders).mockRejectedValue(new CompetitionStartedError());
    await openAndPaste();
    await press("Revisar la lista");
    expect(await screen.findByText(started)).toBeInTheDocument();

    await press("Revisar la lista");
    await screen.findByText("Cambios en Giro 2027");
    expect(screen.queryByText(started)).not.toBeInTheDocument();
    await press("Guardar la lista");
    expect(await screen.findByText(started)).toBeInTheDocument();
});

test("what is pasted while a list is being saved stays", async () => {
    let finish: () => void = () => undefined;
    mocked(addRiders).mockReturnValue(new Promise<void>(resolve => { finish = resolve; }));
    await openAndPaste();
    await press("Revisar la lista");
    await screen.findByText("Cambios en Giro 2027");
    await press("Guardar la lista");
    paste(LIST.split("\n")[0]);
    await act(async () => finish());

    expect(await screen.findByText("Lista guardada")).toBeInTheDocument();
    expect(textarea()).toHaveValue(LIST.split("\n")[0]);
});

test("a failure after the question doesn't leave it open", async () => {
    mocked(previewRiders).mockResolvedValue({...NOTHING, removedRiders: REMOVED});
    mocked(addRiders).mockRejectedValue(new Error("Network Error"));
    await openAndPaste();
    await press("Revisar la lista");
    await screen.findByText("2 ciclistas fuera");
    await press("Guardar la lista");
    await userEvent.click(within(dialog()!).getByRole("button", {name: "Guardar la lista"}));

    expect(await screen.findByText("No se ha podido guardar la lista")).toBeInTheDocument();
    expect(dialog()).not.toBeInTheDocument();
});

test("another list or another race has to be reviewed again", async () => {
    await openAndPaste();
    await press("Revisar la lista");
    await screen.findByText("Cambios en Giro 2027");

    paste(LIST.split("\n")[0]);
    expect(screen.queryByText("Cambios en Giro 2027")).not.toBeInTheDocument();
    await press("Revisar la lista");
    await screen.findByText("Cambios en Giro 2027");

    const races = createWrapper().findSelect()!;
    act(() => races.openDropdown());
    act(() => races.selectOptionByValue("vuelta"));
    await waitFor(() => expect(screen.queryByText("Cambios en Giro 2027")).not.toBeInTheDocument());
    // It was pasted for the wrong one.
    expect(textarea()).toHaveValue(LIST.split("\n")[0]);
    expect(button("Revisar la lista")).toBeEnabled();
});

test("without a race yet to start there is nothing to paste", async () => {
    await open({...giro, state: "STARTED"} as Competition);

    expect(await screen.findByText("Ahora mismo no hay ninguna carrera por empezar.")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});
