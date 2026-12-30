import { useAuth } from "hooks/useAuth";
import React, { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import ProtectedRoute from "components/ProtectedRoute";


interface AdminRouteProps {
    children: ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {

    const [{ isSignedIn, isAdmin }] = useAuth();

    return isSignedIn && !isAdmin ? (
        <Navigate to={"/"} replace />
    ) : (
        <ProtectedRoute>
            {children}
        </ProtectedRoute>
    );
};

export default AdminRoute;
