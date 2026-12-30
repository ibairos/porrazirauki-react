/**
 * Filling in the picks for a competition: the reminder that takes players from
 * the lineup to the questions, and copying picks from another league.
 */
import React from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {onlineManager, QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import NavigationBar from "components/NavigationBar";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import League from "model/League";
import LineupPage from "pages/lineup/LineupPage";
import QuestionsPage from "pages/questions/QuestionsPage";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import saveAnswers from "api/saveAnswers";
import saveLineups from "api/saveLineups";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getQuestions");
vi.mock("api/getRiders");
vi.mock("api/saveAnswers");
vi.mock("api/saveLineups");

const mocked = (fn: unknown) => fn as Mock;

const grandTour = {
    year: 2026, state: "NOT_STARTED", kind: "GRAND_TOUR", teamSize: 12, budget: 150, features: ["QUESTIONS", "CAPTAIN"], hasQuestions: true
};
const giro = {...grandTour, code: "giro", name: "Giro"} as Competition;
const tour = {...grandTour, code: "tour", name: "Tour"} as Competition;
const sanRemo = {
    code: "sanremo", name: "San Remo", year: 2026, state: "NOT_STARTED", kind: "ONE_DAY", teamSize: 8, budget: 100,
    features: ["CAPTAIN"], hasQuestions: false
} as Competition;
const here = {leagueId: 1, name: "Zirauki"} as League;
const other = {leagueId: 2, name: "Lagunak"} as League;

// What the user has saved, by league and competition: rider ids, the captain
// (the first rider unless said otherwise), and an option for each of the two
// questions (undefined if not answered).
let savedRiders: Record<string, number[]>;
let savedCaptain: Record<string, number | null>;
let savedAnswers: Record<string, (number | undefined)[]>;

const twelve = Array.from({length: 12}, (_, index) => index + 1);

const signIn = (leagues: League[]) => window.localStorage.setItem("auth", JSON.stringify({
    user: {token: "token", uid: "me", leagues}, isSignedIn: true, isAdmin: false, league: here
}));

const open = (page: React.ReactElement, url = "/", client = createQueryClient()) => render(
    <AuthProvider>
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[url]}>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

/** As if the page had been open for long enough to load again whatever can be loaded again. */
const openLongAgo = (page: React.ReactElement) => {
    const client = createQueryClient();
    const {queries, ...others} = client.getDefaultOptions();
    client.setDefaultOptions({...others, queries: {...queries, staleTime: 0}});
    return open(page, "/", client);
};

const saveButton = () => screen.getByRole("button", {name: /^guardar$/i});
const rider = (id: number) => screen.getAllByRole("checkbox")[id];  // 0 is "select all"
const reminder = () => screen.queryByText("Te faltan las preguntas de Giro");
const captainSelect = () => {
    const panel = createWrapper().findSplitPanel();
    const select = panel && createWrapper(panel.getElement()).findSelect();
    if (!select) {
        throw new Error("There is nowhere to choose the captain.");
    }
    return select;
};
const captain = () => captainSelect().findTrigger().getElement().textContent;
const chooseCaptain = (id: number) => {
    act(() => captainSelect().openDropdown());
    act(() => captainSelect().selectOptionByValue(`${id}`, {expandToViewport: true}));
};
const copyFromLagunak = async () => {
    await userEvent.click(await screen.findByRole("button", {name: "Copiar de otra liga"}));
    await userEvent.click(await screen.findByText("Lagunak"));
};
const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve)); });
const loseConnection = () => act(async () => { window.dispatchEvent(new Event("offline")); });
const getConnectionBack = () => act(async () => { window.dispatchEvent(new Event("online")); });

beforeEach(() => {
    signIn([here, other]);
    savedRiders = {"1-giro": twelve};
    savedCaptain = {};
    savedAnswers = {};
    mocked(getCompetitions).mockResolvedValue([giro, tour]);
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getRiders).mockImplementation(async (competition: Competition, league: League) => {
        const picks = `${league.leagueId}-${competition.code}`;
        const riderIds = savedRiders[picks] || [];
        const captain = savedCaptain[picks] === undefined ? riderIds[0] : savedCaptain[picks];
        return Array.from({length: 20}, (_, index) => ({
            riderId: index + 1, name: `Rider ${index + 1}`, team: "Team", value: 10,
            selected: riderIds.includes(index + 1),
            captain: captain === index + 1
        }));
    });
    mocked(getQuestions).mockImplementation(async (competition: Competition, league: League) =>
        [1, 2].map(questionId => ({
            questionId, text: `${competition.name} question ${questionId}`,
            answers: [1, 2].map(option => ({
                answerId: questionId * 10 + option, text: `Option ${questionId}${option}`,
                selected: (savedAnswers[`${league.leagueId}-${competition.code}`] || [])[questionId - 1] === option
            }))
        }))
    );
    mocked(saveLineups).mockResolvedValue(undefined);
    mocked(saveAnswers).mockResolvedValue(undefined);

    // jsdom doesn't navigate, and its location can't be spied on.
    vi.stubGlobal("location", {...window.location, assign: vi.fn()});
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    onlineManager.setOnline(true);
});

const saveTheLineup = async () => {
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await userEvent.click(saveButton());
    await screen.findByText("Alineación guardada correctamente");
};

describe("the reminder after saving a lineup", () => {

    test("counts down and goes to the questions of that competition", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        vi.useFakeTimers();
        await userEvent.click(saveButton(), {delay: null});
        await waitFor(() => expect(reminder()).toBeInTheDocument());

        for (let second = 1; second < 9; second++) {
            act(() => { vi.advanceTimersByTime(1000); });
        }
        expect(reminder()).toBeInTheDocument();
        expect(window.location.assign).not.toHaveBeenCalled();

        act(() => { vi.advanceTimersByTime(1000); });
        act(() => { vi.advanceTimersByTime(1000); });
        expect(window.location.assign).toHaveBeenCalledTimes(1);
        expect(window.location.assign).toHaveBeenCalledWith("/questions?competition=giro");
    });

    test.each([
        ["the user prefers to stay", () => userEvent.click(screen.getByRole("button", {name: "Quedarme aquí"}), {delay: null})],
        ["the lineup is changed", () => userEvent.click(rider(1), {delay: null})],
        ["the captain is changed", async () => chooseCaptain(2)]
    ])("is cancelled if %s", async (_reason, cancel) => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        vi.useFakeTimers();
        await userEvent.click(saveButton(), {delay: null});
        await waitFor(() => expect(reminder()).toBeInTheDocument());

        await cancel();

        expect(reminder()).not.toBeInTheDocument();
        for (let second = 0; second < 15; second++) {
            act(() => { vi.advanceTimersByTime(1000); });
        }
        expect(window.location.assign).not.toHaveBeenCalled();
    });

    test("shows if only some questions are answered", async () => {
        savedAnswers = {"1-giro": [1, undefined]};
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(reminder()).toBeInTheDocument());
    });

    test("doesn't show after saving again if they have been answered meanwhile, in another tab", async () => {
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(reminder()).toBeInTheDocument());

        savedAnswers = {"1-giro": [1, 2]};
        chooseCaptain(2);
        await userEvent.click(saveButton());
        await waitFor(() => expect(getQuestions).toHaveBeenCalledTimes(2));
        await settle();
        expect(reminder()).not.toBeInTheDocument();
    });

    test.each([
        ["all the questions are answered", () => { savedAnswers = {"1-giro": [1, 2]}; }],
        ["there are no questions", () => { mocked(getQuestions).mockResolvedValue([]); }],
        ["the questions can't be loaded", () => { mocked(getQuestions).mockRejectedValue(new Error("offline")); }]
    ])("doesn't show if %s", async (_reason, given) => {
        given();
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(getQuestions).toHaveBeenCalled());
        await settle();
        expect(reminder()).not.toBeInTheDocument();
    });

    test("doesn't show if the lineup wasn't saved, and a started race is explained", async () => {
        mocked(saveLineups).mockRejectedValue(new CompetitionStartedError());
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        await userEvent.click(saveButton());

        // In the message, and in the button.
        expect(await screen.findAllByText("La competición ya ha empezado y no se pueden hacer cambios.")).toHaveLength(2);
        await settle();
        expect(reminder()).not.toBeInTheDocument();
        expect(getQuestions).not.toHaveBeenCalled();
    });
});

describe("picks that aren't saved yet are never lost", () => {

    const startSaving = async (save: unknown) => {
        let finish: () => void = () => undefined;
        mocked(save).mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
        await userEvent.click(saveButton());
        return async () => {
            await waitFor(() => expect(save).toHaveBeenCalled());
            await act(async () => finish());
            await settle();
        };
    };

    test("riders changed while saving can be saved, and the reminder stays away", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        const finishSaving = await startSaving(saveLineups);
        await userEvent.click(rider(12));
        await userEvent.click(rider(13));
        await finishSaving();

        await screen.findByText("Alineación guardada correctamente");
        expect(reminder()).not.toBeInTheDocument();
        expect(saveButton()).toBeEnabled();
    });

    test("a captain changed while saving can be saved, and the reminder stays away", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        const finishSaving = await startSaving(saveLineups);
        chooseCaptain(2);
        await finishSaving();

        await screen.findByText("Alineación guardada correctamente");
        expect(reminder()).not.toBeInTheDocument();
        expect(saveButton()).toBeEnabled();
    });

    test("answers changed while saving can be saved", async () => {
        savedAnswers = {"1-giro": [1, 1]};
        open(<QuestionsPage/>);
        await screen.findByText("Giro question 1");
        const finishSaving = await startSaving(saveAnswers);
        await userEvent.click(screen.getByLabelText("Option 12"));
        await finishSaving();

        await screen.findByText("Preguntas guardadas correctamente");
        expect(saveButton()).toBeEnabled();
    });

    test.each([
        ["a lineup", <LineupPage key="lineup"/>, saveLineups],
        ["the answers", <QuestionsPage key="questions"/>, saveAnswers]
    ])("saving %s again is possible after a failure, but not once the race has started", async (_picks, page, save) => {
        savedAnswers = {"1-giro": [1, 1]};
        mocked(save).mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new CompetitionStartedError());
        open(page);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        await userEvent.click(saveButton());
        await screen.findByText("Prueba a intentarlo de nuevo.");
        expect(saveButton()).toBeEnabled();

        await userEvent.click(saveButton());
        // In the message, and in the button.
        expect(await screen.findAllByText("La competición ya ha empezado y no se pueden hacer cambios.")).toHaveLength(2);
        expect(saveButton()).toBeDisabled();
    });

    test.each([
        ["riders", <LineupPage key="lineup"/>, getRiders, (): HTMLElement => rider(13)],
        ["answers", <QuestionsPage key="questions"/>, getQuestions, (): HTMLElement => screen.getByLabelText("Option 12")]
    ])("%s stay when the connection comes back", async (_picks, page, load, pick) => {
        savedAnswers = {"1-giro": [1, 1]};
        openLongAgo(page);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        await userEvent.click(pick());
        expect(pick()).toBeChecked();
        const loads = mocked(getCompetitions).mock.calls.length;

        await loseConnection();
        await getConnectionBack();
        await waitFor(() => expect(mocked(getCompetitions).mock.calls.length).toBeGreaterThan(loads));
        await settle();

        expect(load).toHaveBeenCalledTimes(1);
        expect(pick()).toBeChecked();
    });

    test("the connection coming back doesn't switch to another competition", async () => {
        openLongAgo(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        await userEvent.click(screen.getByRole("button", {name: /Giro/}));
        await userEvent.click(await screen.findByText("Tour"));
        await screen.findByText("Tour 2026");
        await waitFor(() => expect(rider(12)).not.toBeChecked());
        await userEvent.click(rider(13));
        const loads = mocked(getCompetitions).mock.calls.length;

        await loseConnection();
        await getConnectionBack();
        await waitFor(() => expect(mocked(getCompetitions).mock.calls.length).toBeGreaterThan(loads));
        await settle();

        expect(screen.getByText("Tour 2026")).toBeInTheDocument();
        expect(rider(13)).toBeChecked();
    });
});

describe("a race without questions", () => {

    test("isn't the one the questions start with, even if it closes first", async () => {
        mocked(getCompetitions).mockResolvedValue([{...sanRemo, closesAt: 1000}, {...giro, closesAt: 2000}]);
        open(<QuestionsPage/>);
        await screen.findByText("Giro question 1");
        expect(getQuestions).toHaveBeenCalledTimes(1);
    });

    test.each([
        ["by itself", "/questions"],
        ["by its address", "/questions?competition=sanremo"]
    ])("can't be opened in the questions page %s, which says why it's empty", async (_, url) => {
        mocked(getCompetitions).mockResolvedValue([sanRemo, {...tour, state: "FINISHED"}]);
        open(<QuestionsPage/>, url);
        await screen.findByText("Ahora mismo no hay ninguna carrera abierta con preguntas.");
        await settle();
        expect(getQuestions).not.toHaveBeenCalled();
        expect(screen.queryByText(/San Remo/)).not.toBeInTheDocument();
        expect(screen.queryByRole("button", {name: /^guardar$/i})).not.toBeInTheDocument();
    });

    test("doesn't remind of them after saving the lineup", async () => {
        mocked(getCompetitions).mockResolvedValue([sanRemo]);
        savedRiders = {"1-sanremo": [1, 2, 3, 4, 5, 6, 7, 8]};
        open(<LineupPage/>);
        await saveTheLineup();
        await settle();
        expect(getQuestions).not.toHaveBeenCalled();
        expect(screen.queryByText(/Te faltan las preguntas/)).not.toBeInTheDocument();
    });

    test.each([
        ["isn't in the menu if no other open one has them", [sanRemo, {...giro, state: "FINISHED"}], ["/lineup"]],
        ["doesn't take them from the menu if another open one has them", [sanRemo, giro], ["/lineup", "/questions"]],
        ["has nothing to fill in once it has started", [{...sanRemo, state: "STARTED"}], []]
    ])("%s", async (_, competitions, hrefs) => {
        mocked(getCompetitions).mockResolvedValue(competitions);
        open(<NavigationBar/>);
        await waitFor(() => expect(getCompetitions).toHaveBeenCalled());
        await settle();
        // The menu has them twice: the others are to measure if they fit.
        const links = new Set(screen.getAllByRole("link").map(link => link.getAttribute("href")));
        expect(["/lineup", "/questions"].filter(href => links.has(href))).toEqual(hrefs);
    });
});

describe("a race without a captain", () => {

    test("doesn't ask for one, and saves the lineup without it", async () => {
        mocked(getCompetitions).mockResolvedValue([{...giro, features: ["QUESTIONS"]}]);
        savedCaptain = {"1-giro": null};
        open(<LineupPage/>);
        await saveTheLineup();
        const panel = createWrapper().findSplitPanel()?.getElement() as HTMLElement;
        expect(createWrapper(panel).findSelect()).toBeNull();
        expect(screen.queryByText(/capitán/i)).not.toBeInTheDocument();
        const [, , riders, sentCaptain] = mocked(saveLineups).mock.calls[0];
        expect(riders).toHaveLength(12);
        expect(sentCaptain).toBeUndefined();
        // The questions are another matter.
        await waitFor(() => expect(reminder()).toBeInTheDocument());
    });
});

describe("without a connection", () => {

    test.each([
        ["a lineup", <LineupPage key="lineup"/>, saveLineups],
        ["the answers", <QuestionsPage key="questions"/>, saveAnswers]
    ])("saving %s fails at once, and isn't sent later by itself", async (_picks, page, save) => {
        savedAnswers = {"1-giro": [1, 1]};
        open(page);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        mocked(save).mockRejectedValue(new Error("Network Error"));
        await loseConnection();

        await userEvent.click(saveButton());
        await screen.findByText("Prueba a intentarlo de nuevo.");
        expect(save).toHaveBeenCalledTimes(1);
        expect(saveButton()).toBeEnabled();

        mocked(save).mockResolvedValue(undefined);
        await getConnectionBack();
        await settle();
        expect(save).toHaveBeenCalledTimes(1);
        await userEvent.click(saveButton());
        await screen.findByText(/guardadas? correctamente/);
    });

    test("the page says that it couldn't load, instead of waiting", async () => {
        mocked(getCompetitions).mockRejectedValue(new Error("Network Error"));
        vi.spyOn(console, "log").mockImplementation(() => undefined);
        onlineManager.setOnline(false);
        open(<LineupPage/>);
        await screen.findByText("Prueba a recargar la página.");
    });
});

describe("the team panel", () => {

    const team = () => createWrapper().findTokenGroup()?.findTokens()
        .map(token => token.getElement().textContent);

    test("lists the riders picked, most expensive first, even when the table doesn't show them", async () => {
        savedRiders = {"1-giro": [1, 2, 3]};
        const riders = await getRiders(giro, here, "token");
        const names = ["Simon YATES", "Felix GROß", "Tadej POGAČAR", "Mathieu VAN DER POEL"];
        const values = [10.5, 8, 12, 5];
        mocked(getRiders).mockResolvedValue(riders.map((item, index) => ({
            ...item, name: names[index] || item.name, value: values[index] || 5
        })));
        open(<LineupPage/>);
        await screen.findByText("(3/12)");
        expect(team()).toEqual(["T. POGAČAR 12", "S. YATES 10.5", "Felix GROß 8"]);

        await userEvent.type(screen.getByRole("searchbox"), "Mathieu");
        await waitFor(() => expect(screen.getAllByRole("checkbox")).toHaveLength(2));
        await userEvent.click(rider(1));
        expect(team()).toEqual(["T. POGAČAR 12", "S. YATES 10.5", "Felix GROß 8", "M. VAN DER POEL 5"]);
        expect(screen.getByText("Tu equipo (4/12) · 35.5/150 mls.")).toBeInTheDocument();
    });

    test("a race of one day takes 8 riders and 100 millions", async () => {
        mocked(getCompetitions).mockResolvedValue([sanRemo]);
        savedRiders = {"1-sanremo": [1, 2, 3, 4, 5, 6, 7]};
        open(<LineupPage/>);
        await screen.findByText("(7/8)");
        expect(saveButton()).toBeDisabled();

        await userEvent.click(rider(8));
        expect(screen.getByText("Tu equipo (8/8) · 80/100 mls.")).toBeInTheDocument();
        expect(saveButton()).toBeEnabled();
        await userEvent.click(rider(9));
        expect(saveButton()).toBeDisabled();
        await userEvent.click(rider(9));
        await saveTheLineup();
        expect(mocked(saveLineups).mock.calls[0][2]).toHaveLength(8);
    });

    test.each([
        ["all of it can be spent", 12.5, true, "100/100 mls. (te quedan 0 mls.)", ""],
        ["but no more", 12.6, false, "100.8/100 mls.", "Te pasas 0.8 mls."]
    ])("with a budget of 100 millions, %s", async (_, value, canBeSaved, budget, reason) => {
        mocked(getCompetitions).mockResolvedValue([sanRemo]);
        savedRiders = {"1-sanremo": [1, 2, 3, 4, 5, 6, 7, 8]};
        const riders = await getRiders(sanRemo, here, "token");
        mocked(getRiders).mockResolvedValue(riders.map(item => ({...item, value})));
        open(<LineupPage/>);
        await screen.findByText("(8/8)");
        expect(screen.getByText(budget)).toBeInTheDocument();
        if (canBeSaved) {
            expect(saveButton()).toBeEnabled();
        } else {
            expect(saveButton()).toBeDisabled();
        }
        expect(saveButton()).toHaveAccessibleDescription(reason);
    });

    test("removing a rider unticks it, and the lineup can't be saved until it's full again", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        await userEvent.click(screen.getByRole("button", {name: "Quitar a Rider 5"}));

        expect(rider(5)).not.toBeChecked();
        expect(screen.getByText("(11/12)")).toBeInTheDocument();
        expect(saveButton()).toBeDisabled();
    });

    test("a saved lineup can be changed and saved again", async () => {
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(saveButton()).toBeDisabled());

        await userEvent.click(screen.getByRole("button", {name: "Quitar a Rider 5"}));
        await userEvent.click(rider(13));
        await userEvent.click(saveButton());

        await waitFor(() => expect(saveLineups).toHaveBeenCalledTimes(2));
        const saved = mocked(saveLineups).mock.calls[1][2] as {riderId: number}[];
        expect(saved.map(({riderId}) => riderId)).toEqual([1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13]);
    });

    test("coming back to a competition brings the lineup just saved, not the one it had when the page opened", async () => {
        const switchTo = async (from: RegExp, to: string) => {
            await userEvent.click(screen.getByRole("button", {name: from}));
            await userEvent.click(await screen.findByText(to));
        };
        mocked(saveLineups).mockImplementation(async (competition: Competition, league: League, riders: {riderId: number}[]) => {
            savedRiders[`${league.leagueId}-${competition.code}`] = riders.map(({riderId}) => riderId);
        });
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        await userEvent.click(rider(12));
        await userEvent.click(rider(13));
        await saveTheLineup();

        await switchTo(/Giro/, "Tour");
        await waitFor(() => expect(rider(13)).not.toBeChecked());
        await switchTo(/Tour/, "Giro");

        await waitFor(() => expect(rider(13)).toBeChecked());
        expect(rider(12)).not.toBeChecked();
    });

    test("removing a rider cancels the reminder, like any other change", async () => {
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(reminder()).toBeInTheDocument());
        await userEvent.click(screen.getByRole("button", {name: "Quitar a Rider 5"}));
        expect(reminder()).not.toBeInTheDocument();
    });

    test("never shows or saves riders of a competition that isn't on screen", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        mocked(getRiders).mockRejectedValue(new Error("offline"));
        await userEvent.click(screen.getByRole("button", {name: /Giro/}));
        await userEvent.click(await screen.findByText("Tour"));
        await screen.findByText("offline");

        expect(screen.getByText("(0/12)")).toBeInTheDocument();
        expect(team()).toBeUndefined();
        expect(screen.queryByText("Rider 1")).not.toBeInTheDocument();
        expect(saveButton()).toBeDisabled();
    });
});

describe("the captain", () => {

    const missing = "Elige capitán antes de guardar: sus puntos se multiplican, y más cuanto más barato es.";
    const sentCaptain = () => mocked(saveLineups).mock.calls.slice(-1)[0][3].riderId;

    test("is needed to save, and the page says so until one is chosen", async () => {
        savedCaptain = {"1-giro": null};
        open(<LineupPage/>);
        await screen.findByText("(12/12)");
        expect(captain()).toBe("Elige uno");
        expect(createWrapper().findSplitPanel()?.getElement()).toHaveTextContent(missing);
        // Not `disabled`, so that the reason can be read with the keyboard too.
        expect(saveButton()).toHaveAttribute("aria-disabled", "true");
        expect(saveButton()).toHaveAccessibleDescription("Te falta elegir capitán");
        await userEvent.click(saveButton());
        await settle();
        expect(saveLineups).not.toHaveBeenCalled();

        chooseCaptain(7);

        expect(screen.queryByText(missing)).not.toBeInTheDocument();
        expect(saveButton()).not.toHaveAttribute("aria-disabled");
        expect(captain()).toContain("Rider 7");
        await saveTheLineup();
        expect(sentCaptain()).toBe(7);
    });

    test("isn't asked for while riders are still missing", async () => {
        savedRiders = {"1-giro": [1, 2, 3]};
        savedCaptain = {"1-giro": null};
        open(<LineupPage/>);
        await screen.findByText("(3/12)");
        expect(screen.queryByText(missing)).not.toBeInTheDocument();
        expect(saveButton()).toBeDisabled();
    });

    test("is chosen among the riders of the team, each with their multiplier", async () => {
        savedRiders = {"1-giro": [1, 2, 3, 4, 5, 6]};
        const values = [9.9, 10, 20, 30, 40, 60];
        const riders = await getRiders(giro, here, "token");
        mocked(getRiders).mockResolvedValue(riders.map((item, index) => ({...item, value: values[index] || 5})));
        open(<LineupPage/>);
        await screen.findByText("(6/12)");

        act(() => captainSelect().openDropdown());

        const options = captainSelect().findDropdown({expandToViewport: true}).findOptions();
        expect(options.map(option => option.getElement().textContent)).toEqual([
            "Rider 6x1.15", "Rider 5x1.15", "Rider 4x1.3", "Rider 3x1.5", "Rider 2x2", "Rider 1x3"
        ]);
    });

    test("saved before is shown, and can be changed and saved again", async () => {
        savedCaptain = {"1-giro": 4};
        open(<LineupPage/>);
        await saveTheLineup();
        expect(captain()).toContain("Rider 4");
        expect(sentCaptain()).toBe(4);
        await waitFor(() => expect(saveButton()).toBeDisabled());

        chooseCaptain(5);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        await userEvent.click(saveButton());

        await waitFor(() => expect(saveLineups).toHaveBeenCalledTimes(2));
        expect(sentCaptain()).toBe(5);
    });

    test.each([
        ["in the table", (id: number) => userEvent.click(rider(id))],
        ["in the panel", (id: number) => userEvent.click(screen.getByRole("button", {name: `Quitar a Rider ${id}`}))]
    ])("who leaves the team %s is no longer captain, even if they come back", async (_where, remove) => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        await remove(5);
        expect(captain()).toContain("Rider 1");
        await remove(1);
        expect(captain()).toBe("Elige uno");
        await userEvent.click(rider(1));
        await userEvent.click(rider(5));

        expect(screen.getByText("(12/12)")).toBeInTheDocument();
        expect(captain()).toBe("Elige uno");
        await userEvent.click(saveButton());
        await settle();
        expect(saveLineups).not.toHaveBeenCalled();
    });
});

test("the questions page opens on the competition in the address", async () => {
    open(<QuestionsPage/>, "/questions?competition=tour");
    await screen.findByText("Tour question 1");
});

describe("copying from another league", () => {

    test("a lineup replaces the one on screen and is only saved by the user", async () => {
        savedRiders = {"1-giro": twelve, "2-giro": twelve.map(id => id + 8)};
        savedCaptain = {"2-giro": 15};
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        await copyFromLagunak();
        await screen.findByText("Copiado de Lagunak");
        expect(captain()).toContain("Rider 15");
        expect(saveLineups).not.toHaveBeenCalled();

        await userEvent.click(saveButton());
        await waitFor(() => expect(saveLineups).toHaveBeenCalled());
        const [competition, league, riders, sentCaptain] = mocked(saveLineups).mock.calls[0];
        expect([competition.code, league.leagueId]).toEqual(["giro", 1]);
        expect(riders.map((picked: {riderId: number}) => picked.riderId)).toEqual(twelve.map(id => id + 8));
        expect(sentCaptain.riderId).toBe(15);
    });

    test("a lineup without a captain leaves the captain to choose, even if the old one is in it", async () => {
        savedRiders = {"1-giro": twelve, "2-giro": twelve};
        savedCaptain = {"2-giro": null};
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        await copyFromLagunak();
        await screen.findByText("Copiado de Lagunak");

        expect(captain()).toBe("Elige uno");
    });

    test("answers fill in the form", async () => {
        savedAnswers = {"1-giro": [1, undefined], "2-giro": [2, 1]};
        open(<QuestionsPage/>);
        await screen.findByText("Giro question 1");

        await copyFromLagunak();
        await screen.findByText("Copiado de Lagunak");
        await userEvent.click(saveButton());

        await waitFor(() => expect(saveAnswers).toHaveBeenCalled());
        const [competition, league, answers] = mocked(saveAnswers).mock.calls[0];
        expect([competition.code, league.leagueId]).toEqual(["giro", 1]);
        expect(answers).toEqual([{questionId: 1, answerId: 12}, {questionId: 2, answerId: 21}]);
    });

    test("nothing changes if there is nothing to copy", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        await copyFromLagunak();

        await screen.findByText("No tienes nada guardado en Lagunak para esta competición");
        expect(rider(12)).toBeChecked();
        expect(rider(13)).not.toBeChecked();
    });

    test("a copy that arrives after switching competition is dropped", async () => {
        savedRiders = {"1-giro": twelve, "2-giro": twelve.map(id => id + 8)};
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        let arrive: (riders: unknown[]) => void = () => undefined;
        const answer = await getRiders(giro, other, "token");
        mocked(getRiders).mockImplementationOnce(() => new Promise(resolve => { arrive = resolve; }));
        await copyFromLagunak();
        await userEvent.click(screen.getByRole("button", {name: /Giro/}));
        await userEvent.click(await screen.findByText("Tour"));
        await waitFor(() => expect(mocked(getRiders).mock.calls.some(([competition]) => competition.code === "tour")).toBe(true));
        await act(async () => arrive(answer));
        await settle();

        expect(screen.queryByText("Copiado de Lagunak")).not.toBeInTheDocument();
        expect(rider(12)).not.toBeChecked();
    });

    test("isn't offered to someone in a single league", async () => {
        signIn([here]);
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        expect(screen.queryByText("Copiar de otra liga")).not.toBeInTheDocument();
    });
});
