import Competition from "model/Competition";
import StatsItem from "model/StatsItem";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const getStats = async (competition: Competition, token: string | undefined): Promise<StatsItem[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<StatsItem[]>(`${API_URL}/stats/${competition.code}`)
        .then(response => {
            return response.data;
        }).catch((error: Error) => {
            console.log(`Error fetching stats for Competition(${competition.code})`, error);
            throw error;
        });
}

export default getStats;
