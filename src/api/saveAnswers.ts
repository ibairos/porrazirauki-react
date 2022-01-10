import Competition from "model/Competition";
import League from "model/League";


const saveAnswers = async (competition: Competition, league: League, selectedAnswers: Map<number, number>): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/answers/${competition.code}/${league.id}`, {
        answers: selectedAnswers
    })
    .catch((error: Error) => {
        console.log(`Error saving answers for Competition(${competition.code}) and League(${league.name})`, selectedAnswers, error);
        throw error;
    });
    */
    console.log(`Saved answers for Competition(${competition.code}) and League(${league.name})`, selectedAnswers);
}

export default saveAnswers;
