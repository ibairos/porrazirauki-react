import Competition from "model/Competition";
import League from "model/League";
import StageStandings from "model/StageStandings";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import UnauthorizedError from "api/errors/UnauthorizedError";
import { AxiosError } from "axios";


const getStageStandings = async (competition: Competition, league: League, token: string | undefined): Promise<StageStandings> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<StageStandings>(`${API_URL}/standings/${competition.code}/${league.leagueId}/stages`)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError) => {
            console.log(`Error fetching stage standings for Competition(${competition.code}) and League(${league.leagueId})`, error);
            if (!!error.response && error.response.status === 403) {
                throw new UnauthorizedError();
            }
            throw error;
        });
}

export default getStageStandings;
