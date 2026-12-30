import type {Location} from "react-router-dom";


/**
 * Where somebody was going when they had to sign in. It travels in the state of
 * the router and not in the address, so no link from outside can say where
 * people end up after signing in.
 */
export interface SignInState {
    from: string;
    /** They were in, but the session has ended. */
    isExpired?: boolean;
}

export const comeBackTo = ({pathname, search, hash}: Location, isExpired?: boolean): SignInState => ({
    from: pathname + search + hash,
    ...(isExpired && {isExpired})
});
