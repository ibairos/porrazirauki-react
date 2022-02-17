import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const editCompetition = async (competition: Competition, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.post(`${API_URL}/competitions`, {
        competition: competition
    }).catch((error: Error) => {
        console.log(`Error editing Competition(${competition})`, error);
        throw error;
    });
}

export default editCompetition;
