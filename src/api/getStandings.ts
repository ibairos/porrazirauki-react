import Competition from "src/model/Competition";
import StandingsItem from "src/model/StandingsItem";


const getStandings = async (competition: Competition): Promise<StandingsItem[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/standings/${competition.code}`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log("Error fetching standings for", competition, error);
        throw error;
    });
    */
    return [
        new StandingsItem(1, `Ibai Ros - ${competition.code}`, 1111, 150.1),
        new StandingsItem(2, `Ibai Ros - 2 - ${competition.code}`, 1110, 150.0)
    ];
}

export default getStandings;
