import Competition from "model/Competition";
import League from "model/League";
import Rider from "model/Rider";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const getRiders = async (competition: Competition, league: League): Promise<Rider[]> => {
    const apiClient = fetchApiClient();

    return apiClient.get(`${API_URL}/riders/${competition.code}/${league.leagueId}`)
        .then(response => {
            return response.data;
        }).catch((error: Error) => {
            console.log(`Error fetching riders for Competition(${competition.code}) and League(${league.name})`, error);
            throw error;
        });
}

export default getRiders;
