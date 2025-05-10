import React, {useEffect} from "react";
import {firebaseConfig} from "repository/firebaseUtils";
import "firebase/compat/auth";
import firebase from "firebase/compat/app";
import {Navigate} from "react-router-dom";
import {useAuth} from "hooks/useAuth";
import Spinner from "@awsui/components-react/spinner";
import { useMutation } from "react-query";
import User from "model/User";
import signOut from "api/signOut";

// Fetch the firebase object
firebase.initializeApp(firebaseConfig);

const SignOutPage: React.FC = () => {
    const [{isSignedIn, user}, dispatch] = useAuth();

    const {
        mutate: signOutMutation,
    } = useMutation((signedInUser: User) => signOut(signedInUser?.token));

    useEffect(() => {
        if (isSignedIn && user) {
            firebase.auth().signOut().then(() => {
                signOutMutation(user);
                dispatch({
                    user: undefined,
                    isSignedIn: false,
                    isAdmin: false,
                    league: undefined
                });
            });
        }
    }, [isSignedIn, user, dispatch, signOutMutation]);


    return isSignedIn ? (
        <Spinner size="big" />
    ) : (
        <Navigate to={"/"}/>
    );
};

export default SignOutPage;
