import Competition from "model/Competition";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const addCompetition = async (competition: Competition, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put(`${API_URL}/competitions`, {
        competition: competition
    }).catch((error: Error) => {
        console.log(`Error adding Competition(${competition})`, error);
        throw error;
    });
}

export default addCompetition;
