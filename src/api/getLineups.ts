import AllLineupsItem from "model/AllLineupsItem";
import Competition from "model/Competition";
import League from "model/League";


const getLineups = async (competition: Competition, stage: number, league: League): Promise<AllLineupsItem[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    const url = `${API_URL}/lineups/${competition.code}/${league.id}/${stage}`; 

    apiClient.get(url)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log(`Error fetching lineups for Competition(${competition.code}), League(${league.name}) and Stage(${stage})`, error);
        throw error;
    });
    */
    return [
        {
            username: `Ibai 1 - ${league.name}`, points: 3445, riders: [
                { id: 1, name: "Rider 1", team: `Team 1 - ${competition.code} - ${stage}`, value: 30.2, selected: false, points: 524, ideal: true },
                { id: 2, name: "Rider 2", team: `Team 2 - ${competition.code}`, value: 120.0, selected: false, points: 54 }
            ]
        },
        {
            username: "Ibai 2", points: 975, riders: [
                { id: 1, name: "Rider 1", team: `Team 1 - ${competition.code}`, value: 30.2, selected: false, points: 534 },
                { id: 2, name: "Rider 2", team: `Team 2 - ${competition.code}`, value: 120.0, selected: false, points: 54 }
            ]
        },
        {
            username: "Ibai 3", points: 333, riders: [
                { id: 1, name: "Rider 1", team: `Team 1 - ${competition.code}`, value: 30.2, selected: false, points: 544 },
                { id: 2, name: "Rider 2", team: `Team 2 - ${competition.code}`, value: 120.0, selected: false, points: 54 }
            ]
        },
        {
            username: "Ibai 4", points: 222, riders: [
                { id: 1, name: "Rider 1", team: `Team 1 - ${competition.code}`, value: 30.2, selected: false, points: 545 },
                { id: 2, name: "Rider 2", team: `Team 2 - ${competition.code}`, value: 120.0, selected: false, points: 54 }
            ]
        },
        {
            username: "Ibai 5", points: 11, riders: [
                { id: 1, name: "Rider 1", team: `Team 1 - ${competition.code}`, value: 30.2, selected: false, points: 564 },
                { id: 2, name: "Rider 2", team: `Team 2 - ${competition.code}`, value: 120.0, selected: false, points: 54 }
            ]
        }
    ];
}

export default getLineups;
