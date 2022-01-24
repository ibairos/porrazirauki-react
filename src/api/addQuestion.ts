import NewQuestion from "model/admin/NewQuestion";
import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";


const addQuestion = async (competition: Competition, question: NewQuestion): Promise<void> => {
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/questions/${competition.code}`, {
        question: question
    }).catch((error: Error) => {
        console.log(`Error adding question to Competition(${competition})`, question, error);
        throw error;
    });
}

export default addQuestion;
