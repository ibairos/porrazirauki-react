import Competition from "model/Competition";
import Rider from "model/Rider";


const saveLineups = async (competition: Competition, selectedRiders: Rider[]): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/lineups/${competition.code}`, {
        riders: selectedRiders
    })
    .catch((error: Error) => {
        console.log(`Error saving lineups for Competition(${competition.code})`, selectedRiders, error);
        throw error;
    });
    */
    console.log(`Saved lineups for Competition(${competition.code})`, selectedRiders);
}

export default saveLineups;
