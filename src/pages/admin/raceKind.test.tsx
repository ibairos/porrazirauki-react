/** Creating and changing races of every kind, as the admin does it. */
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
import "i18n";

vi.mock("api/addCompetition");
vi.mock("api/editCompetition");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");

const mocked = (fn: unknown) => fn as Mock;

const tour = {
    code: "tour_de_france_2027", name: "Tour", year: 2027, state: "NOT_STARTED", kind: "GRAND_TOUR", numberOfStages: 21,
    teamSize: 12, budget: 150, mountainStages: null, startsAt: null
} as Competition;

const findField = (label: string) => createWrapper().findAllFormFields()
    .find(field => field.findLabel()?.getElement().textContent === label);
const field = (label: string) => {
    const found = findField(label);
    if (!found) {
        throw new Error(`There is no ${label}.`);
    }
    return found;
};
const input = (label: string) => field(label).findControl()?.find("input")?.getElement() as HTMLInputElement;
const type = async (label: string, text: string) => {
    await userEvent.clear(input(label));
    text && await userEvent.type(input(label), text);
};
const kind = () => {
    const select = field("Kind").findControl()?.findSelect();
    if (!select) {
        throw new Error("There is nowhere to choose the kind.");
    }
    return select;
};
const chosenKind = () => kind().findTrigger().getElement().textContent;
const chooseKind = (value: string) => {
    act(() => kind().openDropdown());
    act(() => kind().selectOptionByValue(value));
};
const code = () => {
    const autosuggest = createWrapper().findAutosuggest();
    if (!autosuggest) {
        throw new Error("There is nowhere to write the code.");
    }
    return autosuggest;
};
const submit = () => screen.getByRole("button", {name: "Submit"});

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

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    mocked(getNotifications).mockResolvedValue([]);
    mocked(addCompetition).mockReset().mockResolvedValue(undefined);
    mocked(editCompetition).mockReset().mockResolvedValue(undefined);
});

describe("a new race", () => {

    const added = async () => {
        await userEvent.click(submit());
        await waitFor(() => expect(addCompetition).toHaveBeenCalledTimes(1));
        return mocked(addCompetition).mock.calls[0][0];
    };

    test("is filled in with its year and its code", async () => {
        open(<AddCompetitionPage/>);
        await type("Year", "2027");
        act(() => code().focus());
        expect(code().findDropdown().findOptions()).toHaveLength(9);
        act(() => code().selectSuggestionByValue("itzulia_2027"));

        expect(input("Number of stages").value).toBe("6");
        expect(chosenKind()).toBe("One-week race");
        expect(field("Code").findWarning()).toBeNull();
        expect(await added()).toEqual({
            year: 2027, code: "itzulia_2027", name: "Itzulia", shortName: "Itzulia", kind: "ONE_WEEK", numberOfStages: 6
        });
    });

    test("keeps the name already written, and takes the year to the code if it changes", async () => {
        open(<AddCompetitionPage/>);
        await type("Year", "2027");
        await type("Name", "La Primavera");
        act(() => code().focus());
        act(() => code().selectSuggestionByValue("milano_sanremo_2027"));
        // There is just one.
        expect(findField("Number of stages")).toBeUndefined();

        await type("Year", "2028");
        expect(await added()).toEqual({
            year: 2028, code: "milano_sanremo_2028", name: "La Primavera", shortName: "San Remo", kind: "ONE_DAY", numberOfStages: 1
        });
    });

    test("warns about a code without results, and needs the rest by hand", async () => {
        open(<AddCompetitionPage/>);
        await type("Code", "tour_de_suisse_2027");
        expect(field("Code").findWarning()?.getElement()).toHaveTextContent("There are no results for this code");
        chooseKind("ONE_WEEK");
        await type("Number of stages", "8");
        expect(submit()).toBeDisabled();
        await type("Year", "2027");
        expect(submit()).toBeEnabled();
        await type("Number of stages", "");
        expect(submit()).toBeDisabled();
        await type("Number of stages", "5");
        expect(await added()).toEqual({year: 2027, code: "tour_de_suisse_2027", kind: "ONE_WEEK", numberOfStages: 5});
    });
});

describe("a race that is already there", () => {

    const saved = async () => {
        await userEvent.click(submit());
        await waitFor(() => expect(editCompetition).toHaveBeenCalledTimes(1));
        return mocked(editCompetition).mock.calls[0][0];
    };
    const mountains = () => {
        const multiselect = createWrapper().findMultiselect();
        if (!multiselect) {
            throw new Error("There is nowhere to choose the mountain stages.");
        }
        return multiselect;
    };

    test("can have another kind, and one day has no stages to count", async () => {
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(chosenKind()).toBe("Grand tour"));
        expect(input("Number of stages").value).toBe("21");

        chooseKind("ONE_DAY");
        expect(findField("Number of stages")).toBeUndefined();
        expect(findField("Mountain stages")).toBeUndefined();
        expect(await saved()).toMatchObject({code: "tour_de_france_2027", kind: "ONE_DAY"});
    });

    test("always has a year and a number of stages", async () => {
        open(<EditCompetitionPage/>, tour);
        await waitFor(() => expect(submit()).toBeEnabled());
        await type("Year", "");
        expect(input("Year").value).toBe("");
        expect(submit()).toBeDisabled();
        await type("Year", "2028");
        await type("Number of stages", "");
        expect(submit()).toBeDisabled();
        await type("Number of stages", "20");
        expect(await saved()).toMatchObject({year: 2028, numberOfStages: 20});
    });

    test("has the mountain stages that the admin says, in order", async () => {
        open(<EditCompetitionPage/>, {...tour, mountainStages: [14]});
        await waitFor(() => expect(mountains().findTokens().map(token => token.getElement().textContent)).toEqual(["Stage 14"]));
        act(() => mountains().openDropdown());
        expect(mountains().findDropdown().findOptions()).toHaveLength(21);
        act(() => mountains().selectOptionByValue("20"));
        act(() => mountains().selectOptionByValue("6"));
        expect(await saved()).toMatchObject({mountainStages: [6, 14, 20]});
    });

    test("without any of them, they are looked for again", async () => {
        open(<EditCompetitionPage/>, {...tour, mountainStages: [14]});
        await waitFor(() => expect(mountains().findTokens()).toHaveLength(1));
        act(() => mountains().openDropdown());
        act(() => mountains().selectOptionByValue("14"));
        expect(await saved()).toMatchObject({mountainStages: null});
    });
});
