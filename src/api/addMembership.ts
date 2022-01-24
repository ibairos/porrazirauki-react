import League from "model/League";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const addMembership = async (league: League): Promise<void> => {
    const apiClient = fetchApiClient();

    await apiClient.put(`${API_URL}/memberships`, {
        league_id: league.leagueId
    })
    .catch((error: Error) => {
        console.log(`Error adding membership for League(${league.name})`, error);
        throw error;
    });
}

export default addMembership;
