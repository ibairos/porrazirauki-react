/**
 * Saving the picks: why it isn't possible yet, and what happens to somebody who
 * goes somewhere else without having done it.
 */
import React from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import LineupPage from "pages/lineup/LineupPage";
import QuestionsPage from "pages/questions/QuestionsPage";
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

const race = {year: 2027, state: "NOT_STARTED", kind: "ONE_DAY", teamSize: 3, budget: 40, features: ["QUESTIONS", "CAPTAIN"], hasQuestions: true};
const giro = {...race, code: "giro", name: "Giro"} as Competition;
const tour = {...race, code: "tour", name: "Tour"} as Competition;

/** The saved ones. The captain is the first of them. */
let savedRiders: number[];
let savedAnswers: number[];

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", leagues: []}, isSignedIn: true, isAdmin: false, league: {leagueId: 1, name: "Zirauki"}
    }));
    savedRiders = [1, 2, 3];
    savedAnswers = [11, 21];
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCompetitions).mockResolvedValue([giro, tour]);
    mocked(getRiders).mockImplementation(async () => [1, 2, 3, 4, 5].map(riderId => ({
        riderId, name: `Rider ${riderId}`, team: "Team", value: riderId === 5 ? 24.2 : 10,
        selected: savedRiders.includes(riderId), captain: savedRiders[0] === riderId
    })));
    mocked(getQuestions).mockImplementation(async (competition: Competition) => [1, 2].map(questionId => ({
        questionId: competition.code === "giro" ? questionId : questionId + 2, text: `${competition.name} question ${questionId}`,
        answers: [1, 2].map(option => ({
            answerId: questionId * 10 + option, text: `Option ${questionId}${option}`, selected: savedAnswers.includes(questionId * 10 + option)
        }))
    })));
    mocked(saveLineups).mockResolvedValue(undefined);
    mocked(saveAnswers).mockResolvedValue(undefined);
    // jsdom doesn't navigate, and its location can't be spied on.
    vi.stubGlobal("location", {...window.location, assign: vi.fn()});
});

afterEach(() => vi.unstubAllGlobals());

const open = (page: React.ReactElement) => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}>
            <MemoryRouter>{page}</MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

const save = () => screen.getByRole("button", {name: "Guardar"});
const rider = (id: number) => screen.getAllByRole("checkbox")[id];  // 0 is "select all"
const header = () => createWrapper().findTable()?.findHeaderSlot()?.getElement() as HTMLElement;
const warning = () => screen.queryByText("No has guardado los cambios. Si continúas, los perderás.");
const link = (href: string) => screen.getAllByRole("link").find(link => link.getAttribute("href") === href)!;
const follow = (href: string) => userEvent.click(link(href));
const switchTo = async (name: string) => {
    act(() => createWrapper().findSelect()?.openDropdown());
    act(() => createWrapper().findSelect()?.selectOptionByValue(name.toLowerCase()));
};
/** Whether the browser would ask before a reload, or before closing the tab. */
const browserAsks = () => !fireEvent(window, new Event("beforeunload", {cancelable: true}));

const openLineup = async () => {
    open(<LineupPage/>);
    await waitFor(() => expect(rider(1)).toBeInTheDocument());
};
const openQuestions = async () => {
    open(<QuestionsPage/>);
    await screen.findByText("Giro question 1");
};

describe("the button says why a lineup can't be saved", () => {

    test.each([
        ["riders missing", [], "Te faltan 3 corredores"],
        ["one missing", [1, 2], "Te falta 1 corredor"],
        ["one too many", [1, 2, 3, 4], "Te sobra 1 corredor"],
        ["too expensive", [1, 2, 5], "Te pasas 4.2 mls."],
        ["everything at the same time", [1, 2, 3, 4, 5], "Te sobran 2 corredores · Te pasas 24.2 mls."]
    ])("%s", async (_, riders, reason) => {
        savedRiders = riders;
        await openLineup();
        expect(save()).toBeDisabled();
        expect(save()).toHaveAccessibleDescription(reason);
        // And without having to touch the button.
        expect(within(header()).getAllByText(reason).length).toBeGreaterThan(1);
    });

    test("until nothing is missing, and after saving that there's nothing to save", async () => {
        savedRiders = [1, 2];
        await openLineup();
        await userEvent.click(rider(3));
        expect(save()).toBeEnabled();
        expect(save()).not.toHaveAccessibleDescription();
        expect(header()).not.toHaveTextContent(/falta|sobra|pasas/);

        await userEvent.click(save());
        await waitFor(() => expect(save()).toBeDisabled());
        expect(save()).toHaveAccessibleDescription("Ya está guardado");
    });

    test("but not before the riders load, when nobody knows", async () => {
        mocked(getRiders).mockReturnValue(new Promise(() => undefined));
        open(<LineupPage/>);
        await screen.findByText("Cargando los corredores");
        expect(within(header()).queryByText("Te faltan 3 corredores", {ignore: "[id]"})).not.toBeInTheDocument();
        expect(save()).toBeDisabled();
    });
});

test("the button says how many questions are left", async () => {
    savedAnswers = [];
    await openQuestions();
    expect(save()).toBeDisabled();
    expect(save()).toHaveAccessibleDescription("Te faltan 2 preguntas");
    expect(screen.getAllByText("Te faltan 2 preguntas")).toHaveLength(2);

    await userEvent.click(screen.getByLabelText("Option 11"));
    expect(save()).toHaveAccessibleDescription("Te falta 1 pregunta");
    await userEvent.click(screen.getByLabelText("Option 21"));
    expect(save()).toBeEnabled();
    expect(screen.queryByText(/Te falta/)).not.toBeInTheDocument();
});

describe.each([
    ["riders", openLineup, () => userEvent.click(rider(3)), () => expect(rider(3)).not.toBeChecked()],
    ["the captain", openLineup, async () => {
        const select = () => createWrapper(createWrapper().findSplitPanel()!.getElement()).findSelect()!;
        act(() => select().openDropdown());
        act(() => select().selectOptionByValue("2", {expandToViewport: true}));
    }, () => expect(createWrapper().findSplitPanel()!.getElement()).toHaveTextContent("CapitánRider 2")],
    ["answers", openQuestions, () => userEvent.click(screen.getByLabelText("Option 12")), () => expect(screen.getByLabelText("Option 12")).toBeChecked()]
])("leaving with %s not saved", (_, openPage, change, expectChanged) => {

    test("is asked first, and nothing is lost by staying", async () => {
        await openPage();
        await change();
        expect(browserAsks()).toBe(true);
        await follow("/standings");
        expect(warning()).toBeInTheDocument();
        expect(window.location.assign).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole("button", {name: "Volver"}));
        expect(warning()).not.toBeInTheDocument();
        expect(window.location.assign).not.toHaveBeenCalled();
        expectChanged();
    });

    test("is possible, and it isn't asked twice", async () => {
        await openPage();
        await change();
        await follow("/standings");
        await userEvent.click(screen.getByRole("button", {name: "Continuar sin guardar"}));
        expect(window.location.assign).toHaveBeenCalledTimes(1);
        expect(mocked(window.location.assign).mock.calls[0][0]).toMatch(/\/standings$/);
        expect(browserAsks()).toBe(false);
    });
});

test("another rider in the place of one is a change too", async () => {
    await openLineup();
    await userEvent.click(rider(3));
    await userEvent.click(rider(4));
    expect(browserAsks()).toBe(true);
});

describe("nothing is asked", () => {

    // jsdom can't follow a link, and would complain.
    const stopFollowing = (event: Event) => event.preventDefault();
    beforeEach(() => window.addEventListener("click", stopFollowing));
    afterEach(() => window.removeEventListener("click", stopFollowing));

    const expectNothing = async () => {
        expect(browserAsks()).toBe(false);
        await follow("/standings");
        expect(warning()).not.toBeInTheDocument();
    };

    test.each([["lineup", openLineup], ["questions", openQuestions]])("before changing anything in the %s", async (_, openPage) => {
        await openPage();
        await expectNothing();
    });

    test("after undoing a change", async () => {
        await openLineup();
        await userEvent.click(rider(3));
        expect(browserAsks()).toBe(true);
        await userEvent.click(rider(3));
        await expectNothing();
    });

    test("after going back to the saved answer", async () => {
        await openQuestions();
        await userEvent.click(screen.getByLabelText("Option 12"));
        expect(browserAsks()).toBe(true);
        await userEvent.click(screen.getByLabelText("Option 11"));
        await expectNothing();
    });

    test("after saving a lineup, until it changes again", async () => {
        await openLineup();
        await userEvent.click(rider(3));
        await userEvent.click(rider(4));
        await userEvent.click(save());
        await screen.findByText("Alineación guardada correctamente");
        await expectNothing();

        await userEvent.click(rider(4));
        expect(browserAsks()).toBe(true);
    });

    test("after saving the answers, until they change again", async () => {
        await openQuestions();
        await userEvent.click(screen.getByLabelText("Option 12"));
        await userEvent.click(save());
        await screen.findByText("Preguntas guardadas correctamente");
        await expectNothing();

        await userEvent.click(screen.getByLabelText("Option 11"));
        expect(browserAsks()).toBe(true);
    });

    test("for what opens in another tab, which loses nothing", async () => {
        await openLineup();
        await userEvent.click(rider(3));
        fireEvent.click(link("/standings"), {metaKey: true});
        fireEvent.click(link("/standings"), {ctrlKey: true});
        expect(warning()).not.toBeInTheDocument();
        link("/standings").setAttribute("target", "_blank");
        fireEvent.click(link("/standings"));
        expect(warning()).not.toBeInTheDocument();
    });

    test("once the race has started, when nothing can be saved", async () => {
        const client = createQueryClient();
        render(
            <AuthProvider>
                <QueryClientProvider client={client}>
                    <MemoryRouter><LineupPage/></MemoryRouter>
                </QueryClientProvider>
            </AuthProvider>
        );
        await waitFor(() => expect(rider(1)).toBeInTheDocument());
        await userEvent.click(rider(3));
        expect(browserAsks()).toBe(true);
        mocked(getCompetitions).mockResolvedValue([{...giro, state: "STARTED"}, tour]);
        await act(() => client.invalidateQueries({queryKey: ["getCompetitions"]}));
        await screen.findByText("Giro ya ha empezado");
        await expectNothing();
    });
});

describe("changing to another race", () => {

    test("with riders not saved is asked first, and the selector stays where it was", async () => {
        await openLineup();
        await userEvent.click(rider(3));
        await switchTo("Tour");
        expect(warning()).toBeInTheDocument();
        expect(screen.getByText("Giro 2027")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", {name: "Volver"}));
        expect(createWrapper().findSelect()?.findTrigger().getElement()).toHaveTextContent("Giro");
        expect(rider(3)).not.toBeChecked();
        expect(getRiders).toHaveBeenCalledTimes(1);

        await switchTo("Tour");
        await userEvent.click(screen.getByRole("button", {name: "Continuar sin guardar"}));
        await screen.findByText("Tour 2027");
        expect(createWrapper().findSelect()?.findTrigger().getElement()).toHaveTextContent("Tour");
        await waitFor(() => expect(rider(3)).toBeChecked());
        expect(browserAsks()).toBe(false);
    });

    test("leaves behind what wasn't saved, even before the new riders load", async () => {
        await openLineup();
        await userEvent.click(rider(3));
        mocked(getRiders).mockReturnValue(new Promise(() => undefined));
        await switchTo("Tour");
        await userEvent.click(screen.getByRole("button", {name: "Continuar sin guardar"}));
        await screen.findByText("Tour 2027");
        expect(browserAsks()).toBe(false);
    });

    test("without any is done at once", async () => {
        await openLineup();
        await switchTo("Tour");
        await screen.findByText("Tour 2027");
        expect(warning()).not.toBeInTheDocument();
    });

    test("keeps the answers not saved of the first one, and leaving is still asked", async () => {
        await openQuestions();
        await userEvent.click(screen.getByLabelText("Option 12"));
        await switchTo("Tour");
        await screen.findByText("Tour question 1");
        expect(warning()).not.toBeInTheDocument();
        expect(browserAsks()).toBe(true);
        await switchTo("Giro");
        await screen.findByText("Giro question 1");
        expect(screen.getByLabelText("Option 12")).toBeChecked();
    });

    test.each([
        ["are loading", () => new Promise(() => undefined)],
        ["can't be loaded", () => Promise.reject(new Error("offline"))]
    ])("leaving is asked too while its questions %s", async (_, load) => {
        await openQuestions();
        await userEvent.click(screen.getByLabelText("Option 12"));
        mocked(getQuestions).mockImplementation(load);
        await switchTo("Tour");
        await waitFor(() => expect(getQuestions).toHaveBeenCalledTimes(2));
        expect(screen.queryByText(/ question 1$/)).not.toBeInTheDocument();
        await follow("/standings?competition=tour");
        expect(warning()).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", {name: "Continuar sin guardar"}));
        expect(window.location.assign).toHaveBeenCalledTimes(1);
    });

    test("while a lineup is being saved doesn't mix it with the other one", async () => {
        let finish: () => void = () => undefined;
        mocked(saveLineups).mockReturnValue(new Promise<void>(resolve => { finish = resolve; }));
        await openLineup();
        await userEvent.click(save());
        await switchTo("Tour");
        await screen.findByText("Tour 2027");
        await waitFor(() => expect(rider(1)).toBeInTheDocument());
        await act(async () => finish());
        await screen.findByText("Alineación guardada correctamente");
        expect(save()).toBeEnabled();
        expect(browserAsks()).toBe(false);
        await userEvent.click(rider(3));
        expect(browserAsks()).toBe(true);
    });
});
