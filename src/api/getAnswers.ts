import AllAnswers from "model/AllAnswers";
import Competition from "model/Competition";
import League from "model/League";
import {fetchApiClient} from "common/fetchApiClient";


const getAnswers = async (competition: Competition, league: League, token: string | undefined): Promise<AllAnswers> => {
    const apiClient = fetchApiClient(token);

    const url = "${API_URL}/answers/${competition.code}/${league.id}";

    return await apiClient.get<AllAnswers>(url)
        .then(response => {
            return response.data;
        }).catch((error: Error) => {
            console.log(`Error fetching answers for Competition(${competition.code}) in League(${league.name})`, error);
            throw error;
        });
}

export default getAnswers;
