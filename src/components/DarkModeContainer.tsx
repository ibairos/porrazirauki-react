import React, {ReactNode, useLayoutEffect} from "react";
import {applyMode, Mode} from "@cloudscape-design/global-styles";
import {usePrefs} from "hooks/usePrefs";


interface DarkModeContainerProps {
    children: ReactNode;
}

const DarkModeContainer: React.FC<DarkModeContainerProps> = ({children}) => {

    const [{darkModeEnabled}] = usePrefs();

    // Before the first paint, so a dark page never flashes white.
    useLayoutEffect(() => {
        applyMode(darkModeEnabled ? Mode.Dark : Mode.Light);
    }, [darkModeEnabled]);

    return <>{children}</>;
};

export default DarkModeContainer;
