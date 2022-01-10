import Competition from "model/Competition";
import League from "model/League";
import StandingsItem from "model/StandingsItem";


const getStandings = async (competition: Competition, league: League): Promise<StandingsItem[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/standings/${competition.code}/${league.id}`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log("Error fetching standings for Competition(${competition.code}) and League(${league.id})", competition, error);
        throw error;
    });
    */
    return [
        new StandingsItem(1, `Ibai Ros - ${competition.code} - ${league.name}`, 1111, 150.1),
        new StandingsItem(2, `Ibai Ros - 2 - ${competition.code}`, 1110, 150.0)
    ];
}

export default getStandings;
