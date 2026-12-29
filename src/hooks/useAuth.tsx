import React, { Context, createContext, Dispatch, PropsWithChildren, useContext } from "react";
import User from "model/User";
import useLocalStorageReducer from "hooks/useLocalStorageReducer";
import League from "model/League";


interface AuthState {
    user?: User;
    isSignedIn: boolean;
    isAdmin: boolean;
    league?: League;
}

const defaultValue: AuthState = {
    isSignedIn: false,
    isAdmin: false
}

// Create a context
const AuthStateContext: Context<AuthState> = createContext<AuthState>(defaultValue);
const AuthDispatchContext: Context<Dispatch<AuthState>> = createContext<Dispatch<AuthState>>(undefined as unknown as Dispatch<AuthState>);

const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
    const [state, dispatch] = useLocalStorageReducer(
        "auth",
        defaultValue,
        authStateReducer
    );

    return (
        <AuthStateContext.Provider value={state}>
            <AuthDispatchContext.Provider value={dispatch}>
                {children}
            </AuthDispatchContext.Provider>
        </AuthStateContext.Provider>
    );
};

const authStateReducer = (state: AuthState, action: AuthState): AuthState => {
    // Signing out forgets the user and the league. Kept, they'd be reused by the
    // next person to sign in here, and the API answers 403 to a league that isn't
    // theirs, which signs them straight out again.
    if (!action.isSignedIn) {
        return defaultValue;
    }
    // Same reason: older versions did keep them, so a saved signed-out state may
    // still hold someone else's.
    const previous = state.isSignedIn ? state : defaultValue;

    // Preserve the selected league across dispatches that don't explicitly touch it.
    // Previous behaviour overwrote state.league every time, so e.g. a notification-
    // triggered re-dispatch would reset the league picker back to the first entry.
    return {
        user: action.user !== undefined ? action.user : previous.user,
        isSignedIn: action.isSignedIn,
        isAdmin: action.isAdmin,
        league: action.league !== undefined
            ? action.league
            : previous.league ?? action.user?.leagues?.find(Boolean),
    };
};

const useAuth = (): [AuthState, Dispatch<AuthState>] => {
    return [useAuthState(), useAuthDispatch()];
}

const useAuthState = (): AuthState => {
    const context = useContext(AuthStateContext);

    if (context === undefined) {
        throw new Error(
            "useAuthState must be used within an AuthProvider"
        );
    }

    return context;
}

const useAuthDispatch = (): Dispatch<AuthState> => {
    const context = useContext(AuthDispatchContext);

    if (context === undefined) {
        throw new Error(
            "useAuthDispatch must be used within an AuthProvider"
        );
    }

    return context;
}

export { AuthProvider, useAuth };
