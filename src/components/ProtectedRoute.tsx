import { useAuth } from "hooks/useAuth";
import React from "react";
import { Navigate } from "react-router-dom";
import { ErrorBoundary } from 'react-error-boundary'
import { Flashbar } from "@awsui/components-react";
import UnauthorizedError from "api/errors/UnauthorizedError";


/* eslint-disable  @typescript-eslint/no-explicit-any */
const ProtectedRoute: React.FC<any> = ({ children }) => {

    const [{ isSignedIn }] = useAuth();

    function UnauthorizedFallback({ }): JSX.Element {
        return (
            <Flashbar items={[{
                type: "info",
                header: "Ha habido un error. Pruebe a recargar la página",
                content: "",
                dismissible: false
            }]} />
        )
    }

    const handleError = (error: Error): void => {
        if (error instanceof UnauthorizedError) {
            <Navigate to={"/signout"} />
        }
    }

    return isSignedIn ? (
        <ErrorBoundary
            FallbackComponent={UnauthorizedFallback}
            onError={handleError}
        >
            {children}
        </ErrorBoundary>
    ) : (
        <Navigate to={"/"} />
    );
}

export default ProtectedRoute;
