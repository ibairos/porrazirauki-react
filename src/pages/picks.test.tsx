/**
 * Filling in the picks for a competition: the reminder that takes players from
 * the lineup to the questions, and copying picks from another league.
 */
import React from "react";
import createWrapper from "@awsui/components-react/test-utils/dom";
import {act, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClient, QueryClientProvider} from "react-query";
import {MemoryRouter} from "react-router-dom";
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

jest.mock("api/getCompetitions");
jest.mock("api/getNotifications");
jest.mock("api/getQuestions");
jest.mock("api/getRiders");
jest.mock("api/saveAnswers");
jest.mock("api/saveLineups");

const mocked = (fn: unknown) => fn as jest.Mock;

const giro = {code: "giro", name: "Giro", year: 2026, state: "NOT_STARTED"} as Competition;
const tour = {code: "tour", name: "Tour", year: 2026, state: "NOT_STARTED"} as Competition;
const here = {leagueId: 1, name: "Zirauki"} as League;
const other = {leagueId: 2, name: "Lagunak"} as League;

// What the user has saved, by league and competition: rider ids, and an option
// for each of the two questions (undefined if not answered).
let savedRiders: Record<string, number[]>;
let savedAnswers: Record<string, (number | undefined)[]>;

const twelve = Array.from({length: 12}, (_, index) => index + 1);

const signIn = (leagues: League[]) => window.localStorage.setItem("auth", JSON.stringify({
    user: {token: "token", uid: "me", leagues}, isSignedIn: true, isAdmin: false, league: here
}));

const open = (page: React.ReactElement, url = "/", staleTime = 2 * 60 * 1000) => render(
    <AuthProvider>
        <QueryClientProvider client={new QueryClient({defaultOptions: {queries: {retry: false, staleTime}}})}>
            <MemoryRouter initialEntries={[url]}>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

const saveButton = () => screen.getByRole("button", {name: /^guardar$/i});
const rider = (id: number) => screen.getAllByRole("checkbox")[id];  // 0 is "select all"
const reminder = () => screen.queryByText("Te faltan las preguntas de Giro");
const copyFromLagunak = async () => {
    userEvent.click(await screen.findByRole("button", {name: "Copiar de otra liga"}));
    userEvent.click(await screen.findByText("Lagunak"));
};
const settle = () => act(async () => { await new Promise(resolve => setImmediate(resolve)); });

const location = window.location;

beforeEach(() => {
    signIn([here, other]);
    savedRiders = {"1-giro": twelve};
    savedAnswers = {};
    mocked(getCompetitions).mockResolvedValue([giro, tour]);
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getRiders).mockImplementation(async (competition: Competition, league: League) =>
        Array.from({length: 20}, (_, index) => ({
            riderId: index + 1, name: `Rider ${index + 1}`, team: "Team", value: 10,
            selected: (savedRiders[`${league.leagueId}-${competition.code}`] || []).includes(index + 1)
        }))
    );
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore jsdom doesn't navigate, and its location can't be spied on.
    delete window.location;
    window.location = {...location, assign: jest.fn()};
});

afterEach(() => {
    jest.useRealTimers();
    window.location = location;
});

const saveTheLineup = async () => {
    await waitFor(() => expect(saveButton()).toBeEnabled());
    userEvent.click(saveButton());
    await screen.findByText("Alineación guardada correctamente");
};

describe("the reminder after saving a lineup", () => {

    test("counts down and goes to the questions of that competition", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        jest.useFakeTimers();
        userEvent.click(saveButton());
        await waitFor(() => expect(reminder()).toBeInTheDocument());

        for (let second = 1; second < 9; second++) {
            act(() => { jest.advanceTimersByTime(1000); });
        }
        expect(reminder()).toBeInTheDocument();
        expect(window.location.assign).not.toHaveBeenCalled();

        act(() => { jest.advanceTimersByTime(1000); });
        act(() => { jest.advanceTimersByTime(1000); });
        expect(window.location.assign).toHaveBeenCalledTimes(1);
        expect(window.location.assign).toHaveBeenCalledWith("/questions?competition=giro");
    });

    test.each([
        ["the user prefers to stay", () => userEvent.click(screen.getByRole("button", {name: "Quedarme aquí"}))],
        ["the lineup is changed", () => userEvent.click(rider(1))]
    ])("is cancelled if %s", async (_reason, cancel) => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        jest.useFakeTimers();
        userEvent.click(saveButton());
        await waitFor(() => expect(reminder()).toBeInTheDocument());

        cancel();

        expect(reminder()).not.toBeInTheDocument();
        for (let second = 0; second < 15; second++) {
            act(() => { jest.advanceTimersByTime(1000); });
        }
        expect(window.location.assign).not.toHaveBeenCalled();
    });

    test("shows if only some questions are answered", async () => {
        savedAnswers = {"1-giro": [1, undefined]};
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(reminder()).toBeInTheDocument());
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
        userEvent.click(saveButton());

        await screen.findByText("La competición ya ha empezado y no se pueden hacer cambios.");
        await settle();
        expect(reminder()).not.toBeInTheDocument();
        expect(getQuestions).not.toHaveBeenCalled();
    });
});

describe("picks that aren't saved yet are never lost", () => {

    const startSaving = (save: unknown) => {
        let finish: () => void = () => undefined;
        mocked(save).mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
        userEvent.click(saveButton());
        return async () => {
            await waitFor(() => expect(save).toHaveBeenCalled());
            await act(async () => finish());
            await settle();
        };
    };

    test("riders changed while saving can be saved, and the reminder stays away", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        const finishSaving = startSaving(saveLineups);
        userEvent.click(rider(12));
        userEvent.click(rider(13));
        await finishSaving();

        await screen.findByText("Alineación guardada correctamente");
        expect(reminder()).not.toBeInTheDocument();
        expect(saveButton()).toBeEnabled();
    });

    test("answers changed while saving can be saved", async () => {
        savedAnswers = {"1-giro": [1, 1]};
        open(<QuestionsPage/>);
        await screen.findByText("Giro question 1");
        const finishSaving = startSaving(saveAnswers);
        userEvent.click(screen.getByLabelText("Option 12"));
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
        userEvent.click(saveButton());
        await screen.findByText("Prueba a intentarlo de nuevo.");
        expect(saveButton()).toBeEnabled();

        userEvent.click(saveButton());
        await screen.findByText("La competición ya ha empezado y no se pueden hacer cambios.");
        expect(saveButton()).toBeDisabled();
    });

    test.each([
        ["riders", <LineupPage key="lineup"/>, getRiders, () => rider(13)],
        ["answers", <QuestionsPage key="questions"/>, getQuestions, () => screen.getByLabelText("Option 12")]
    ])("%s stay when the connection comes back", async (_picks, page, load, pick) => {
        savedAnswers = {"1-giro": [1, 1]};
        open(page, "/", 0);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        userEvent.click(pick());
        expect(pick()).toBeChecked();

        await act(async () => { window.dispatchEvent(new Event("online")); });
        await settle();

        expect(load).toHaveBeenCalledTimes(1);
        expect(pick()).toBeChecked();
    });

    test("the connection coming back doesn't switch to another competition", async () => {
        open(<LineupPage/>, "/", 0);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        userEvent.click(screen.getByRole("button", {name: /Giro/}));
        userEvent.click(await screen.findByText("Tour"));
        await screen.findByText("Tour 2026");
        await waitFor(() => expect(rider(12)).not.toBeChecked());
        userEvent.click(rider(13));
        const loads = mocked(getCompetitions).mock.calls.length;

        await act(async () => { window.dispatchEvent(new Event("online")); });
        await settle();

        expect(mocked(getCompetitions).mock.calls.length).toBeGreaterThan(loads);
        expect(screen.getByText("Tour 2026")).toBeInTheDocument();
        expect(rider(13)).toBeChecked();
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
        await waitFor(() => expect(screen.getByText("(3/12)")).toBeInTheDocument());
        expect(team()).toEqual(["T. POGAČAR12", "S. YATES10.5", "Felix GROß8"]);

        userEvent.type(screen.getByRole("searchbox"), "Mathieu");
        await waitFor(() => expect(screen.getAllByRole("checkbox")).toHaveLength(2));
        userEvent.click(rider(1));
        expect(team()).toEqual(["T. POGAČAR12", "S. YATES10.5", "Felix GROß8", "M. VAN DER POEL5"]);
        expect(screen.getByText("Tu equipo (4/12) · 35.5/150 mls.")).toBeInTheDocument();
    });

    test("removing a rider unticks it, and the lineup can't be saved until it's full again", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        userEvent.click(screen.getByRole("button", {name: "Quitar a Rider 5"}));

        expect(rider(5)).not.toBeChecked();
        expect(screen.getByText("(11/12)")).toBeInTheDocument();
        expect(saveButton()).toBeDisabled();
    });

    test("a saved lineup can be changed and saved again", async () => {
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(saveButton()).toBeDisabled());

        userEvent.click(screen.getByRole("button", {name: "Quitar a Rider 5"}));
        userEvent.click(rider(13));
        userEvent.click(saveButton());

        await waitFor(() => expect(saveLineups).toHaveBeenCalledTimes(2));
        const saved = mocked(saveLineups).mock.calls[1][2] as {riderId: number}[];
        expect(saved.map(({riderId}) => riderId)).toEqual([1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13]);
    });

    test("removing a rider cancels the reminder, like any other change", async () => {
        open(<LineupPage/>);
        await saveTheLineup();
        await waitFor(() => expect(reminder()).toBeInTheDocument());
        userEvent.click(screen.getByRole("button", {name: "Quitar a Rider 5"}));
        expect(reminder()).not.toBeInTheDocument();
    });

    test("never shows or saves riders of a competition that isn't on screen", async () => {
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());
        mocked(getRiders).mockRejectedValue(new Error("offline"));
        userEvent.click(screen.getByRole("button", {name: /Giro/}));
        userEvent.click(await screen.findByText("Tour"));
        await screen.findByText("offline");

        expect(screen.getByText("(0/12)")).toBeInTheDocument();
        expect(team()).toBeUndefined();
        expect(screen.queryByText("Rider 1")).not.toBeInTheDocument();
        expect(saveButton()).toBeDisabled();
    });
});

test("the questions page opens on the competition in the address", async () => {
    open(<QuestionsPage/>, "/questions?competition=tour");
    await screen.findByText("Tour question 1");
});

describe("copying from another league", () => {

    test("a lineup replaces the one on screen and is only saved by the user", async () => {
        savedRiders = {"1-giro": twelve, "2-giro": twelve.map(id => id + 8)};
        open(<LineupPage/>);
        await waitFor(() => expect(saveButton()).toBeEnabled());

        await copyFromLagunak();
        await screen.findByText("Copiado de Lagunak");
        expect(saveLineups).not.toHaveBeenCalled();

        userEvent.click(saveButton());
        await waitFor(() => expect(saveLineups).toHaveBeenCalled());
        const [competition, league, riders] = mocked(saveLineups).mock.calls[0];
        expect([competition.code, league.leagueId]).toEqual(["giro", 1]);
        expect(riders.map((picked: {riderId: number}) => picked.riderId)).toEqual(twelve.map(id => id + 8));
    });

    test("answers fill in the form", async () => {
        savedAnswers = {"1-giro": [1, undefined], "2-giro": [2, 1]};
        open(<QuestionsPage/>);
        await screen.findByText("Giro question 1");

        await copyFromLagunak();
        await screen.findByText("Copiado de Lagunak");
        userEvent.click(saveButton());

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
        userEvent.click(screen.getByRole("button", {name: /Giro/}));
        userEvent.click(await screen.findByText("Tour"));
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
