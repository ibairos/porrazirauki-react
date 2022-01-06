import Competition from "model/Competition";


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
        new Competition("Tour de France", 2021, "FINISHED", "tour_2021", "http://assets.stickpng.com/images/596ce484ed07ad6118f998f8.png"),
        new Competition("Vuelta a España", 2021, "NOT_STARTED", "vuelta_2021", "https://banner2.cleanpng.com/20180525/rf/kisspng-2017-vuelta-a-espaa-spain-uci-world-tour-tour-de-5b0802a30dae88.8427777515272516190561.jpg"),
    ];
}

export default getCompetitions;
