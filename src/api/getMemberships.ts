import League from "model/League";


const getMemberships = async (): Promise<League[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/memberships`)
        .catch((error: Error) => {
            console.log("Error when fetching memberships", error);
            throw error;
        });
    */

    return [
        {
            id: 1,
            name: "Zirauki",
            members: 43
        }
    ];
}

export default getMemberships;
