import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import TeamAndSynonyms from "model/TeamAndSynonyms";
import TeamSynonym from "model/TeamSynonym";


const addTeamSynonyms = async (synonyms: TeamSynonym[], token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put<TeamAndSynonyms[]>(`${API_URL}/rider_synonyms`, {
        synonyms: synonyms
    }).catch((error: Error) => {
        console.log(`Error setting rider synonyms`, synonyms, error);
        throw error;
    });
}

export default addTeamSynonyms;
