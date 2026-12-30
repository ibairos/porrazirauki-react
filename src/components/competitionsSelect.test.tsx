/** The race a page starts with: with so many of them, several can be open at the same time. */
import React, {useState} from "react";
import type {Mock} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import {QueryClientProvider} from "@tanstack/react-query";
import {createQueryClient} from "common/queryClient";
import CompetitionsSelect from "components/CompetitionsSelect";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import getCompetitions from "api/getCompetitions";
import "i18n";

vi.mock("api/getCompetitions");

const race = (code: string, state: string, closesAt?: number) => ({code, name: code, year: 2027, state, closesAt}) as Competition;

type Props = Pick<React.ComponentProps<typeof CompetitionsSelect>, "disabledStates" | "initialCode" | "isPreferred">;

const Page: React.FC<Props> = props => {
    const [competition, setCompetition] = useState<Competition>();
    return (
        <>
            <CompetitionsSelect {...props} selectedCompetition={competition} setSelectedCompetition={setCompetition}/>
            <p data-testid="chosen">{competition?.code}</p>
        </>
    );
};

const startsWith = async (code: string, competitions: Competition[], props: Partial<Props> = {}) => {
    (getCompetitions as Mock).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}><Page disabledStates={[]} {...props}/></QueryClientProvider>
        </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId("chosen")).toHaveTextContent(code));
};

const created = [
    race("roubaix", "NOT_STARTED"),
    race("itzulia", "NOT_STARTED", 2000),
    race("flanders", "NOT_STARTED", 1000),
    race("sanremo", "FINISHED")
];

test("the one under way", () => startsWith("tour", [...created, race("tour", "STARTED")]));

test("otherwise, the one that closes first", () => startsWith("flanders", created));

test("without a time for any of them, the last one created", () => startsWith("roubaix", [created[0], created[3]]));

test("never one that can't be chosen", () => startsWith("flanders", [race("tour", "STARTED"), ...created], {
    disabledStates: [CompetitionState.STARTED, CompetitionState.FINISHED]
}));

test("the one of the link, whatever the others are", () => startsWith("itzulia", created, {
    initialCode: "itzulia", isPreferred: ({code}) => code === "roubaix"
}));

test("one of the preferred ones, or any other if there are none", async () => {
    await startsWith("itzulia", created, {isPreferred: ({code}) => code !== "flanders"});
});

test("any other if none is preferred", () => startsWith("flanders", created, {isPreferred: () => false}));
