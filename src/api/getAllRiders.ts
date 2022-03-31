import Rider from "model/Rider";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const getAllRiders = async (token: string | undefined): Promise<Rider[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<Rider[]>(`${API_URL}/riders`)
        .then(response => {
            return response.data;
        }).catch((error: Error) => {
            console.log(`Error fetching all riders`, error);
            throw error;
        });
}

export default getAllRiders;
