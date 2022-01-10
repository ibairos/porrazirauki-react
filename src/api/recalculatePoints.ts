import Competition from "model/Competition";


const recalculatePoints = async (competition: Competition): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/update_points/${competition.code}`)
    .catch((error: Error) => {
        console.log(`Error recalculating points for Competition(${competition.code})`, error);
        throw error;
    });
    */
    console.log(`Added points for Competition(${competition.code})`);
}

export default recalculatePoints;
