import Competition from "model/Competition";
import League from "model/League";
import Rider from "model/Rider";


const getRiders = async (competition: Competition, league: League): Promise<Rider[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/riders/${competition.code}/${league.id}`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log(`Error fetching riders for Competition(${competition.code}) and League(${league.name})`, error);
        throw error;
    });
    */
    return [
        { id: 1, name: "Rider 1", team: `Team 1 - ${competition.code} - ${league.name}`, value: 30.2, selected: true },
        { id: 2, name: "Rider 2", team: `Team 2 - ${competition.code}`, value: 120.0, selected: false }
    ];
}

export default getRiders;
