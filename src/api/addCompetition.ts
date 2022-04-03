import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import NewCompetition from "model/admin/NewCompetition";


const addCompetition = async (competition: NewCompetition, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put(`${API_URL}/competitions`, {
        competition: competition
    }).catch((error: Error) => {
        console.log(`Error adding Competition(${competition})`, error);
        throw error;
    });
}

export default addCompetition;
