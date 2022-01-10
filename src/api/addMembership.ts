import League from "model/League";


const addMembership = async (league: League): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/memberships`, {
        leagueId: league.id
    })
    .catch((error: Error) => {
        console.log(`Error adding membership for League(${league.name})`, error);
        throw error;
    });
    */
    console.log(`Added membership to League(${league.name})`);
}

export default addMembership;
