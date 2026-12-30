/** Which stage the points get to, and since when: so nobody has to guess whether today's are in. */
import type {Mock} from "vitest";
import {act, render, screen} from "@testing-library/react";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import PointsUpTo from "components/PointsUpTo";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import StandingsPage from "pages/standings/StandingsPage";
import StatsPage from "pages/stats/StatsPage";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import getStandings from "api/getStandings";
import getStats from "api/getStats";
import i18n from "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/getStageStandings", () => ({default: () => new Promise(() => undefined)}));
vi.mock("api/getLineups", () => ({default: () => new Promise(() => undefined)}));
vi.mock("api/getAnswers", () => ({default: () => new Promise(() => undefined)}));
vi.mock("api/getStandings");
vi.mock("api/getStats");

const tour = {
    code: "tour", name: "Tour", year: 2027, state: "STARTED", kind: "GRAND_TOUR", lastStage: 13,
    pointsUpdatedAt: "2027-07-14T16:13:00+00:00"
} as Competition;

beforeEach(async () => {
    vi.useFakeTimers({toFake: ["Date"], now: new Date("2027-07-14T18:00:00Z")});
    await i18n.changeLanguage("es");
});
afterEach(async () => {
    vi.useRealTimers();
    await i18n.changeLanguage("es");
});

// The time zone of the tests is the one of the machine, so the hours come from there too.
const hour = (time: string) => new Date(time).toLocaleTimeString("es", {timeStyle: "short"});
const at = hour("2027-07-14T16:13:00Z");
const yesterday = "2027-07-12T12:05:00+00:00";

test.each<[string, Partial<Competition>, string]>([
    ["a stage of today", {}, `Puntos hasta la etapa 13, actualizados a las ${at}`],
    ["one of another day", {pointsUpdatedAt: yesterday}, `Puntos hasta la etapa 13, actualizados el lunes, 12 de julio, ${hour(yesterday)}`],
    ["one from before the time was noted", {pointsUpdatedAt: null}, "Puntos hasta la etapa 13"],
    ["the final classifications", {lastStage: 0}, `Puntos con las clasificaciones finales, actualizados a las ${at}`],
    ["nothing yet, even if something was deleted", {lastStage: -1}, "Todavía no hay puntos"],
    ["a race of one day", {kind: "ONE_DAY", lastStage: 1} as Partial<Competition>, `Puntos de la carrera, actualizados a las ${at}`]
])("with the points of %s", (_, changes, text) => {
    render(<PointsUpTo competition={{...tour, ...changes}}/>);
    expect(document.body).toHaveTextContent(text, {normalizeWhitespace: true});
    expect(document.body.textContent).toBe(text);
});

test.each([
    ["eu", `13. etapara arteko puntuak (eguneratuta: ${at})`],
    ["ca", `Punts fins a l'etapa 13, actualitzats a les ${new Date(tour.pointsUpdatedAt!).toLocaleTimeString("ca", {timeStyle: "short"})}`],
    ["en", `Points up to stage 13, updated at ${new Date(tour.pointsUpdatedAt!).toLocaleTimeString("en", {timeStyle: "short"})}`]
])("in %s", async (language, text) => {
    await act(() => i18n.changeLanguage(language));
    render(<PointsUpTo competition={tour}/>);
    expect(document.body.textContent).toBe(text);
});

describe.each([["standings", StandingsPage], ["stats", StatsPage]])("the page of the %s", (_, Page) => {

    test.each([["STARTED", 1], ["FINISHED", 0], ["NOT_STARTED", 0]])("says it when the race is %s: %i times", async (state, times) => {
        window.localStorage.setItem("auth", JSON.stringify({
            user: {token: "token", leagues: []}, isSignedIn: true, isAdmin: false, league: {leagueId: 1, name: "Zirauki"}
        }));
        (getCompetitions as Mock).mockResolvedValue([{...tour, state}]);
        (getNotifications as Mock).mockResolvedValue([]);
        (getStandings as Mock).mockResolvedValue([]);
        (getStats as Mock).mockResolvedValue([]);
        render(
            <AuthProvider>
                <QueryClientProvider client={createQueryClient()}><MemoryRouter><Page/></MemoryRouter></QueryClientProvider>
            </AuthProvider>
        );
        await screen.findAllByText("Tour 2027");
        expect(screen.queryAllByText(/Puntos hasta la etapa 13/)).toHaveLength(times);
    });
});
