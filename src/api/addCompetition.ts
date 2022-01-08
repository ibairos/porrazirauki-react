import Competition from "model/Competition";


const addCompetition = async (competition: Competition): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/competition`, {
        competition: competition
    })
    .catch((error: Error) => {
        console.log(`Error adding Competition(${competition})`, error);
        throw error;
    });
    */
    console.log("Added competition", competition);
}

export default addCompetition;
