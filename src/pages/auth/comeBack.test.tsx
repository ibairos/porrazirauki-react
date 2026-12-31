/** Having to sign in, or again, doesn't make anybody lose the page they were going to. */
import type {Mock} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "App";
import {signInWithPopup} from "firebase/auth";
import UnauthorizedError from "api/errors/UnauthorizedError";
import getCompetitions from "api/getCompetitions";
import getMemberships from "api/getMemberships";
import getNotifications from "api/getNotifications";
import getStats from "api/getStats";
import signIn from "api/signIn";
import signOut from "api/signOut";
import "i18n";

vi.mock("api/getCompetitions");
vi.mock("api/getMemberships");
vi.mock("api/getNotifications");
vi.mock("api/getStats");
vi.mock("api/signIn");
vi.mock("api/signOut");
vi.mock("common/adminEmails", () => ({isAdminEmail: (email: string) => email === "ibai@example.com"}));
vi.mock("repository/firebaseUtils", () => ({firebaseAuth: {signOut: async () => undefined}}));
vi.mock("firebase/auth", () => ({
    signInWithPopup: vi.fn(),
    GoogleAuthProvider: class { static PROVIDER_ID = "google.com"; },
    EmailAuthProvider: class { static PROVIDER_ID = "password"; }
}));

const mocked = (fn: unknown) => fn as Mock;
const zirauki = {leagueId: 1, name: "Zirauki"};
const NEEDED = "Inicia sesión y te llevaremos a la página que has pedido.";
const EXPIRED = "Tu sesión ha caducado. Vuelve a entrar y te llevaremos a la página en la que estabas.";

const address = () => window.location.pathname + window.location.search;
/** Opens it, and says how many pages there were to go back to. */
const open = (url: string): number => {
    window.history.pushState(null, "", url);
    const pages = window.history.length;
    render(<App/>);
    return pages;
};
const signedIn = (isAdmin = false) => window.localStorage.setItem("auth", JSON.stringify({
    user: {token: "old-token", uid: "ane", name: "Ane", leagues: [zirauki]}, isSignedIn: true, isAdmin, league: zirauki
}));
const enter = async (email = "ane@example.com") => {
    mocked(signInWithPopup).mockResolvedValue({
        user: {uid: "ane", displayName: "Ane", email, photoURL: null, getIdToken: async () => "new-token"}
    });
    await userEvent.click(await screen.findByRole("button", {name: "Continuar con Google"}));
};

beforeEach(() => {
    window.localStorage.clear();
    mocked(signIn).mockImplementation(async user => user);
    mocked(signOut).mockReset().mockResolvedValue(undefined);
    mocked(getMemberships).mockResolvedValue([zirauki]);
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getCompetitions).mockImplementation(async token => {
        if (token === "old-token") {
            throw new UnauthorizedError();
        }
        return [{code: "giro", name: "Giro", year: 2026, state: "FINISHED"}, {code: "tour", name: "Tour", year: 2026, state: "FINISHED"}];
    });
    mocked(getStats).mockResolvedValue([]);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

test("a link opened signed out goes on after signing in, with its race", async () => {
    const pages = open("/stats?competition=giro");
    expect(await screen.findByText(NEEDED)).toBeInTheDocument();
    expect(address()).toBe("/auth");

    await enter();
    await screen.findByText("Giro 2026");
    expect(address()).toBe("/stats?competition=giro");
    // Going back doesn't stop at the sign-in page.
    expect(window.history.length).toBe(pages);
    expect(getCompetitions).toHaveBeenLastCalledWith("new-token");
});

test("signing in without having asked for anything goes home, without explanations", async () => {
    open("/auth");
    await screen.findByRole("button", {name: "Continuar con Google"});
    expect(screen.queryByText(NEEDED)).not.toBeInTheDocument();
    expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
    await enter();
    await waitFor(() => expect(address()).toBe("/"));
});

test("somebody without a league chooses one before anything else", async () => {
    mocked(getMemberships).mockResolvedValue([]);
    open("/stats?competition=giro");
    await enter();
    await waitFor(() => expect(address()).toBe("/leagues"));
});

test.each([
    ["and the API still signs them out", async () => undefined],
    ["and the API refuses even that", async () => { throw new UnauthorizedError(); }]
])("a session that has expired %s", async (_, answer) => {
    mocked(signOut).mockImplementation(answer);
    signedIn();
    open("/stats?competition=giro");
    await screen.findByText(EXPIRED);
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(address()).toBe("/auth");

    await enter();
    await screen.findByText("Giro 2026");
    expect(address()).toBe("/stats?competition=giro");
});

test("whoever signs out goes home, and isn't told to sign in", async () => {
    signedIn();
    open("/signout");
    await waitFor(() => expect(address()).toBe("/"));
    expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("auth")!).isSignedIn).toBe(false);
});

describe("a link to an admin page", () => {

    test("opened signed out goes on when it's the admin", async () => {
        open("/admin");
        await screen.findByText(NEEDED);
        await enter("ibai@example.com");
        await waitFor(() => expect(address()).toBe("/admin"));
    });

    test("opened signed out ends at home for the rest", async () => {
        open("/admin");
        await enter();
        await waitFor(() => expect(address()).toBe("/"));
        expect(screen.queryByText(NEEDED)).not.toBeInTheDocument();
    });
});

test("going back doesn't stop at the pages in between, nor signs out again", async () => {
    signedIn();
    const pages = open("/stats?competition=giro");
    await enter();
    await screen.findByText("Giro 2026");
    expect(window.history.length).toBe(pages);
});
