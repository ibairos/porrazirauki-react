import { useAuth } from "hooks/useAuth";
import React from "react";
import { Navigate } from "react-router-dom";


/* eslint-disable  @typescript-eslint/no-explicit-any */
const AdminRoute: React.FC<any> = ({ children }) => {

    const [{ isAdmin }] = useAuth();

    return (isAdmin
        ? children
        : <Navigate to={"/"} />
    );
}

export default AdminRoute;
