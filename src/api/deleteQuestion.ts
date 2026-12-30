import {AxiosError} from "axios";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import Competition from "model/Competition";


/** With what the players had answered. */
const deleteQuestion = async (competition: Competition, questionId: number, token: string | undefined): Promise<void> => {
    await fetchApiClient(token).delete(`${API_URL}/questions/${competition.code}/question/${questionId}`)
        .catch((error: AxiosError) => {
            console.log(`Error deleting Question(${questionId}) of Competition(${competition.code})`, error);
            throw error;
        });
}

export default deleteQuestion;
