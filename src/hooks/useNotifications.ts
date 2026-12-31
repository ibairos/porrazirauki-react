import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import getNotifications from "api/getNotifications";
import {useAuth} from "hooks/useAuth";
import League from "model/League";
import Notification from "model/Notification";


type Options = Pick<UseQueryOptions<Notification[], Error>, "refetchOnWindowFocus">;

/** What this player still has to fill in, in the league they have chosen. Saving something asks for it again. */
const useNotifications = (options: Options = {}) => {

    const [{user, isSignedIn, league}] = useAuth();

    return useQuery<Notification[], Error>({
        ...options,
        queryKey: ["getNotifications", league?.leagueId],
        queryFn: () => getNotifications(league as League, user?.token),
        // isSignedIn matters: with a leftover token the API answers 403, and on a
        // signed-out page that means reloading (see UnauthorizedContainer) forever.
        enabled: isSignedIn && !!user?.token && !!league
    });
};

export default useNotifications;
