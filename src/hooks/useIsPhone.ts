import {useSyncExternalStore} from "react";


// Where Cloudscape itself changes to its layout for phones.
const PHONE_WIDTH = 688;

const subscribe = (onChange: () => void) => {
    window.addEventListener("resize", onChange);
    return () => window.removeEventListener("resize", onChange);
};

/** Whether the screen is as narrow as a phone's. It changes when a phone is turned. */
const useIsPhone = (): boolean => useSyncExternalStore(subscribe, () => window.innerWidth < PHONE_WIDTH);

export default useIsPhone;
