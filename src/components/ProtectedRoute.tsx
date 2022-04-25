import {useAuth} from "hooks/useAuth";
import React, {useState} from "react";
import {Navigate} from "react-router-dom";
import {ErrorBoundary} from 'react-error-boundary'
import Flashbar from "@awsui/components-react/flashbar";
import UnauthorizedError from "api/errors/UnauthorizedError";


/* eslint-disable  @typescript-eslint/no-explicit-any */
const ProtectedRoute: React.FC<any> = ({children}) => {

    const [{isSignedIn}] = useAuth();
    const [isUnauthorized, setIsUnauthorized] = useState(false);

    function UnauthorizedFallback({}): JSX.Element {
        return (
            <Flashbar items={[{
                type: "info",
                header: "Ha habido un error. Pruebe a recargar la página",
                content: "",
                dismissible: false
            }]}/>
        )
    }

    const handleError = (error: Error): void => {
        if (error instanceof UnauthorizedError) {
            setIsUnauthorized(true);
        }
    }

    return isSignedIn ? (
        isUnauthorized ? (
            <Navigate to={"/signout"}/>
        ) : (
            <ErrorBoundary
                FallbackComponent={UnauthorizedFallback}
                onError={handleError}
                onReset={() => setIsUnauthorized(false)}
                resetKeys={[isUnauthorized]}
            >
                {children}
            </ErrorBoundary>
        )
    ) : (
        <Navigate to={"/"}/>
    );
}

export default ProtectedRoute;
