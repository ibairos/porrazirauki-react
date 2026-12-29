import { Dispatch, useReducer } from "react";
import { useLocalStorageState } from "hooks/useLocalStorageState";


const useLocalStorageReducer = <State, Action>(
    key: string,
    defaultValue: State,
    reducer: (state: State, action: Action) => State
): [State, Dispatch<Action>] => {
    const [localStorageState, setLocalStorageState] = useLocalStorageState(
        key,
        defaultValue
    );

    return useReducer((state: State, action: Action): State => {
        const newState = reducer(state, action);
        setLocalStorageState(newState);
        return newState;
    }, localStorageState as State);
}

export default useLocalStorageReducer;
