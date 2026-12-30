import {AxiosError} from "axios";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import Competition from "model/Competition";
import Rider from "model/Rider";
import RidersPreview from "model/admin/RidersPreview";


/** What `addRiders` would do with the same riders. It changes nothing. */
const previewRiders = async (competition: Competition, riders: Rider[], token: string | undefined): Promise<RidersPreview> => {
    return await fetchApiClient(token).post<RidersPreview>(`${API_URL}/riders/${competition.code}/preview`, {riders})
        .then(response => response.data)
        .catch((error: AxiosError) => {
            console.log(`Error previewing riders for Competition(${competition.code})`, riders, error);
            throw error;
        });
}

export default previewRiders;
