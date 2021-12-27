import * as React from 'react';
import { useEffect, useState } from 'react';
import SpaceBetween from "@awsui/components-react/space-between";
import NavigationBar from "src/components/NavigationBar";
import StyledFirebaseAuth from 'react-firebaseui/StyledFirebaseAuth';
import { firebaseConfig } from "src/firebase/firebaseUtils";
import 'firebase/compat/auth';
import firebase from 'firebase/compat/app';
import { setUser } from 'src/firebase/database';
import Button from '@awsui/components-react/button';


// Fetch the firebase object
firebase.initializeApp(firebaseConfig);


// Configure FirebaseUI.
const uiConfig = {
    // Callbacks
    callbacks: {
        signInSuccessWithAuthResult: (authResult: any) => {
            const user = authResult.user;
            const isNewUser = authResult.additionalUserInfo.isNewUser;
            const providerId = authResult.additionalUserInfo.providerId;

            user.getIdToken().then((accessToken: string) => {
                setUser(user, accessToken, isNewUser, providerId);
            }).catch((error: Error) => {
                console.error("GetIdToken error: ", error);
            });
            // Do something with the returned AuthResult.
            // Return type determines whether we continue the redirect automatically
            // or whether we leave that to developer to handle.
            return false;
        }
    },
    queryParameterForSignInSuccessUrl: 'signInSuccessUrl',
    // Popup signin flow rather than redirect flow.
    signInFlow: 'popup',
    // Redirect to /signedIn after sign in is successful. Alternatively you can provide a callbacks.signInSuccess function.
    signInSuccessUrl: '.',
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
    tosUrl: 'about',
    privacyPolicyUrl: function () {
        window.location.assign('/about');
    }
};

const AuthPage: React.FC = () => {
    const [isSignedIn, setIsSignedIn] = useState(false); // Local signed-in state.

    // Listen to the Firebase Auth state and set the local state.
    useEffect(() => {
        const unregisterAuthObserver = firebase.auth().onAuthStateChanged(user => {
            setIsSignedIn(!!user);
        });
        return () => unregisterAuthObserver(); // Make sure we un-register Firebase observers when the component unmounts.
    }, []);

    return isSignedIn ? (
        <SpaceBetween size="l">
            <NavigationBar />
            <Button
                disabled={!isSignedIn}
                onClick={() => {
                    firebase.auth().signOut();
                    setIsSignedIn(false);
                }}
            >
                Sign-out
            </Button>
        </SpaceBetween>
    ) : (
        <SpaceBetween size="l">
            <NavigationBar />
            <StyledFirebaseAuth uiConfig={uiConfig} firebaseAuth={firebase.auth()} />
        </SpaceBetween>
    );
};

export default AuthPage;
