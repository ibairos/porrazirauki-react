/** The start time of a competition, as the admin sets it. */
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
import AddCompetitionPage from "pages/admin/pages/add_competition/AddCompetitionPage";
import EditCompetitionPage from "pages/admin/pages/edit_competition/EditCompetitionPage";
import addCompetition from "api/addCompetition";
import editCompetition from "api/editCompetition";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import {hasPassed, isToCome} from "pages/admin/util/startTime";
import "i18n";

vi.mock("api/addCompetition");
vi.mock("api/editCompetition");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");

const mocked = (fn: unknown) => fn as Mock;

const grandTour = {year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", numberOfStages: 21};
const giro = {...grandTour, code: "giro", name: "Giro", startsAt: "2027-05-08T13:00:00+02:00"} as Competition;
const tour = {...grandTour, code: "tour", name: "Tour", startsAt: null} as Competition;

const startField = () => {
    const field = createWrapper().findAllFormFields().find(item => /Hora de inicio/.test(item.findLabel()?.getElement().textContent || ""));
    if (!field) {
        throw new Error("There is no start time.");
    }
    return field;
};
const date = () => startField().findControl()?.findDatePicker()?.findNativeInput().getElement() as HTMLInputElement;
const time = () => startField().findControl()?.findTimeInput()?.findNativeInput().getElement() as HTMLInputElement;
const type = async (input: HTMLInputElement, text: string) => {
    await userEvent.clear(input);
    text && await userEvent.paste(text);  // where the cursor is
};
const warning = () => startField().findWarning()?.getElement().textContent;
const submit = () => screen.getByRole("button", {name: /^(Guardar|Añadir competición)$/});
const STATES = {NOT_STARTED: "Por empezar", STARTED: "En marcha", FINISHED: "Terminada"};
const state = () => createWrapper().findAllSelects()[1].findTrigger().getElement().textContent;
const choose = (select: number, value: string) => {
    act(() => createWrapper().findAllSelects()[select].openDropdown());
    act(() => createWrapper().findAllSelects()[select].selectOptionByValue(value));
};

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
const edit = async (...competitions: Competition[]) => {
    open(<EditCompetitionPage/>, ...competitions);
    await waitFor(() => expect(state()).toBe(STATES[competitions[0].state!]));
};
const sent = () => mocked(editCompetition).mock.calls.slice(-1)[0][0] as Competition;
const save = async () => {
    const calls = mocked(editCompetition).mock.calls.length;
    await userEvent.click(submit());
    await waitFor(() => expect(editCompetition).toHaveBeenCalledTimes(calls + 1));
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(addCompetition).mockReset().mockResolvedValue(undefined);
    mocked(editCompetition).mockReset().mockResolvedValue(undefined);
    mocked(getCompetitions).mockReset();
});

test.each([
    ["2027-05-08T10:59:59Z", "2027-05-08T13:00", false],
    ["2027-05-08T11:00:00Z", "2027-05-08T13:00", true],
    ["2027-05-08T11:00:00Z", "2027-05-08T13:00:00+02:00", true],
    // In winter Spain is an hour closer to UTC.
    ["2027-01-08T11:59:59Z", "2027-01-08T13:00", false],
    ["2027-01-08T12:00:00Z", "2027-01-08T13:00", true]
])("at %s, %s in Spain has passed: %s", (now, startsAt, expected) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    expect([hasPassed(startsAt), isToCome(startsAt)]).toEqual([expected, !expected]);
    vi.useRealTimers();
});

test("shows the start time and saves a new one as it was typed", async () => {
    await edit(giro);
    expect([date().value, time().value]).toEqual(["2027/05/08", "13:00"]);

    await type(date(), "2028/05/09");
    await type(time(), "14:30");
    await save();
    expect(sent()).toMatchObject({code: "giro", startsAt: "2028-05-09T14:30", state: "NOT_STARTED"});
});

test("changing only the date keeps the hour in Spain, in winter time too", async () => {
    await edit(giro);
    await type(date(), "2028/01/20");
    await save();
    // Without the +02:00 it came with, which would make it 12:00.
    expect(sent().startsAt).toBe("2028-01-20T13:00");
});

test("an empty start time leaves it to be started by hand", async () => {
    await edit(giro);
    await type(date(), "");
    expect(submit()).toBeDisabled();
    expect(startField().findError()?.getElement()).toHaveTextContent("Pon la fecha y la hora, o ninguna de las dos.");

    await type(time(), "");
    expect(startField().findError()).toBeNull();
    await save();
    expect(sent().startsAt).toBeNull();
});

test("saving anything else keeps the start time", async () => {
    await edit(giro);
    await userEvent.type(screen.getByDisplayValue("Giro"), "!");
    await save();
    expect(sent()).toMatchObject({name: "Giro!", startsAt: "2027-05-08T13:00:00+02:00"});
});

test("a time that has passed is warned about before saving", async () => {
    await edit({...giro, startsAt: "2099-05-08T13:00:00+02:00"} as Competition);
    expect(warning()).toBeUndefined();
    await type(date(), "2020/05/08");
    expect(warning()).toContain("se cerrará en cuanto la guardes");
    await save();
    expect(sent().state).toBe("NOT_STARTED");
});

test("putting back the start of one that has started opens it again, and the form says so", async () => {
    await edit({...giro, state: "STARTED", startsAt: "2020-05-08T13:00:00+02:00"} as Competition);
    await type(time(), "14:00");
    expect(state()).toBe(STATES.STARTED);

    await type(date(), "2099/05/08");
    expect(state()).toBe(STATES.NOT_STARTED);
    await save();
    expect(sent()).toMatchObject({startsAt: "2099-05-08T14:00", state: "NOT_STARTED"});
});

test("closing it by hand before its time is respected", async () => {
    await edit({...giro, startsAt: "2099-05-08T13:00:00+02:00"} as Competition);
    choose(1, "STARTED");
    await save();
    expect(sent()).toMatchObject({startsAt: "2099-05-08T13:00:00+02:00", state: "STARTED"});
});

test("a finished one isn't opened again", async () => {
    await edit({...giro, state: "FINISHED"} as Competition);
    await type(date(), "2099/05/08");
    expect(state()).toBe(STATES.FINISHED);
});

test("coming back to a competition shows what was saved, not what it had before", async () => {
    await edit(giro, tour);
    await type(date(), "2099/01/02");
    mocked(getCompetitions).mockResolvedValue([{...giro, startsAt: "2099-01-02T13:00:00+01:00"}, tour]);
    await save();
    await waitFor(() => expect(getCompetitions).toHaveBeenCalledTimes(2));

    choose(0, "tour");
    expect(date().value).toBe("");
    choose(0, "giro");
    expect(date().value).toBe("2099/01/02");
});

test("a new competition can have it from the beginning", async () => {
    open(<AddCompetitionPage/>);
    await userEvent.type(screen.getAllByRole("textbox")[0], "2099");
    const code = createWrapper().findAutosuggest();
    act(() => code?.focus());
    act(() => code?.selectSuggestionByValue("giro_d_italia_2099"));
    expect(submit()).toBeEnabled();
    await type(date(), "2099/05/08");
    expect(submit()).toBeDisabled();
    await type(time(), "13:00");
    await userEvent.click(submit());
    await waitFor(() => expect(addCompetition).toHaveBeenCalled());
    expect(mocked(addCompetition).mock.calls[0][0]).toMatchObject({code: "giro_d_italia_2099", startsAt: "2099-05-08T13:00"});
});
