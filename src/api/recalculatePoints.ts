import Competition from "model/Competition";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const recalculatePoints = async (competition: Competition, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.post(`${API_URL}/points/${competition.code}`)
    .catch((error: Error) => {
        console.log(`Error recalculating points for Competition(${competition.code})`, error);
        throw error;
    });
}

export default recalculatePoints;
