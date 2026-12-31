/** Creating and changing races of every kind, as the admin does it. */
import React from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import {Feature} from "model/Feature";
import AddCompetitionPage from "pages/admin/pages/add_competition/AddCompetitionPage";
import EditCompetitionPage from "pages/admin/pages/edit_competition/EditCompetitionPage";
import addCompetition from "api/addCompetition";
import editCompetition from "api/editCompetition";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getRules from "api/getRules";
import "i18n";

vi.mock("api/addCompetition");
vi.mock("api/editCompetition");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getRules");

const mocked = (fn: unknown) => fn as Mock;

const ALL = Object.values(Feature);
const ONE_DAY = [Feature.QUESTIONS, Feature.CAPTAIN, Feature.FIRST_BASQUE];
const RULES = {
    GRAND_TOUR: {features: ALL, usualFeatures: ALL},
    ONE_WEEK: {features: ALL, usualFeatures: ALL},
    ONE_DAY: {features: ONE_DAY, usualFeatures: [Feature.CAPTAIN, Feature.FIRST_BASQUE]}
};

const tour = {
    code: "tour_de_france_2027", name: "Tour", year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", numberOfStages: 21,
    teamSize: 12, budget: 150, mountainStages: null, startsAt: null, features: ALL
} as Competition;

const findField = (label: string) => createWrapper().findAllFormFields()
    .find(field => field.findLabel()?.getElement().textContent === label);
const field = (label: string) => {
    const found = findField(label);
    if (!found) {
        throw new Error(`There is no ${label}.`);
    }
    return found;
};
const input = (label: string) => field(label).findControl()?.find("input")?.getElement() as HTMLInputElement;
const type = async (label: string, text: string) => {
    await userEvent.clear(input(label));
    text && await userEvent.type(input(label), text);
};
const kind = () => {
    const select = field("Tipo de carrera").findControl()?.findSelect();
    if (!select) {
        throw new Error("There is nowhere to choose the kind.");
    }
    return select;
};
const chosenKind = () => kind().findTrigger().getElement().textContent;
const chooseKind = (value: string) => {
    act(() => kind().openDropdown());
    act(() => kind().selectOptionByValue(value));
};
const code = () => {
    const autosuggest = createWrapper().findAutosuggest();
    if (!autosuggest) {
        throw new Error("There is nowhere to write the code.");
    }
    return autosuggest;
};
const submit = () => screen.getByRole("button", {name: /^(Guardar|Añadir competición)$/});
/** Why it can't be saved. It's only written while the button has the focus. */
const reason = () => {
    act(() => submit().focus());
    return createWrapper().findButton()?.findDisabledReason()?.getElement().textContent;
};
/** The text of each one ends with its description. */
const checkboxes = () => createWrapper().findAllCheckboxes().map(box => ({
    name: box.findLabel().getElement().textContent.replace(box.findDescription()?.getElement().textContent ?? "", ""),
    box: box.findNativeInput().getElement()
}));
/** Every feature that the race can have, and whether it has it. */
const features = () => Object.fromEntries(checkboxes().map(({name, box}) => [name, box.checked]));
const toggle = (name: string) => userEvent.click(checkboxes().find(box => box.name === name)?.box as HTMLInputElement);

const open = (page: React.ReactElement, ...competitions: Competition[]) => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter>{page}</MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getRules).mockReset().mockResolvedValue(RULES);
    mocked(addCompetition).mockReset().mockResolvedValue(undefined);
    mocked(editCompetition).mockReset().mockResolvedValue(undefined);
});

describe("a new race", () => {

    const added = async () => {
        await userEvent.click(submit());
        await waitFor(() => expect(addCompetition).toHaveBeenCalledTimes(1));
        return mocked(addCompetition).mock.calls[0][0];
    };

    test("is filled in with its year and its code", async () => {
        open(<AddCompetitionPage/>);
        await type("Año", "2027");
        act(() => code().focus());
        expect(code().findDropdown().findOptions()).toHaveLength(9);
        act(() => code().selectSuggestionByValue("itzulia_2027"));

        expect(input("Número de etapas").value).toBe("6");
        expect(chosenKind()).toBe("Vuelta de una semana");
        expect(field("Código").findWarning()).toBeNull();
        expect(await added()).toEqual({
            year: 2027, code: "itzulia_2027", name: "Itzulia", shortName: "Itzulia", kind: "ONE_WEEK", numberOfStages: 6
        });
    });

    test("keeps the name already written, and takes the year to the code if it changes", async () => {
        open(<AddCompetitionPage/>);
        await type("Año", "2027");
        await type("Nombre", "La Primavera");
        act(() => code().focus());
        act(() => code().selectSuggestionByValue("milano_sanremo_2027"));
        // There is just one.
        expect(findField("Número de etapas")).toBeUndefined();

        await type("Año", "2028");
        expect(await added()).toEqual({
            year: 2028, code: "milano_sanremo_2028", name: "La Primavera", shortName: "San Remo", kind: "ONE_DAY", numberOfStages: 1
        });
    });

    test("warns about a code without results, and needs the rest by hand", async () => {
        open(<AddCompetitionPage/>);
        await type("Código", "tour_de_suisse_2027");
        expect(field("Código").findWarning()?.getElement()).toHaveTextContent("No hay resultados para este código");
        chooseKind("ONE_WEEK");
        await type("Número de etapas", "8");
        expect(submit()).toBeDisabled();
        await type("Año", "2027");
        expect(submit()).toBeEnabled();
        await type("Número de etapas", "");
        expect(submit()).toBeDisabled();
        await type("Número de etapas", "5");
        expect(await added()).toEqual({year: 2027, code: "tour_de_suisse_2027", kind: "ONE_WEEK", numberOfStages: 5});
    });

    test("has the usual features of its kind, or the ones that the admin chooses", async () => {
        open(<AddCompetitionPage/>);
        expect(findField("Qué tiene")).toBeUndefined();
        await type("Año", "2027");
        act(() => code().focus());
        act(() => code().selectSuggestionByValue("itzulia_2027"));
        await waitFor(() => expect(features()).toEqual({
            "Preguntas": true, "Capitán": true, "Más combativo": true, "Último de la general": true, "Primer vasco": true, "Maillots": true
        }));

        await toggle("Preguntas");
        await toggle("Más combativo");
        await toggle("Maillots");
        await toggle("Maillots");
        expect(await added()).toMatchObject({
            code: "itzulia_2027", features: ["CAPTAIN", "LAST_RIDER", "FIRST_BASQUE", "JERSEYS"]
        });
    });

    test("goes back to the usual ones with another kind, but not with another year", async () => {
        open(<AddCompetitionPage/>);
        await type("Año", "2027");
        act(() => code().focus());
        act(() => code().selectSuggestionByValue("itzulia_2027"));
        await waitFor(() => expect(checkboxes()).toHaveLength(6));
        await toggle("Preguntas");
        await type("Año", "2028");
        expect(features()).toMatchObject({"Preguntas": false, "Más combativo": true});

        act(() => code().focus());
        act(() => code().selectSuggestionByValue("il_lombardia_2028"));
        expect(features()).toEqual({"Preguntas": false, "Capitán": true, "Primer vasco": true});
        await toggle("Capitán");
        chooseKind("GRAND_TOUR");
        expect(features()).toMatchObject({"Preguntas": true, "Capitán": true, "Más combativo": true});
    });

    test("says what it lacks", async () => {
        open(<AddCompetitionPage/>);
        expect(reason()).toBe("Falta: Año, Código, Tipo de carrera, Número de etapas");
        await type("Año", "2027");
        await type("Código", "tour_de_suisse_2027");
        expect(reason()).toBe("Falta: Tipo de carrera, Número de etapas");
        // There is just one.
        chooseKind("ONE_DAY");
        expect(submit()).toBeEnabled();
    });

    test("leaves the page ready for another one", async () => {
        open(<AddCompetitionPage/>);
        await type("Año", "2027");
        act(() => code().focus());
        act(() => code().selectSuggestionByValue("itzulia_2027"));
        await added();
        expect(await screen.findByText("Itzulia 2027")).toBeInTheDocument();
        expect(["Año", "Nombre", "Nombre corto"].map(label => input(label).value)).toEqual(["", "", ""]);
        expect(submit()).toBeDisabled();
    });

    test.each([
        ["its code is taken", {response: {status: 409}}, "Ya hay una competición con ese código."],
        ["anything else fails", new Error("Network Error"), "Prueba a intentarlo de nuevo."]
    ])("stays written if %s, and it says why", async (_, error, explanation) => {
        mocked(addCompetition).mockRejectedValue(error);
        open(<AddCompetitionPage/>);
        await type("Año", "2027");
        act(() => code().focus());
        act(() => code().selectSuggestionByValue("itzulia_2027"));
        await added();
        expect(await screen.findByText(explanation)).toBeInTheDocument();
        expect(input("Nombre").value).toBe("Itzulia");
        expect(submit()).toBeEnabled();
    });

    test("can be left without adding it, and it leads to the admin page", () => {
        open(<AddCompetitionPage/>);
        expect(screen.getByRole("link", {name: "Cancelar"})).toHaveAttribute("href", "/admin");
    });
});

describe("a race that is already there", () => {

    const saved = async () => {
        await userEvent.click(submit());
        await waitFor(() => expect(editCompetition).toHaveBeenCalledTimes(1));
        return mocked(editCompetition).mock.calls[0][0];
    };
    const mountains = () => {
        const multiselect = createWrapper().findMultiselect();
        if (!multiselect) {
            throw new Error("There is nowhere to choose the mountain stages.");
        }
        return multiselect;
    };

    test("can have another kind, and one day has no stages to count", async () => {
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(chosenKind()).toBe("Gran vuelta"));
        expect(input("Número de etapas").value).toBe("21");

        chooseKind("ONE_DAY");
        expect(findField("Número de etapas")).toBeUndefined();
        expect(findField("Etapas de montaña")).toBeUndefined();
        expect(await saved()).toMatchObject({
            code: "tour_de_france_2027", kind: "ONE_DAY", features: ["CAPTAIN", "FIRST_BASQUE"]
        });
    });

    test("shows its own features, and all of them can go", async () => {
        open(<EditCompetitionPage/>, {...tour, features: [Feature.QUESTIONS, Feature.JERSEYS]});
        await waitFor(() => expect(features()).toEqual({
            "Preguntas": true, "Capitán": false, "Más combativo": false, "Último de la general": false, "Primer vasco": false, "Maillots": true
        }));
        await toggle("Preguntas");
        await toggle("Maillots");
        // Not the usual ones: none.
        expect(Object.values(features())).toEqual([false, false, false, false, false, false]);
        expect(await saved()).toMatchObject({features: []});
    });

    test("keeps its features if the possible ones can't be loaded", async () => {
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        mocked(getRules).mockRejectedValue(new Error("Network Error"));
        open(<EditCompetitionPage/>, {...tour, features: [Feature.CAPTAIN]});
        await screen.findByText("No se ha podido cargar, así que se quedará como está.");
        await type("Nombre", "Le Tour");
        expect(await saved()).toMatchObject({features: ["CAPTAIN"]});
    });

    test("always has a year and a number of stages", async () => {
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(input("Año").value).toBe("2027"));
        await type("Año", "");
        expect(input("Año").value).toBe("");
        expect(submit()).toBeDisabled();
        await type("Año", "2028");
        await type("Número de etapas", "");
        expect(submit()).toBeDisabled();
        await type("Número de etapas", "20");
        expect(await saved()).toMatchObject({year: 2028, numberOfStages: 20});
    });

    test("has the mountain stages that the admin says, in order", async () => {
        open(<EditCompetitionPage/>, {...tour, mountainStages: [14]});
        await waitFor(() => expect(mountains().findTokens().map(token => token.getElement().textContent)).toEqual(["Etapa 14"]));
        act(() => mountains().openDropdown());
        expect(mountains().findDropdown().findOptions()).toHaveLength(21);
        act(() => mountains().selectOptionByValue("20"));
        act(() => mountains().selectOptionByValue("6"));
        expect(await saved()).toMatchObject({mountainStages: [6, 14, 20]});
    });

    test("without any of them, they are looked for again", async () => {
        open(<EditCompetitionPage/>, {...tour, mountainStages: [14]});
        await waitFor(() => expect(mountains().findTokens()).toHaveLength(1));
        act(() => mountains().openDropdown());
        act(() => mountains().selectOptionByValue("14"));
        expect(await saved()).toMatchObject({mountainStages: null});
    });

    test("keeps its code: with the one of another race, that one would be overwritten", async () => {
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(input("Código").value).toBe("tour_de_france_2027"));
        expect(input("Código")).toHaveAttribute("readonly");
    });

    test("is only saved with something changed, and once", async () => {
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(input("Nombre").value).toBe("Tour"));
        expect(submit()).toBeDisabled();
        expect(reason()).toBe("Ya está guardado");
        expect(screen.getByRole("link", {name: "Cancelar"})).toHaveAttribute("href", "/admin");

        await type("Nombre", "Le Tour");
        mocked(getCompetitions).mockResolvedValue([{...tour, name: "Le Tour"}]);
        await saved();
        expect(await screen.findByText("Le Tour 2027")).toBeInTheDocument();
        await waitFor(() => expect(submit()).toBeDisabled());
        expect(input("Nombre").value).toBe("Le Tour");
    });

    test("keeps what is written if it can't be saved", async () => {
        mocked(editCompetition).mockRejectedValue(new Error("Network Error"));
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(input("Nombre").value).toBe("Tour"));
        await type("Nombre", "Le Tour");
        await saved();
        expect(await screen.findByText("Error al editar la competición")).toBeInTheDocument();
        expect(input("Nombre").value).toBe("Le Tour");
        expect(submit()).toBeEnabled();
    });

    test("asks before going to another race with something not saved", async () => {
        const vuelta = {...tour, code: "vuelta_2027", name: "Vuelta"} as Competition;
        const chooseRace = (code: string) => {
            act(() => createWrapper().findAllSelects()[0].openDropdown());
            act(() => createWrapper().findAllSelects()[0].selectOptionByValue(code));
        };
        open(<EditCompetitionPage/>, tour, vuelta);
        await waitFor(() => expect(input("Nombre").value).toBe("Tour"));
        await type("Nombre", "Le Tour");
        chooseRace("vuelta_2027");
        await userEvent.click(await screen.findByRole("button", {name: "Volver"}));
        expect(input("Nombre").value).toBe("Le Tour");

        chooseRace("vuelta_2027");
        await userEvent.click(await screen.findByRole("button", {name: "Continuar sin guardar"}));
        await waitFor(() => expect(input("Nombre").value).toBe("Vuelta"));
        expect(submit()).toBeDisabled();
        // With nothing to lose, it doesn't ask.
        chooseRace("tour_de_france_2027");
        await waitFor(() => expect(input("Nombre").value).toBe("Tour"));
        expect(editCompetition).not.toHaveBeenCalled();
    });

    test("keeps what is written when the list of races is loaded again", async () => {
        const client = createQueryClient();
        mocked(getCompetitions).mockResolvedValue([tour]);
        render(
            <AuthProvider>
                <QueryClientProvider client={client}><MemoryRouter><EditCompetitionPage/></MemoryRouter></QueryClientProvider>
            </AuthProvider>
        );
        await waitFor(() => expect(input("Nombre").value).toBe("Tour"));
        await type("Nombre", "Le Tour");
        // It has started, and there is another one, which shows when the page has the new list.
        mocked(getCompetitions).mockResolvedValue([{...tour, state: "STARTED"}, {...tour, code: "vuelta_2027", name: "Vuelta"}]);
        act(() => createWrapper().findAllSelects()[0].openDropdown());
        act(() => { client.invalidateQueries({queryKey: ["getCompetitions"]}); });
        await waitFor(() => expect(createWrapper().findAllSelects()[0].findDropdown().findOptions()).toHaveLength(2));
        expect(input("Nombre").value).toBe("Le Tour");
        expect(screen.queryByText("Cambios sin guardar")).not.toBeInTheDocument();
    });
});
