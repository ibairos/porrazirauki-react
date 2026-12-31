/** New riders, and the other spellings of the names of riders and teams. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, fireEvent, render, renderHook, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {COUNTRIES_MAP} from "common/const";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import useCountries from "pages/admin/hooks/useCountries";
import AddRiderPage from "pages/admin/pages/add_rider/AddRiderPage";
import AddRiderSynonymPage from "pages/admin/pages/add_rider_synonym/AddRiderSynonymPage";
import AddRiderSynonymsPage from "pages/admin/pages/add_rider_synonyms/AddRiderSynonymsPage";
import AddTeamSynonymsPage from "pages/admin/pages/add_team_synonyms/AddTeamSynonymsPage";
import addRiderSynonyms from "api/addRiderSynonyms";
import addTeamSynonyms from "api/addTeamSynonyms";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import createRiders from "api/createRiders";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getRiderSynonyms from "api/getRiderSynonyms";
import getTeamSynonyms from "api/getTeamSynonyms";
import i18n from "i18n";

vi.mock("api/addRiderSynonyms");
vi.mock("api/addTeamSynonyms");
vi.mock("api/createRiders");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getRiderSynonyms");
vi.mock("api/getTeamSynonyms");

const mocked = (fn: unknown) => fn as Mock;

const giro = {code: "giro", name: "Giro", year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", numberOfStages: 21, closesAt: 1};
const vuelta = {...giro, code: "vuelta", name: "Vuelta", closesAt: 2};
const LIST = "\t\tPogačar, Tadej\t60 mls.\tUAE\n\t\tAyuso, Juan\t24.2 mls.\tLidl\n";
const RIDERS = [{name: "Tadej POGAČAR", value: 60, team: "UAE"}, {name: "Juan AYUSO", value: 24.2, team: "Lidl"}];
/** The API gives every spelling of each one, the closest first. */
const POGACAR = [
    {preferredNameId: 9, synonym: "Tadej POGACAR"}, {preferredNameId: 9, synonym: "POGACAR Tadej"}, {preferredNameId: 4, synonym: "Tadej PO"}
];

/** The one of the page: the bar above has another "Buscar", which it never shows. */
const button = (name: string) => screen.getAllByRole("button", {name}).at(-1)!;
const press = (name: string) => userEvent.click(button(name));
const input = (name: string) => screen.getByRole("textbox", {name});
const select = (label: string) => createWrapper().findAllFormFields()
    .find(field => field.findLabel()?.getElement().textContent === label)!.findControl()!.findSelect()!;
const options = (label: string) => {
    act(() => select(label).openDropdown());
    const texts = select(label).findDropdown().findOptions().map(option => option.getElement().textContent);
    act(() => select(label).closeDropdown());
    return texts;
};
const choose = (label: string, value: string) => {
    act(() => select(label).openDropdown());
    act(() => select(label).selectOptionByValue(value));
};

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
    mocked(getCompetitions).mockResolvedValue([giro, vuelta]);
    mocked(createRiders).mockReset().mockResolvedValue([901]);
    [addRiderSynonyms, addTeamSynonyms].forEach(fn => mocked(fn).mockReset().mockResolvedValue(undefined));
    [getRiderSynonyms, getTeamSynonyms].forEach(fn => mocked(fn).mockReset().mockResolvedValue([]));
});

describe("the countries", () => {

    afterEach(() => act(async () => { await i18n.changeLanguage("es"); }));

    const countries = async (language: string) => {
        await act(async () => { await i18n.changeLanguage(language); });
        return renderHook(() => useCountries()).result.current;
    };

    test.each([
        ["es", "España", "Países Bajos", "País Vasco"],
        ["ca", "Espanya", "Països Baixos", "País Basc"],
        ["en", "Spain", "Netherlands", "Basque Country"]
    ])("are in the language of the page: %s", async (language, spain, netherlands, basqueCountry) => {
        const {getCountryName} = await countries(language);
        expect(["Spain", "Netherlands", "Basque Country"].map(getCountryName)).toEqual([spain, netherlands, basqueCountry]);
    });

    test("without a name there, they are as they are saved", async () => {
        const {getCountryName} = await countries("es");
        expect(getCountryName("Scotland")).toBe("Scotland");
        expect(getCountryName("Nowhere")).toBe("Nowhere");
    });

    test("are all there once, in order, and saved in English", async () => {
        const {countryOptions} = await countries("es");
        expect(countryOptions).toHaveLength(new Set(COUNTRIES_MAP.values()).size);
        expect(countryOptions).toContainEqual({value: "Spain", label: "España"});
        const labels = countryOptions.map(({label}) => label ?? "");
        expect(new Set(labels).size).toBe(labels.length);
        expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, "es")));
        countryOptions.forEach(({value}) => expect(COUNTRIES_MAP.has(value ?? "")).toBe(true));
    });
});

describe("a new rider", () => {

    test("only needs a name, and their number says whether they are new", async () => {
        open(<AddRiderPage/>);
        expect(button("Añadir ciclista")).toBeDisabled();
        await userEvent.type(input("Nombre"), "  Hodei MUÑOZ ");
        choose("País (opcional)", "Spain");
        await press("Añadir ciclista");

        expect(await screen.findByText("Hodei MUÑOZ, con el número 901. Si ya existía, no ha cambiado.")).toBeInTheDocument();
        expect(createRiders).toHaveBeenCalledExactlyOnceWith([{name: "Hodei MUÑOZ", country: "Spain"}], "token");
        // Ready for another one.
        expect(input("Nombre")).toHaveValue("");
        expect(select("País (opcional)").findTrigger().getElement()).toHaveTextContent("Elige un país");
        expect(button("Añadir ciclista")).toBeDisabled();
    });

    test("stays written if it can't be added", async () => {
        mocked(createRiders).mockRejectedValue(new Error("Network Error"));
        open(<AddRiderPage/>);
        await userEvent.type(input("Nombre"), "Hodei MUÑOZ");
        await press("Añadir ciclista");
        expect(await screen.findByText("No se ha podido añadir el ciclista")).toBeInTheDocument();
        expect(input("Nombre")).toHaveValue("Hodei MUÑOZ");
    });

    test("can be left without adding anybody, and it leads to the admin page", () => {
        open(<AddRiderPage/>);
        expect(screen.getByRole("link", {name: "Cancelar"})).toHaveAttribute("href", "/admin");
    });
});

describe("another spelling of a rider", () => {

    const name = () => input("Nombre tal como sale en los resultados");
    const RIDER = "Ciclista al que corresponde «T. Pogacar»";

    test("is saved for the rider that the admin says", async () => {
        mocked(getRiderSynonyms).mockResolvedValue([{riderName: "T. Pogacar", synonyms: POGACAR}]);
        open(<AddRiderSynonymPage/>);
        expect(button("Buscar")).toBeDisabled();
        await userEvent.type(name(), " T. Pogacar ");
        await press("Buscar");
        await screen.findByText(RIDER);
        expect(getRiderSynonyms).toHaveBeenCalledExactlyOnceWith([{name: "T. Pogacar"}], "token");
        // Each rider once, the closest first, and none is chosen for the admin.
        expect(options(RIDER)).toEqual(["Tadej POGACAR", "Tadej PO"]);
        expect(button("Guardar sinónimo")).toBeDisabled();

        choose(RIDER, "9");
        await press("Guardar sinónimo");
        expect(await screen.findByText("T. Pogacar → Tadej POGACAR")).toBeInTheDocument();
        expect(addRiderSynonyms).toHaveBeenCalledExactlyOnceWith([{preferredNameId: 9, synonym: "T. Pogacar"}], "token");
        expect(name()).toHaveValue("");
        expect(screen.queryByRole("button", {name: "Guardar sinónimo"})).not.toBeInTheDocument();
    });

    test("isn't given to the rider of the name before", async () => {
        mocked(getRiderSynonyms).mockResolvedValue([{riderName: "T. Pogacar", synonyms: POGACAR}]);
        open(<AddRiderSynonymPage/>);
        await userEvent.type(name(), "T. Pogacar");
        await press("Buscar");
        await screen.findByText(RIDER);
        choose(RIDER, "9");
        await userEvent.type(name(), "x");
        expect(screen.queryByRole("button", {name: "Guardar sinónimo"})).not.toBeInTheDocument();
        // Nor when it's written and searched again.
        await userEvent.type(name(), "{Backspace}");
        expect(screen.queryByRole("button", {name: "Guardar sinónimo"})).not.toBeInTheDocument();
        await press("Buscar");
        await screen.findByText(RIDER);
        expect(button("Guardar sinónimo")).toBeDisabled();
    });

    test("isn't needed for a name that is known", async () => {
        open(<AddRiderSynonymPage/>);
        await userEvent.type(name(), "Tadej POGAČAR");
        await press("Buscar");
        expect(await screen.findByText("«Tadej POGAČAR» no necesita ningún sinónimo.")).toBeInTheDocument();
        // It was about that name.
        await userEvent.type(name(), "x");
        expect(screen.queryByText(/no necesita ningún sinónimo/)).not.toBeInTheDocument();
    });

    test("without anybody alike, it leads to where a rider is added", async () => {
        mocked(getRiderSynonyms).mockResolvedValue([{riderName: "Nobody", synonyms: []}]);
        open(<AddRiderSynonymPage/>);
        await userEvent.type(name(), "Nobody");
        await press("Buscar");
        expect(await screen.findByText("Añade antes a «Nobody» como ciclista.")).toBeInTheDocument();
        expect(screen.getByRole("link", {name: "Añadir ciclista"})).toHaveAttribute("href", "/admin/add_rider");
    });

    test("says it if it can't be searched or saved, and nothing is lost", async () => {
        mocked(getRiderSynonyms).mockRejectedValueOnce(new Error("Network Error"))
            .mockResolvedValue([{riderName: "T. Pogacar", synonyms: POGACAR}]);
        mocked(addRiderSynonyms).mockRejectedValue(new Error("Network Error"));
        open(<AddRiderSynonymPage/>);
        await userEvent.type(name(), "T. Pogacar");
        await press("Buscar");
        expect(await screen.findByText("No se ha podido buscar el nombre")).toBeInTheDocument();
        await press("Buscar");
        await screen.findByText(RIDER);
        expect(screen.queryByText("No se ha podido buscar el nombre")).not.toBeInTheDocument();
        choose(RIDER, "9");
        await press("Guardar sinónimo");
        expect(await screen.findByText("No se ha podido guardar el sinónimo")).toBeInTheDocument();
        expect(name()).toHaveValue("T. Pogacar");
        expect(button("Guardar sinónimo")).toBeEnabled();
    });
});

describe("the unknown names of a list", () => {

    const textarea = () => input("Lista de ciclistas");
    const paste = (text: string) => fireEvent.change(textarea(), {target: {value: text}});

    test("are saved one by one or all together, and the rest is still there", async () => {
        mocked(getRiderSynonyms).mockResolvedValue([
            {riderName: "Tadej POGAČAR", synonyms: POGACAR},
            {riderName: "Juan AYUSO", synonyms: [{preferredNameId: 7, synonym: "Juan AYUSO PESQUERA"}]}
        ]);
        open(<AddRiderSynonymsPage/>);
        expect(button("Buscar nombres desconocidos")).toBeDisabled();
        paste(LIST);
        expect(screen.getByText("2 ciclistas en la lista")).toBeInTheDocument();
        await press("Buscar nombres desconocidos");

        await screen.findByText("2 nombres desconocidos");
        expect(getRiderSynonyms).toHaveBeenCalledExactlyOnceWith(RIDERS, "token");
        expect(options("Tadej POGAČAR")).toEqual(["Tadej POGACAR", "Tadej PO"]);
        expect(button("Guardar los nombres")).toBeDisabled();
        choose("Tadej POGAČAR", "9");
        await press("Guardar los nombres");

        expect(await screen.findByText("Tadej POGAČAR → Tadej POGACAR")).toBeInTheDocument();
        expect(addRiderSynonyms).toHaveBeenCalledExactlyOnceWith([{preferredNameId: 9, synonym: "Tadej POGAČAR"}], "token");
        expect(screen.getByText("1 nombre desconocido")).toBeInTheDocument();
        expect(textarea()).toHaveValue(LIST);
        choose("Juan AYUSO", "7");
        await press("Guardar los nombres");
        await waitFor(() => expect(addRiderSynonyms).toHaveBeenLastCalledWith([{preferredNameId: 7, synonym: "Juan AYUSO"}], "token"));
        await waitFor(() => expect(screen.queryByText(/desconocido$/)).not.toBeInTheDocument());
    });

    test("aren't those of another list", async () => {
        mocked(getRiderSynonyms).mockResolvedValue([{riderName: "Tadej POGAČAR", synonyms: POGACAR}]);
        open(<AddRiderSynonymsPage/>);
        paste(LIST);
        await press("Buscar nombres desconocidos");
        await screen.findByText("1 nombre desconocido");
        choose("Tadej POGAČAR", "9");
        paste(`${LIST}\t\tDel Toro, Isaac\t30 mls.\tUAE\n`);
        expect(screen.queryByText("1 nombre desconocido")).not.toBeInTheDocument();
        await press("Buscar nombres desconocidos");
        await screen.findByText("1 nombre desconocido");
        expect(button("Guardar los nombres")).toBeDisabled();
    });

    test("may be none", async () => {
        open(<AddRiderSynonymsPage/>);
        paste(LIST);
        await press("Buscar nombres desconocidos");
        expect(await screen.findByText("Se reconocen todos los nombres")).toBeInTheDocument();
        expect(screen.queryByRole("button", {name: "Guardar los nombres"})).not.toBeInTheDocument();
    });

    test("can't be read from any text", () => {
        open(<AddRiderSynonymsPage/>);
        paste("Pogacar 60 UAE");
        expect(screen.getByText("No se ha podido leer ningún ciclista.")).toBeInTheDocument();
        expect(button("Buscar nombres desconocidos")).toBeDisabled();
    });

    test("say it if they can't be searched or saved, and the list is still there", async () => {
        mocked(getRiderSynonyms).mockRejectedValueOnce(new Error("Network Error"))
            .mockResolvedValue([{riderName: "Tadej POGAČAR", synonyms: POGACAR}]);
        mocked(addRiderSynonyms).mockRejectedValue(new Error("Network Error"));
        open(<AddRiderSynonymsPage/>);
        paste(LIST);
        await press("Buscar nombres desconocidos");
        expect(await screen.findByText("No se han podido buscar los nombres")).toBeInTheDocument();
        expect(textarea()).toHaveValue(LIST);
        await press("Buscar nombres desconocidos");
        await screen.findByText("1 nombre desconocido");
        choose("Tadej POGAČAR", "9");
        await press("Guardar los nombres");
        expect(await screen.findByText("Error al añadir los sinónimos")).toBeInTheDocument();
        expect(screen.getByText("1 nombre desconocido")).toBeInTheDocument();
        expect(button("Guardar los nombres")).toBeEnabled();
    });
});

describe("the unknown teams of a list", () => {

    const paste = async () => fireEvent.change(
        await screen.findByRole("textbox", {name: "Lista de ciclistas"}), {target: {value: LIST}}
    );

    test("are looked for in the season of the race", async () => {
        mocked(getTeamSynonyms).mockResolvedValue([{teamName: "UAE", synonyms: [{preferredNameId: 3, synonym: "UAE Team Emirates"}]}]);
        open(<AddTeamSynonymsPage/>);
        await paste();
        await press("Buscar nombres desconocidos");
        await screen.findByText("1 nombre desconocido");
        expect(getTeamSynonyms).toHaveBeenCalledExactlyOnceWith(RIDERS, giro, "token");
        choose("UAE", "3");
        await press("Guardar los nombres");
        expect(await screen.findByText("UAE → UAE Team Emirates")).toBeInTheDocument();
        expect(addTeamSynonyms).toHaveBeenCalledExactlyOnceWith([{preferredNameId: 3, synonym: "UAE"}], "token");
        expect(addRiderSynonyms).not.toHaveBeenCalled();
    });

    test("aren't those of another race, which may be of another season", async () => {
        mocked(getTeamSynonyms).mockResolvedValue([{teamName: "UAE", synonyms: [{preferredNameId: 3, synonym: "UAE Team Emirates"}]}]);
        open(<AddTeamSynonymsPage/>);
        await paste();
        await press("Buscar nombres desconocidos");
        await screen.findByText("1 nombre desconocido");
        act(() => createWrapper().findAllSelects()[0].openDropdown());
        act(() => createWrapper().findAllSelects()[0].selectOptionByValue("vuelta"));
        expect(screen.queryByText("1 nombre desconocido")).not.toBeInTheDocument();
        await paste();
        await press("Buscar nombres desconocidos");
        await waitFor(() => expect(getTeamSynonyms).toHaveBeenLastCalledWith(RIDERS, vuelta, "token"));
    });

    test("can't be looked for once the race has started, and it says so", async () => {
        mocked(getTeamSynonyms).mockRejectedValue(new CompetitionStartedError());
        open(<AddTeamSynonymsPage/>);
        await paste();
        await press("Buscar nombres desconocidos");
        expect(await screen.findByText("La competición ya ha empezado y no se pueden hacer cambios.")).toBeInTheDocument();
    });

    test("need a race that is still open", async () => {
        mocked(getCompetitions).mockResolvedValue([{...giro, state: "FINISHED"}]);
        open(<AddTeamSynonymsPage/>);
        await waitFor(() => expect(getCompetitions).toHaveBeenCalled());
        expect(await screen.findByText(i18n.t("admin:noneOpen"))).toBeInTheDocument();
        expect(screen.queryByRole("textbox", {name: "Lista de ciclistas"})).not.toBeInTheDocument();
    });
});
