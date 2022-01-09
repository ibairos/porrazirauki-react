import Competition from "model/Competition";


const selectAnswers = async (competition: Competition, selectedAnswers: Map<number, number>): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.put(`${API_URL}/answers/${competition.code}`, {
        answers: selectedAnswers
    })
    .catch((error: Error) => {
        console.log(`Error selecting answers for Competition(${competition.code})`, selectedAnswers, error);
        throw error;
    });
    */
    console.log(`Selected answers for Competition(${competition.code})`, selectedAnswers);
}

export default selectAnswers;
