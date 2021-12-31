import Competition from "src/model/Competition";


const getCompetitions = async (): Promise<Competition[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/competitions`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log("Error fetching competitions", error);
        throw error;
    });
    */
    return [
        new Competition("Vuelta a España", 2021, "FINISHED", "vuelta_2021"),
        new Competition("Tour de France", 2021, "FINISHED", "tour_2021"),
    ];
}

export default getCompetitions;
