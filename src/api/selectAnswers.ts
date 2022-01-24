import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import UserAnswer from "model/UserAnswer";


const selectAnswers = async (competition: Competition, selectedAnswers: UserAnswer[]): Promise<void> => {
    const apiClient = fetchApiClient();

    await apiClient.post(`${API_URL}/answers/${competition.code}`, {
        answers: selectedAnswers
    }).catch((error: Error) => {
        console.log(`Error selecting answers for Competition(${competition.code})`, selectedAnswers, error);
        throw error;
    });
}

export default selectAnswers;
