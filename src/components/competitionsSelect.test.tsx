/**
 * The race a page starts with: with so many of them, several can be open at the
 * same time. And the one chosen in it, which its address keeps for the next page.
 */
import React, {useState} from "react";
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter, useLocation} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import CompetitionsSelect from "components/CompetitionsSelect";
import NavigationBar from "components/NavigationBar";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {buildNotificationMenuItem} from "model/Notification";
import {NotificationCode} from "model/NotificationCode";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import i18n from "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");

const race = (code: string, state: string, closesAt?: number) => ({code, name: code, year: 2027, state, closesAt}) as Competition;

type Props = Pick<React.ComponentProps<typeof CompetitionsSelect>, "disabledStates" | "isListed" | "empty"> & {
    /** What the page does before it changes, like asking about something not saved. */
    beforeChanging?: (change: () => void) => void;
};

const Page: React.FC<Props> = ({beforeChanging = change => change(), ...props}) => {
    const [competition, setCompetition] = useState<Competition>();
    const {pathname, search} = useLocation();
    return (
        <>
            <NavigationBar/>
            <CompetitionsSelect
                {...props}
                selectedCompetition={competition}
                setSelectedCompetition={chosen => competition ? beforeChanging(() => setCompetition(chosen)) : setCompetition(chosen)}
            />
            <p data-testid="chosen">{competition?.code}</p>
            <p data-testid="address">{pathname}{search}</p>
        </>
    );
};

const open = (competitions: Competition[], {url = "/standings", ...props}: Partial<Props> & {url?: string}) => {
    (getCompetitions as Mock).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter initialEntries={[url]}><Page disabledStates={[]} {...props}/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};
const startsWith = async (code: string, competitions: Competition[], props: Parameters<typeof open>[1] = {}) => {
    open(competitions, props);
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

test("the one of the link, whatever the others are", () => startsWith("itzulia", created, {url: "/standings?competition=itzulia"}));

test("only the ones that the page is for are there, even if the link says another one", async () => {
    await startsWith("itzulia", created, {url: "/questions?competition=flanders", isListed: ({code}) => code !== "flanders"});
    const select = createWrapper().findSelect();
    act(() => select?.openDropdown());
    expect(select?.findDropdown().findOptions().map(option => option.getElement().textContent)).toEqual(["itzulia", "roubaix", "sanremo"]);
});

test.each([
    ["there is none", {isListed: () => false}],
    ["none can be chosen", {disabledStates: [CompetitionState.NOT_STARTED, CompetitionState.FINISHED]}]
])("when %s, the page can say why", async (_, props) => {
    open(created, {...props, empty: "There are none"});
    await screen.findByText("There are none");
    expect(createWrapper().findSelect()).toBeNull();
    expect(screen.getByTestId("chosen")).toBeEmptyDOMElement();
});

describe("the one chosen", () => {

    const address = () => screen.getByTestId("address").textContent;
    /** Where its links go, except home. It draws them more than once to know how many fit. */
    const menu = () => [...new Set(
        [...document.querySelectorAll("a[href]")].map(link => link.getAttribute("href"))
    )].filter(href => href !== "/");
    const choose = (code: string) => {
        act(() => createWrapper().findSelect()?.openDropdown());
        act(() => createWrapper().findSelect()?.selectOptionByValue(code));
    };
    const everyLink = (query: string) => ["/standings", "/lineup", "/stats", "/palmares", "/about"].map(path => path + query);

    beforeEach(() => {
        window.localStorage.setItem("auth", JSON.stringify({
            user: {token: "token", name: "Ane", leagues: []}, isSignedIn: true, isAdmin: false, league: {leagueId: 1, name: "Zirauki"}
        }));
        (getNotifications as Mock).mockResolvedValue([]);
    });

    test("goes to the address and to the menu, unlike the one it starts with", async () => {
        await startsWith("flanders", created);
        expect(address()).toBe("/standings");
        expect(menu()).toEqual(everyLink(""));

        choose("sanremo");
        expect(screen.getByTestId("chosen")).toHaveTextContent("sanremo");
        expect(address()).toBe("/standings?competition=sanremo");
        expect(menu()).toEqual(everyLink("?competition=sanremo"));

        choose("itzulia");
        expect(address()).toBe("/standings?competition=itzulia");
    });

    test("isn't lost in a page where it can't be chosen, for the next one", async () => {
        await startsWith("flanders", created, {
            url: "/lineup?competition=sanremo", disabledStates: [CompetitionState.STARTED, CompetitionState.FINISHED]
        });
        expect(address()).toBe("/lineup?competition=sanremo");
        expect(menu()).toEqual(everyLink("?competition=sanremo"));
    });

    test("keeps the rest of the address", async () => {
        await startsWith("flanders", created, {url: "/standings?from=mail"});
        choose("sanremo");
        expect(address()).toBe("/standings?from=mail&competition=sanremo");
    });

    test("goes to the menu of the player too, but not to the reminders, which are about their own race", async () => {
        (getNotifications as Mock).mockResolvedValue([{code: NotificationCode.LINEUP_NOT_DONE, competition: created[1]}]);
        await startsWith("sanremo", created, {url: "/standings?competition=sanremo"});
        await waitFor(() => expect(getNotifications).toHaveBeenCalled());
        // On a narrow page, like this one, they are the last ones of another menu, all with their name.
        const bar = createWrapper().findTopNavigation()!;
        act(() => bar.findOverflowMenuButton()!.click());
        const names = within(bar.findOverflowMenu()!.getElement()).getAllByRole("button").map(button => button.textContent);
        expect(names.slice(-3)).toEqual(["Idioma", "Recordatorios", "Ane | Zirauki"]);
        const options = async (position: number) => {
            const inMenu = within(bar.findOverflowMenu()!.getElement());
            await userEvent.click(inMenu.getAllByRole("button").at(position)!);
            const links = inMenu.getAllByRole("link").map(link => link.getAttribute("href"));
            act(() => bar.findOverflowMenu()!.findBackButton()!.click());
            return links;
        };
        expect(await options(-1)).toEqual(["/prefs", "/leagues", "/signout"].map(path => `${path}?competition=sanremo`));
        expect(await options(-2)).toEqual(["/lineup?competition=itzulia"]);
    });

    test("waits for the page to change to it", async () => {
        let goOn: () => void = () => undefined;
        await startsWith("flanders", created, {beforeChanging: change => { goOn = change; }});
        choose("sanremo");
        expect(address()).toBe("/standings");
        act(() => goOn());
        expect(address()).toBe("/standings?competition=sanremo");
    });

});

test.each([
    [NotificationCode.LINEUP_NOT_DONE, "/lineup?competition=itzulia"],
    [NotificationCode.QUESTIONS_NOT_ANSWERED, "/questions?competition=itzulia"]
])("the reminder %s of the menu goes to the race that it's about", (code, href) => {
    expect(buildNotificationMenuItem(i18n.t, code, created[1])).toMatchObject({href});
});
