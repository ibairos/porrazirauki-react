import League from "model/League";


const getLeagues = async (): Promise<League[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/leagues`)
        .catch((error: Error) => {
            console.log("Error when fetching leagues", error);
            throw error;
        });
    */

    return [
        {
            id: 1,
            name: "Zirauki",
            members: 34,
        },
        {
            id: 2,
            name: "Zirauki 2",
            members: 1,
        }
    ];
}

export default getLeagues;
