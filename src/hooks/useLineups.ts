import {useQuery, UseQueryResult} from "@tanstack/react-query";
import getLineups from "api/getLineups";
import {useAuth} from "hooks/useAuth";
import AllLineupsItem from "model/AllLineupsItem";
import Competition from "model/Competition";


/** Everyone's lineups, with the points of the whole competition or of one stage. */
const useLineups = (competition: Competition, stage = -1): UseQueryResult<AllLineupsItem[], Error> => {
    const [{league, user}] = useAuth();
    return useQuery<AllLineupsItem[], Error>({
        queryKey: ["getLineups", competition.code, stage],
        queryFn: () => getLineups(competition, stage, league, user?.token)
    });
};

export default useLineups;
