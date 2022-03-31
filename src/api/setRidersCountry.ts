import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import EditedRider from "model/admin/EditedRider";


const setRidersCountry = async (editedRiders: EditedRider[], token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.post(`${API_URL}/riders_country`, {
        riders: editedRiders.map(rider => ({
            riderId: rider.riderId,
            country: rider.country
        }))
    }).catch((error: Error) => {
        console.log(`Error setting riders' country for riderIds`, editedRiders.map(rider => rider.riderId), error);
        throw error;
    });
}

export default setRidersCountry;
