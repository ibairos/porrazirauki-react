import Rider from "model/Rider";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import TeamAndSynonyms from "model/TeamAndSynonyms";


const getTeamSynonyms = async (riders: Rider[], token: string | undefined): Promise<TeamAndSynonyms[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.post<TeamAndSynonyms[]>(`${API_URL}/team_synonyms`, {
        riders: riders
    }).then(response => {
        return response.data;
    }).catch((error: Error) => {
        console.log(`Error getting team synonyms`, riders, error);
        throw error;
    });
}

export default getTeamSynonyms;
