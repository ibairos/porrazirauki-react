import React, {ReactNode, useState} from "react";
import SpaceBetween from "@awsui/components-react/space-between";
import NavigationBar from "components/NavigationBar";
import StyledFirebaseAuth from "react-firebaseui/StyledFirebaseAuth";
import {firebaseConfig} from "repository/firebaseUtils";
import "firebase/compat/auth";
import firebase from "firebase/compat/app";
import {setFirebaseUser} from "repository/database";
import {Navigate} from "react-router-dom";
import {useAuth} from "hooks/useAuth";
import getMemberships from "api/getMemberships";
import {useMutation} from "react-query";
import League from "model/League";
import {FlashbarProps} from "@awsui/components-react/flashbar";
import Spinner from "@awsui/components-react/spinner";
import RetryableError from "api/errors/RetryableError";
import SubmitFlashbar from "components/SubmitFlashbar";
import Box from "@awsui/components-react/box";


// Fetch the firebase object
firebase.initializeApp(firebaseConfig);


// Configure FirebaseUI.
const uiConfig = () => {
    const [, dispatch] = useAuth();

    return ({
        // Callbacks
        callbacks: {
            signInSuccessWithAuthResult: (authResult: { user: firebase.User; additionalUserInfo: { isNewUser: boolean; providerId: string; }; }) => {
                const user: firebase.User = authResult.user;
                const isNewUser: boolean = authResult.additionalUserInfo.isNewUser;
                const providerId: string = authResult.additionalUserInfo.providerId;

                user.getIdToken()
                    .then((accessToken: string) => {
                        setFirebaseUser(user, accessToken, isNewUser, providerId);
                        const internalUser = {
                            name: user.displayName || "",
                            email: user.email || "",
                            photoUrl: user.photoURL || "",
                            uid: user.uid || "",
                            method: providerId,
                            token: accessToken,
                        };
                        // Save auth state and cause redirect
                        dispatch({
                            user: internalUser,
                            isSignedIn: true,
                            isAdmin: internalUser.email === "ibai.ros@hotmail.com"
                        });
                    }).catch((error: Error) => {
                    console.error("GetIdToken error: ", error);
                });

                // Do something with the returned AuthResult.
                // Return type determines whether we continue the redirect automatically
                // or whether we leave that to developer to handle.
                return false;
            }
        },
        queryParameterForSignInSuccessUrl: "signInSuccessUrl",
        // Popup signin flow rather than redirect flow.
        signInFlow: "popup",
        // Redirect to / after sign in is successful. Alternatively you can provide a callbacks.signInSuccess function.
        signInSuccessUrl: "/",
        // We will display Google and Facebook as auth providers.
        signInOptions: [
            firebase.auth.GoogleAuthProvider.PROVIDER_ID,
            {
                provider: firebase.auth.EmailAuthProvider.PROVIDER_ID,
                // Whether the display name should be displayed in the Sign Up page.
                requireDisplayName: true
            }
        ],
        // tosUrl and privacyPolicyUrl accept either url string or a callback function.
        // Terms of service url/callback.
        tosUrl: "about",
        privacyPolicyUrl: function () {
            window.location.assign("/about");
        }
    })
};

const AuthPage: React.FC = () => {

    const [{isSignedIn, user, league}, dispatch] = useAuth();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const {
        mutate: getMembershipsMutation,
        error: getMembershipsError,
        isLoading: fetchingLeagues,
    } = useMutation<League[], Error>(() => getMemberships(user?.token), {
        onSuccess: (leagues: League[]) => {
            dispatch({
                user: {
                    ...user,
                    leagues: leagues || []
                },
                isSignedIn: true,
                isAdmin: user?.email === "ibai.ros@hotmail.com"
            });
        },
        onError: () => {
            setSubmitMessage({
                header: "Error al cargar las ligas a las que perteneces",
                type: "error",
                content: "Prueba a recargar la página."
            });
        },
        retry: (failureCount: number, error: Error) => {
            return error instanceof RetryableError && failureCount < 10;
        }
    });

    const getBody = (): ReactNode => {
        if (fetchingLeagues) {
            return (
                <Box variant={"h4"} display={"inline-block"} >
                    <Spinner size={"large"}/>
                    Iniciando sesión, NO cierres esta ventana...
                </Box>
            );
        }
        if (getMembershipsError) {
            return (
                <SubmitFlashbar
                    submitMessage={submitMessage}    
                    setSubmitMessage={setSubmitMessage}
                />
            );
        }
        if (isSignedIn && !league) {
            if (user?.leagues?.length === 0) {
                return (<Navigate to={"/leagues"}/>);
            } else {
                getMembershipsMutation();
            }
        }
    }

    return (isSignedIn && league) ? (
        <Navigate to="/"/>
    ) : (
        <SpaceBetween size="l">
            <NavigationBar/>
            {getBody()}
            {!isSignedIn && (<StyledFirebaseAuth uiConfig={uiConfig()} firebaseAuth={firebase.auth()}/>)}
        </SpaceBetween>
    );
};

export default AuthPage;
