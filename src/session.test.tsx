/**
 * What is left in the browser after a session ends. The API answers 403 to a
 * token or a league that isn't valid any more, and the app reacts to a 403 by
 * signing out or reloading, so leftovers can lock people out of the site.
 */
import React from "react";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "App";
import {AuthProvider, useAuth} from "hooks/useAuth";
import UnauthorizedError from "api/errors/UnauthorizedError";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import signOut from "api/signOut";
import League from "model/League";
import User from "model/User";
import "i18n";

jest.mock("api/getCompetitions");
jest.mock("api/getNotifications");
jest.mock("api/signOut");
jest.mock("react-firebaseui/StyledFirebaseAuth", () => () => <div>firebase buttons</div>);
jest.mock("firebase/compat/auth", () => ({}));
jest.mock("firebase/compat/app", () => {
    const auth = Object.assign(() => ({signOut: async () => undefined}), {
        GoogleAuthProvider: {PROVIDER_ID: "google"},
        EmailAuthProvider: {PROVIDER_ID: "email"}
    });
    return {__esModule: true, default: {initializeApp: () => undefined, auth}};
});

const zirauki = {leagueId: 1, name: "Zirauki"} as League;
const lagunak = {leagueId: 2, name: "Lagunak"} as League;
const ane = {name: "Ane", uid: "ane", token: "ane-token", leagues: [zirauki]} as User;
const jon = {name: "Jon", uid: "jon", token: "jon-token"} as User;

const saveAuth = (auth: unknown) => window.localStorage.setItem("auth", JSON.stringify(auth));
const savedAuth = () => JSON.parse(window.localStorage.getItem("auth") || "{}");

beforeEach(() => {
    (getCompetitions as jest.Mock).mockReset().mockRejectedValue(new UnauthorizedError());
    (getNotifications as jest.Mock).mockReset().mockRejectedValue(new UnauthorizedError());
    (signOut as jest.Mock).mockReset().mockResolvedValue(undefined);
});

test.each(["/", "/auth", "/about"])("a signed-out browser asks the API for nothing on %s", async (path) => {
    // As left behind by versions that kept the user and the league.
    saveAuth({user: ane, isSignedIn: false, isAdmin: false, league: zirauki});
    window.history.pushState({}, "", path);

    render(<App/>);

    await screen.findAllByAltText("Porra Zirauki");
    expect(getCompetitions).not.toHaveBeenCalled();
    expect(getNotifications).not.toHaveBeenCalled();
    expect(screen.queryByText(/error inesperado/)).not.toBeInTheDocument();
});

test("signing out forgets the user and the league", async () => {
    saveAuth({user: ane, isSignedIn: true, isAdmin: false, league: zirauki});
    window.history.pushState({}, "", "/signout");

    render(<App/>);

    await waitFor(() => expect(savedAuth()).toEqual({isSignedIn: false, isAdmin: false}));
    expect(signOut).toHaveBeenCalledWith("ane-token");
});

const AuthButtons: React.FC = () => {
    const [, dispatch] = useAuth();
    return (
        <>
            <button onClick={() => dispatch({user: jon, isSignedIn: true, isAdmin: false})}>sign in</button>
            <button onClick={() => dispatch({user: {...jon, leagues: [lagunak]}, isSignedIn: true, isAdmin: false})}>
                load leagues
            </button>
        </>
    );
};

test("the next person to sign in gets their own league, not the previous one's", async () => {
    saveAuth({user: ane, isSignedIn: false, isAdmin: false, league: zirauki});
    render(<AuthProvider><AuthButtons/></AuthProvider>);

    userEvent.click(screen.getByText("sign in"));
    await waitFor(() => expect(savedAuth()).toEqual({user: jon, isSignedIn: true, isAdmin: false}));

    userEvent.click(screen.getByText("load leagues"));
    await waitFor(() => expect(savedAuth().league).toEqual(lagunak));
});
