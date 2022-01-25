import Competition from "model/Competition";
import League from "model/League";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import UserAnswer from "model/UserAnswer";


const saveAnswers = async (competition: Competition, league: League, selectedAnswers: UserAnswer[], token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put(`${API_URL}/answers/${competition.code}/${league.leagueId}`, {
        answers: selectedAnswers
    }).catch((error: Error) => {
        console.log(`Error saving answers for Competition(${competition.code}) and League(${league.name})`, selectedAnswers, error);
        throw error;
    });
}

export default saveAnswers;
