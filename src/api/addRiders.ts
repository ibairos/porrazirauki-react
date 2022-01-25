import Competition from "model/Competition";
import Rider from "model/Rider";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";


const addRiders = async (competition: Competition, riders: Rider[], token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put(`${API_URL}/riders/${competition.code}`, {
        riders: riders
    }).catch((error: Error) => {
        console.log(`Error adding riders for Competition(${competition.code})`, riders, error);
        throw error;
    });
}

export default addRiders;
