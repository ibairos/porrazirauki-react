import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const getCompetitions = async (): Promise<Competition[]> => {
    const apiClient = fetchApiClient();

    return apiClient.get(`${API_URL}/competitions`)
        .then(response => {
            return response.data;
        })
        .catch((error: Error) => {
            console.log("Error fetching competitions", error);
            throw error;
        });
}

export default getCompetitions;
