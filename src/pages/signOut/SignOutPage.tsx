import React, {useEffect} from "react";
import {firebaseConfig} from "repository/firebaseUtils";
import "firebase/compat/auth";
import firebase from "firebase/compat/app";
import {Navigate} from "react-router-dom";
import {useAuth} from "hooks/useAuth";


// Fetch the firebase object
firebase.initializeApp(firebaseConfig);

const SignOutPage: React.FC = () => {
    const [, dispatch] = useAuth();

    useEffect(() => {
        firebase.auth().signOut().then(() => {
            dispatch({
                user: undefined,
                isSignedIn: false,
                isAdmin: false,
                league: undefined
            });
        });
    }, [])


    return (
        <Navigate to={"/"}/>
    );
};

export default SignOutPage;
