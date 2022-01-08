import Competition from "model/Competition";


const addPoints = async (competition: Competition, stage: number): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/points/${competition.code}/${stage}`)
    .catch((error: Error) => {
        console.log(`Error adding points for Competition(${competition.code}) and Stage(${stage})`, error);
        throw error;
    });
    */
    console.log(`Added points for Competition(${competition.code})`, stage);
}

export default addPoints;
