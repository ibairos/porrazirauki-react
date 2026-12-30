/** What the captain adds, wherever points are shown, and the rule behind it. */
import type {Mock} from "vitest";
import {render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import CaptainTable from "pages/about/components/CaptainTable";
import AllLineupsTable from "pages/standings/components/AllLineupsTable";
import StandingsTable from "pages/standings/components/StandingsTable";
import getStageStandings from "api/getStageStandings";
import getStandings from "api/getStandings";
import "i18n";

vi.mock("api/getStageStandings");
vi.mock("api/getStandings");

/** The text of every cell in the body of the table. */
const rows = () => screen.getAllByRole("row").slice(1)
    .map(row => within(row).getAllByRole("cell").map(cell => cell.textContent?.trim()));

test("the standings tell how many of the lineup's points come from the captain", async () => {
    (getStageStandings as Mock).mockResolvedValue({stages: [], players: [], jerseys: null, dayWinner: null});
    (getStandings as Mock).mockResolvedValue([
        {position: 1, user: "Jon", points: 350, value: 140, lineupPoints: 300, captainBonus: 80, answeredQuestions: true, questionsPoints: 50},
        {position: 2, user: "Ane", points: 200, value: 150, lineupPoints: 200, captainBonus: 0, answeredQuestions: false, questionsPoints: 0}
    ]);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <StandingsTable competition={{code: "tour", state: "STARTED"} as Competition}/>
            </QueryClientProvider>
        </AuthProvider>
    );
    await screen.findByText("Jon");
    expect(rows().map(row => row[4])).toEqual(["300 (80 del capitán)", "200"]);
});

test("a lineup marks its captain, and sorts by points with what being captain adds", async () => {
    const rider = {team: "Team"};
    render(<AllLineupsTable username="Jon" points={190} riders={[
        {...rider, riderId: 1, name: "Star", value: 40, points: 60, captain: false, captainBonus: 0},
        {...rider, riderId: 2, name: "Bargain", value: 9.9, points: 40, captain: true, captainBonus: 80},
        {...rider, riderId: 3, name: "Unlucky", value: 5, points: 10, captain: false, captainBonus: 0}
    ]}/>);
    const byPoints = screen.getByRole("columnheader", {name: "Puntos"});
    await userEvent.click(within(byPoints).getByRole("button"));
    expect(byPoints).toHaveAttribute("aria-sort", "ascending");
    expect(rows().map(([name, , points]) => [name, points])).toEqual([
        ["Unlucky", "10"], ["Star", "60"], ["Bargain Capitán\u00a0x3", "40 +80"]
    ]);
});

test("the rules give the multiplier for every price", () => {
    render(<CaptainTable/>);
    expect(rows()).toEqual([
        ["Menos de 10 mls.", "x3"],
        ["De 10 a menos de 20 mls.", "x2"],
        ["De 20 a menos de 30 mls.", "x1.5"],
        ["De 30 a menos de 40 mls.", "x1.3"],
        ["40 mls. o más", "x1.15"]
    ]);
});
