/**
 * With two competitions open, the selector swaps the competition under a page
 * that stays mounted. Picks made for one must not leak into the other: the API
 * rejects them, and they would score in the wrong race.
 */
import React, {useState} from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import Rider from "model/Rider";
import SelectAnswersForm from "pages/admin/pages/select_answers/components/SelectAnswersForm";
import QuestionsForm from "pages/questions/components/QuestionsForm";
import LineupsTable from "pages/lineup/components/LineupsTable";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import saveAnswers from "api/saveAnswers";
import saveLineups from "api/saveLineups";
import selectAnswers from "api/selectAnswers";
import "i18n";

vi.mock("api/getQuestions");
vi.mock("api/getRiders");
vi.mock("api/saveAnswers");
vi.mock("api/saveLineups");
vi.mock("api/selectAnswers");

const grandTour = {teamSize: 12, budget: 150, features: ["QUESTIONS", "CAPTAIN"], hasQuestions: true};
const giro = {...grandTour, code: "giro", name: "Giro"} as Competition;
const tour = {...grandTour, code: "tour", name: "Tour"} as Competition;

const question = (questionId: number, text: string) => ({
    questionId,
    text,
    answers: [
        {answerId: questionId * 10, text: `${text} yes`, selected: false},
        {answerId: questionId * 10 + 1, text: `${text} no`, selected: false}
    ]
});

// 12 riders, all already in the user's saved lineup. The first is the captain.
const ridersFrom = (firstId: number) => Array.from({length: 12}, (_, index) => ({
    riderId: firstId + index,
    name: `Rider ${firstId + index}`,
    team: "Team",
    value: 10,
    selected: true,
    captain: index === 0
}));

const openFor = (page: (competition: Competition) => React.ReactElement) => {
    // The one of the app: data stays fresh while the user switches.
    const client = createQueryClient();
    const tree = (competition: Competition) => (
        <AuthProvider>
            <QueryClientProvider client={client}>{page(competition)}</QueryClientProvider>
        </AuthProvider>
    );
    const {rerender} = render(tree(giro));
    return (competition: Competition) => rerender(tree(competition));
};

const saveButton = () => screen.getByRole("button", {name: /guardar/i});

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token"},
        isSignedIn: true,
        isAdmin: false,
        league: {leagueId: 7, name: "League"}
    }));
    (getQuestions as Mock).mockImplementation(async (competition: Competition) =>
        competition.code === "giro" ? [question(1, "Giro A"), question(2, "Giro B")] : [question(3, "Tour A"), question(4, "Tour B")]
    );
    (getRiders as Mock).mockImplementation(async (competition: Competition) =>
        ridersFrom(competition.code === "giro" ? 100 : 200)
    );
    (saveAnswers as Mock).mockResolvedValue(undefined);
    (saveLineups as Mock).mockResolvedValue(undefined);
    (selectAnswers as Mock).mockResolvedValue(undefined);
});

test("answers given for one competition are not counted or sent with another", async () => {
    const switchTo = openFor(competition => <QuestionsForm competition={competition}/>);
    await userEvent.click(await screen.findByLabelText("Giro A yes"));
    await userEvent.click(screen.getByLabelText("Giro B yes"));
    await waitFor(() => expect(saveButton()).toBeEnabled());

    switchTo(tour);
    await userEvent.click(await screen.findByLabelText("Tour A yes"));
    expect(saveButton()).toBeDisabled();

    await userEvent.click(screen.getByLabelText("Tour B no"));
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await userEvent.click(saveButton());

    await waitFor(() => expect(saveAnswers).toHaveBeenCalled());
    expect((saveAnswers as Mock).mock.calls[0][2]).toEqual([
        {questionId: 3, answerId: 30},
        {questionId: 4, answerId: 41}
    ]);
});

test("coming back to a competition shows the answers just saved, and they can be changed", async () => {
    const switchTo = openFor(competition => <QuestionsForm competition={competition}/>);
    await userEvent.click(await screen.findByLabelText("Giro A yes"));
    await userEvent.click(screen.getByLabelText("Giro B yes"));
    await userEvent.click(saveButton());
    await waitFor(() => expect(saveButton()).toBeDisabled());

    switchTo(tour);
    await screen.findByText("Tour A");
    switchTo(giro);
    await screen.findByText("Giro A");
    expect(screen.getByLabelText("Giro A yes")).toBeChecked();
    expect(screen.getByLabelText("Giro B yes")).toBeChecked();
    // That they were saved said nothing about the Tour, and it's forgotten.
    expect(saveButton()).toBeEnabled();

    await userEvent.click(screen.getByLabelText("Giro B no"));
    await userEvent.click(saveButton());
    await waitFor(() => expect(saveAnswers).toHaveBeenCalledTimes(2));
    expect((saveAnswers as Mock).mock.calls[1][2]).toEqual([
        {questionId: 1, answerId: 10},
        {questionId: 2, answerId: 21}
    ]);
});

test("the right answers that the admin gives stay in their competition too", async () => {
    (getQuestions as Mock).mockImplementation(async (competition: Competition) => competition.code === "giro"
        ? [{...question(1, "Giro A"), state: "ANSWERED", answerId: 11}, {...question(2, "Giro B"), state: "NOT_ANSWERED"}]
        : [{...question(3, "Tour A"), state: "NOT_ANSWERED"}]
    );
    const answers = () => createWrapper().findAllSelects().map(select => select.findTrigger().getElement().textContent);
    const answer = (position: number, answerId: number) => {
        act(() => createWrapper().findAllSelects()[position].openDropdown());
        act(() => createWrapper().findAllSelects()[position].selectOptionByValue(`${answerId}`));
    };
    const submit = () => screen.getByRole("button", {name: "Submit"});

    const switchTo = openFor(competition => <SelectAnswersForm competition={competition}/>);
    await screen.findByText("Giro A");
    expect(answers()).toEqual(["Giro A no", "-"]);
    expect(submit()).toBeDisabled();
    answer(1, 20);
    await userEvent.click(submit());
    await waitFor(() => expect(selectAnswers).toHaveBeenCalledTimes(1));
    expect((selectAnswers as Mock).mock.calls[0][1]).toEqual([{questionId: 1, answerId: 11}, {questionId: 2, answerId: 20}]);

    switchTo(tour);
    await screen.findByText("Tour A");
    expect(answers()).toEqual(["-"]);
    expect(submit()).toBeDisabled();
    answer(0, 30);
    await userEvent.click(submit());
    await waitFor(() => expect(selectAnswers).toHaveBeenCalledTimes(2));
    expect((selectAnswers as Mock).mock.calls[1][1]).toEqual([{questionId: 3, answerId: 30}]);

    switchTo(giro);
    await screen.findByText("Giro A");
    expect(answers()).toEqual(["Giro A no", "Giro B yes"]);
    // They are all answered, and they can be sent again.
    expect(submit()).toBeEnabled();
});

test("coming back to a competition selects its own riders and captain again", async () => {
    const Lineup = ({competition}: {competition: Competition}) => {
        const [picks, setPicks] = useState<{team: Rider[], captain?: Rider}>({team: []});
        const change = (team: Rider[], captain?: Rider) => setPicks({team, captain});
        return (
            <LineupsTable competition={competition} team={picks.team} captain={picks.captain}
                onTeamLoad={change} onTeamChange={change}
                setSubmitMessage={vi.fn()} onSaved={vi.fn()}/>
        );
    };
    const switchTo = openFor(competition => <Lineup competition={competition}/>);
    await screen.findByText("Rider 100");
    switchTo(tour);
    await screen.findByText("Rider 200");
    switchTo(giro);
    await screen.findByText("Rider 100");
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await userEvent.click(saveButton());

    await waitFor(() => expect(saveLineups).toHaveBeenCalled());
    const [, , riders, captain] = (saveLineups as Mock).mock.calls[0];
    expect(riders.map((rider: Rider) => rider.riderId).sort()).toEqual(ridersFrom(100).map(rider => rider.riderId));
    expect(captain.riderId).toBe(100);
});
