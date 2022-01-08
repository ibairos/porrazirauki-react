import Competition from "model/Competition";
import Rider from "model/Rider";


const addRiders = async (competition: Competition, riders: Rider[]): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/riders/${competition.code}`, {
        riders: riders
    })
    .catch((error: Error) => {
        console.log(`Error adding riders for Competition(${competition.code})`, ridersText, error);
        throw error;
    });
    */
    console.log(`Added riders for Competition(${competition.code})`, riders);
}

export default addRiders;
