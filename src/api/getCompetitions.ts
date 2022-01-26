import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const getCompetitions = async (token: string | undefined): Promise<Competition[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<Competition[]>(`${API_URL}/competitions`)
        .then(response => {
            return response.data;
        }).catch((error: Error) => {
            console.log("Error fetching competitions", error);
            throw error;
        });
}

export default getCompetitions;
