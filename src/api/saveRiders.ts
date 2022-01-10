import Competition from "model/Competition";
import League from "model/League";
import Rider from "model/Rider";


const saveLineups = async (competition: Competition, league: League, selectedRiders: Rider[]): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/lineups/${competition.code}/${league.id}`, {
        riders: selectedRiders
    })
    .catch((error: Error) => {
        console.log(`Error saving lineups for Competition(${competition.code}) and League(${league.name})`, selectedRiders, error);
        throw error;
    });
    */
    console.log(`Saved lineups for Competition(${competition.code}) and League(${league.name})`, selectedRiders);
}

export default saveLineups;
