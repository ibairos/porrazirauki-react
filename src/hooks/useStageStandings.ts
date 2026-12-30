import {useQuery, UseQueryResult} from "@tanstack/react-query";
import getStageStandings from "api/getStageStandings";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {RaceKind} from "model/RaceKind";
import StageStandings from "model/StageStandings";


/** The standings after each stage and the jerseys. Races of one day have none of it, nor those that haven't started. */
const useStageStandings = (competition: Competition): UseQueryResult<StageStandings, Error> => {
    const [{league, user}] = useAuth();
    return useQuery<StageStandings, Error>({
        queryKey: ["getStageStandings", competition.code],
        // Only pages inside <LeagueRoute> use it, so league is always defined here.
        queryFn: () => getStageStandings(competition, league!, user?.token),
        enabled: competition.kind !== RaceKind.ONE_DAY && competition.state !== CompetitionState.NOT_STARTED
    });
};

export default useStageStandings;
