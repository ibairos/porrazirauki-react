import League from "model/League";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const getMemberships = async (token: string | undefined): Promise<League[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<League[]>(`${API_URL}/memberships`)
        .then(response => {
            return response.data;
        }).catch((error: Error) => {
            console.log("Error when fetching memberships", error);
            throw error;
        });
}

export default getMemberships;
