import React, {useEffect} from "react";
import {firebaseAuth} from "repository/firebaseUtils";
import {Navigate} from "react-router-dom";
import {useAuth} from "hooks/useAuth";
import Spinner from "@cloudscape-design/components/spinner";
import { useMutation } from "@tanstack/react-query";
import User from "model/User";
import signOut from "api/signOut";


const SignOutPage: React.FC = () => {
    const [{isSignedIn, user}, dispatch] = useAuth();

    const {
        mutateAsync: signOutMutation,
    } = useMutation({mutationFn: (signedInUser: User) => signOut(signedInUser?.token)});

    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!isSignedIn || !user) return;
            // Sequence the sign-out so each step completes before the next.
            // Swallow errors so one failure doesn't leave the user stuck signed-in.
            try { await signOutMutation(user); } catch { /* continue */ }
            try { await firebaseAuth.signOut(); } catch { /* continue */ }
            if (!cancelled) {
                dispatch({
                    user: undefined,
                    isSignedIn: false,
                    isAdmin: false,
                    league: undefined
                });
            }
        })();
        return () => { cancelled = true; };
    }, [isSignedIn, user, dispatch, signOutMutation]);


    return isSignedIn ? (
        <Spinner size="big" />
    ) : (
        <Navigate to={"/"}/>
    );
};

export default SignOutPage;
