import Competition from "model/Competition";


const editCompetition = async (competition: Competition): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/competition/${competition.code}`, {
        competition: competition
    })
    .catch((error: Error) => {
        console.log(`Error editing Competition(${competition})`, error);
        throw error;
    });
    */
    console.log("Edited competition", competition);
}

export default editCompetition;
