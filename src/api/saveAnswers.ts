import Competition from "model/Competition";


const saveAnswers = async (competition: Competition, selectedAnswers: Map<number, number>): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/answers/${competition.code}`, {
        answers: selectedAnswers
    })
    .catch((error: Error) => {
        console.log(`Error saving answers for Competition(${competition.code})`, selectedAnswers, error);
        throw error;
    });
    */
    console.log(`Saved answers for Competition(${competition.code})`, selectedAnswers);
}

export default saveAnswers;
