/** The rules of each kind of race, as the API sends them. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import {Feature} from "model/Feature";
import {RaceKind} from "model/RaceKind";
import Rules from "model/Rules";
import AboutPage from "pages/about/AboutPage";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getRules from "api/getRules";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getRules");

const ALL = Object.values(Feature);
const rules: Record<RaceKind, Rules> = {
    GRAND_TOUR: {
        teamSize: 12, budget: 150, stage: [125, 80], firstBasque: 100, overall: [30, 15], teamTimeTrial: [50], combative: 25,
        finalOverall: [500, 400], finalPoints: 101, finalMountains: 102, finalYouth: 103, finalTeam: 50, lastRider: 51, question: 52,
        features: ALL, usualFeatures: ALL
    },
    ONE_WEEK: {
        teamSize: 8, budget: 100, stage: [80, 60], firstBasque: 50, overall: [20, 10], teamTimeTrial: [35], combative: 15,
        finalOverall: [250, 190], finalPoints: 75, finalMountains: 76, finalYouth: 0, finalTeam: 35, lastRider: 25, question: 26,
        features: ALL, usualFeatures: ALL
    },
    ONE_DAY: {
        teamSize: 8, budget: 100, stage: [250, 190, 150], firstBasque: 40, overall: [], teamTimeTrial: [], combative: 0,
        finalOverall: [], finalPoints: 0, finalMountains: 0, finalYouth: 0, finalTeam: 0, lastRider: 0, question: 27,
        features: [Feature.QUESTIONS, Feature.CAPTAIN, Feature.FIRST_BASQUE], usualFeatures: [Feature.CAPTAIN, Feature.FIRST_BASQUE]
    }
};

const open = () => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter><AboutPage/></MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);
const choose = (kind: string) => userEvent.click(screen.getByRole("button", {name: kind}));
const tabs = () => screen.getAllByRole("tab").map(tab => tab.textContent);
/** The tables of the open tab, by their title. */
const tables = () => Object.fromEntries(createWrapper().findAllTables().map(table => [
    table.findHeaderSlot()?.getElement().textContent,
    within(table.getElement()).getAllByRole("row").slice(1)
        .map(row => within(row).getAllByRole("cell").map(cell => cell.textContent).join(": "))
]));

beforeEach(() => {
    (getNotifications as Mock).mockResolvedValue([]);
    (getRules as Mock).mockResolvedValue(rules);
});

test("a grand tour scores by stage and in the final classifications", async () => {
    open();
    await screen.findByText("Tu equipo son 12 corredores que, entre todos, no pueden costar más de 150 mls.");
    expect(tabs()).toEqual(["Puntos por etapa", "Puntos por la general", "Capitán", "Maillots"]);
    expect(tables()).toEqual({
        "Clasificación de la etapa": ["1: 125", "2: 80"],
        "Clasificación general": ["1: 30", "2: 15"],
        "Contrarreloj por equipos (por ciclista)": ["1: 50"],
        "Otros puntos": ["Más combativo: 25"]
    });

    await userEvent.click(screen.getByRole("tab", {name: "Puntos por la general"}));
    expect(tables()).toEqual({
        "Clasificación general": ["1: 500", "2: 400"],
        "Otros puntos": [
            "Montaña: 102", "Regularidad: 101", "Jóvenes: 103", "Primer vasco: 100", "Último de la general: 51",
            "Clasificación por equipos (por ciclista): 50", "Cada pregunta acertada: 52"
        ]
    });
    // Without an account, the API wouldn't say which races there are.
    expect(getCompetitions).not.toHaveBeenCalled();
});

test("a race of one week has its own points, in the tab that was open", async () => {
    open();
    await userEvent.click(await screen.findByRole("tab", {name: "Puntos por la general"}));
    await choose("Vueltas de una semana");
    expect(screen.getByText("Tu equipo son 8 corredores que, entre todos, no pueden costar más de 100 mls.")).toBeInTheDocument();
    expect(tables()).toEqual({
        "Clasificación general": ["1: 250", "2: 190"],
        // What isn't worth anything isn't there.
        "Otros puntos": [
            "Montaña: 76", "Regularidad: 75", "Primer vasco: 50", "Último de la general: 25",
            "Clasificación por equipos (por ciclista): 35", "Cada pregunta acertada: 26"
        ]
    });
});

test("a race of one day has a single table of points, and neither questions nor jerseys", async () => {
    open();
    await userEvent.click(await screen.findByRole("tab", {name: "Maillots"}));
    await choose("Carreras de un día");
    expect(screen.getByText(/^Tu equipo son 8 corredores .* 100 mls\. En estas carreras no hay preguntas\.$/)).toBeInTheDocument();
    expect(tabs()).toEqual(["Puntos", "Capitán"]);
    expect(tables()).toEqual({
        "Clasificación de la carrera": ["1: 250", "2: 190", "3: 150"],
        "Otros puntos": ["Primer vasco: 40"]
    });
});

describe("signed in", () => {

    const race = (name: string, kind: string, features: Feature[], state = "NOT_STARTED") => (
        {code: name, name, year: 2027, kind, state, features}
    ) as Competition;
    const openWith = (...competitions: Competition[]) => {
        window.localStorage.setItem("auth", JSON.stringify({
            user: {token: "token", uid: "me", name: "Ane"}, isSignedIn: true, isAdmin: false, league: {leagueId: 1, name: "Zirauki"}
        }));
        (getCompetitions as Mock).mockResolvedValue(competitions);
        open();
    };
    /** Each sentence of the notice, if there is any. */
    const notice = () => Array.from(createWrapper().findAlert()?.findContent().getElement().children ?? []).map(({textContent}) => textContent);

    test("it says which races of the kind don't have what is usual, until they are over", async () => {
        const without = (...features: Feature[]) => ALL.filter(feature => !features.includes(feature));
        openWith(
            race("Itzulia", "ONE_WEEK", without(Feature.QUESTIONS, Feature.COMBATIVE)),
            race("Suisse", "ONE_WEEK", without(Feature.CAPTAIN), "STARTED"),
            race("Catalunya", "ONE_WEEK", ALL),
            race("Romandie", "ONE_WEEK", without(Feature.JERSEYS), "FINISHED"),
            race("Tour", "GRAND_TOUR", ALL)
        );
        await screen.findByRole("tab", {name: "Capitán"});
        expect(createWrapper().findAlert()).toBeNull();
        await choose("Vueltas de una semana");
        expect(notice()).toEqual(["Itzulia 2027 no tiene: preguntas, más combativo.", "Suisse 2027 no tiene: capitán."]);
    });

    test("a race of one day can have questions, and then they are in its table", async () => {
        openWith(race("San Remo", "ONE_DAY", [Feature.QUESTIONS, Feature.CAPTAIN, Feature.FIRST_BASQUE]));
        await screen.findByRole("tab", {name: "Capitán"});
        await choose("Carreras de un día");
        expect(notice()).toEqual(["San Remo 2027 también tiene: preguntas."]);
        expect(screen.queryByText(/no hay preguntas/)).not.toBeInTheDocument();
        expect(tables()).toMatchObject({"Otros puntos": ["Primer vasco: 40", "Cada pregunta acertada: 27"]});
    });
});

test("without the rules, it says so", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    (getRules as Mock).mockRejectedValue(new Error("Network Error"));
    open();
    expect(await screen.findByText("Prueba a recargar la página.")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
});
