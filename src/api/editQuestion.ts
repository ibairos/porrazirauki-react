import {AxiosError} from "axios";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import Competition from "model/Competition";
import NewQuestion from "model/admin/NewQuestion";


/** Its answers become the ones given: whoever chose one that isn't there has to answer again. */
const editQuestion = async (competition: Competition, questionId: number, question: NewQuestion, token: string | undefined): Promise<void> => {
    await fetchApiClient(token).put(`${API_URL}/questions/${competition.code}/question/${questionId}`, {question})
        .catch((error: AxiosError) => {
            console.log(`Error editing Question(${questionId}) of Competition(${competition.code})`, question, error);
            throw error;
        });
}

export default editQuestion;
