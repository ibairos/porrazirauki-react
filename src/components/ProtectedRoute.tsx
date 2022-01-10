import { useAuth } from "hooks/useAuth";
import React from "react";
import { Navigate } from "react-router-dom";


/* eslint-disable  @typescript-eslint/no-explicit-any */
const ProtectedRoute: React.FC<any> = ({ children }) => {

    const [{ isSignedIn, league }] = useAuth();

    return (isSignedIn
        ? league 
            ? children
            : <Navigate to={"/leagues"} />
        : <Navigate to={"/"} />
    );
}

export default ProtectedRoute;
