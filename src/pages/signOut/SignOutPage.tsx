import React, {useEffect} from "react";
import {firebaseAuth} from "repository/firebaseUtils";
import {Navigate, useLocation} from "react-router-dom";
import {useAuth} from "hooks/useAuth";
import Spinner from "@cloudscape-design/components/spinner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import User from "model/User";
import signOut from "api/signOut";
import { SignInState } from "common/signInState";


const SignOutPage: React.FC = () => {
    const [{isSignedIn, user}, dispatch] = useAuth();
    // Only when the session ended by itself, and not because somebody wanted to leave.
    const signInState = useLocation().state as SignInState | null;
    const queryClient = useQueryClient();

    const {
        mutateAsync: signOutMutation,
    } = useMutation({
        mutationFn: (signedInUser: User) => signOut(signedInUser?.token),
        // Whatever the API says, they are leaving.
        throwOnError: false
    });

    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!isSignedIn || !user) return;
            // Sequence the sign-out so each step completes before the next.
            // Swallow errors so one failure doesn't leave the user stuck signed-in.
            try { await signOutMutation(user); } catch { /* continue */ }
            try { await firebaseAuth.signOut(); } catch { /* continue */ }
            if (!cancelled) {
                // The next one to sign in may be somebody else. And even if they
                // aren't, a 403 kept here would sign them straight out again.
                queryClient.clear();
                dispatch({
                    user: undefined,
                    isSignedIn: false,
                    isAdmin: false,
                    league: undefined
                });
            }
        })();
        return () => { cancelled = true; };
    }, [isSignedIn, user, dispatch, signOutMutation, queryClient]);

    return isSignedIn ? (
        <Spinner size="big" />
    ) : (
        <Navigate to={signInState ? "/auth" : "/"} state={signInState} replace/>
    );
};

export default SignOutPage;
