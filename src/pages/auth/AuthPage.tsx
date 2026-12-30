import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import {Navigate, useLocation} from "react-router-dom";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Grid from "@cloudscape-design/components/grid";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import getMemberships from "api/getMemberships";
import signIn from "api/signIn";
import {isAdminEmail} from "common/adminEmails";
import {SignInState} from "common/signInState";
import NavigationBar from "components/NavigationBar";
import SubmitFlashbar from "components/SubmitFlashbar";
import {useAuth} from "hooks/useAuth";
import League from "model/League";
import User from "model/User";
import SignInForm from "pages/auth/components/SignInForm";


const AuthPage: React.FC = () => {

    const {t} = useTranslation(["auth", "errors", "common"]);
    const [{isSignedIn, user, league}, dispatch] = useAuth();
    // Without it, they came to sign in and nothing else.
    const signInState = useLocation().state as SignInState | null;
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const showError = (header: string) => setSubmitMessage({
        header,
        type: "error",
        content: t("common:errors.tryReload")
    });

    // The API registers whoever it doesn't know, so this is also how a new
    // player signs up.
    const {
        mutate: signInMutation,
        isPending: signInLoading,
    } = useMutation<User, Error, User>({
        mutationFn: newUser => signIn(newUser, newUser.token),
        // A 403 here means the sign-in was refused, not that a session ended,
        // and onError explains it.
        throwOnError: false,
        onMutate: () => setSubmitMessage(undefined),
        onSuccess: signedInUser => {
            dispatch({
                user: signedInUser,
                isSignedIn: true,
                isAdmin: isAdminEmail(signedInUser?.email)
            });
        },
        onError: () => showError(t("errors:signIn"))
    });

    const {
        mutate: getMembershipsMutation,
        isPending: fetchingLeagues,
    } = useMutation<League[], Error>({
        mutationFn: () => getMemberships(user?.token),
        onSuccess: leagues => {
            dispatch({
                user: {
                    ...user,
                    leagues: leagues || []
                },
                isSignedIn: true,
                isAdmin: isAdminEmail(user?.email)
            });
        },
        onError: () => showError(t("errors:membershipsLoad"))
    });

    const hasNoLeagues = user?.leagues?.length === 0;
    const needsLeagues = isSignedIn && !league && !hasNoLeagues;
    useEffect(() => {
        if (needsLeagues) {
            getMembershipsMutation();
        }
    }, [needsLeagues, getMembershipsMutation]);

    if (isSignedIn && (league || hasNoLeagues)) {
        return <Navigate to={league ? signInState?.from ?? "/" : "/leagues"} replace/>;
    }

    return (
        <SpaceBetween size="l">
            <NavigationBar/>
            {submitMessage && (
                <SubmitFlashbar
                    submitMessage={submitMessage}
                    setSubmitMessage={setSubmitMessage}
                />
            )}
            {/* Without a margin around it, the grid is wider than the screen. */}
            <Box padding={{horizontal: "l"}}>
                <Grid gridDefinition={[{colspan: {default: 12, xs: 8, m: 4}, offset: {xs: 2, m: 4}}]}>
                    <SpaceBetween size="l">
                        {(signInLoading || fetchingLeagues) && (
                            <StatusIndicator type="loading">{t("auth:signingIn")}</StatusIndicator>
                        )}
                        {!isSignedIn && signInState && (
                            <Alert>{t(signInState.isExpired ? "auth:why.expired" : "auth:why.needed")}</Alert>
                        )}
                        {!isSignedIn && <SignInForm onSignIn={signInMutation}/>}
                    </SpaceBetween>
                </Grid>
            </Box>
        </SpaceBetween>
    );
};

export default AuthPage;
