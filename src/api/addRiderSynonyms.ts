import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import RiderAndSynonyms from "model/RiderAndSynonyms";
import RiderSynonym from "model/RiderSynonym";


const addRiderSynonyms = async (synonyms: RiderSynonym[], token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put<RiderAndSynonyms[]>(`${API_URL}/rider_synonyms`, {
        synonyms: synonyms
    }).catch((error: Error) => {
        console.log(`Error setting rider synonyms`, synonyms, error);
        throw error;
    });
}

export default addRiderSynonyms;
