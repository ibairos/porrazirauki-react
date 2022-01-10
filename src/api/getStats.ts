import Competition from "model/Competition";
import StatsItem from "model/StatsItem";


const getStats = async (competition: Competition): Promise<StatsItem[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/stats/${competition.code}`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log(`Error fetching stats for Competition(${competition.code})`, error);
        throw error;
    });
    */
    return [
        { ideal: true, name: `Name - ${competition.code}`, team: "Team", points: 500, value: 35.5, efficiency: 36.6, pickedPercentage: 34.23 },
        { ideal: false, name: `Name - ${competition.code}`, team: "Team 2", points: 50, value: 3.5, efficiency: 37.6, pickedPercentage: 34.266666666 }
    ];
}

export default getStats;
