import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const editCompetition = async (competition: Competition): Promise<void> => {
    const apiClient = fetchApiClient();

    await apiClient.post(`${API_URL}/competition`, {
        competition: competition
    }).catch((error: Error) => {
        console.log(`Error editing Competition(${competition})`, error);
        throw error;
    });
}

export default editCompetition;
