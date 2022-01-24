import League from "model/League";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const getLeagues = async (): Promise<League[]> => {
    const apiClient = fetchApiClient();

    return apiClient.get(`${API_URL}/leagues`)
        .then(response => {
            return response.data;
        })
        .catch((error: Error) => {
            console.log("Error when fetching leagues", error);
            throw error;
        });
}

export default getLeagues;
