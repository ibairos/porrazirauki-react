import {useAuth} from "hooks/useAuth";
import React, {ReactNode} from "react";
import {Navigate, useLocation} from "react-router-dom";
import {comeBackTo} from "common/signInState";
import UnauthorizedContainer from "components/UnauthorizedContainer";


interface ProtectedRouteProps {
    children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({children}) => {

    const [{isSignedIn}] = useAuth();
    const location = useLocation();

    return isSignedIn ? (
        <UnauthorizedContainer>
            {children}
        </UnauthorizedContainer>
    ) : (
        <Navigate to={"/auth"} state={comeBackTo(location)} replace/>
    );
};

export default ProtectedRoute;
