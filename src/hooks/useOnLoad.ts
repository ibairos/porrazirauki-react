import {useEffect, useRef} from "react";


/**
 * Calls `onLoad` when the data of a query arrives, and again if a later load
 * brings something different. Never because anything else has changed: what it
 * fills in may have been edited since.
 */
const useOnLoad = <Data, >(data: Data | undefined, onLoad: (data: Data) => void): void => {
    const latest = useRef(onLoad);
    latest.current = onLoad;

    useEffect(() => {
        if (data !== undefined) {
            latest.current(data);
        }
    }, [data]);
};

export default useOnLoad;
