import League from "model/League";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const addMembership = async (league: League, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put(`${API_URL}/memberships`, {
        league_id: league.leagueId
    })
    .catch((error: Error) => {
        console.log(`Error adding membership for League(${league.name})`, error);
        throw error;
    });
}

export default addMembership;
