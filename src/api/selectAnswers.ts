import {AxiosError} from "axios";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import Competition from "model/Competition";


export interface RightAnswer {
    questionId: number;
    /** Null while it isn't known. */
    answerId: number | null;
}

/** Marks the right answers of these questions. The others stay as they are. */
const selectAnswers = async (competition: Competition, answers: RightAnswer[], token: string | undefined): Promise<void> => {
    await fetchApiClient(token).post(`${API_URL}/answers/${competition.code}`, {answers})
        .catch((error: AxiosError) => {
            console.log(`Error selecting answers for Competition(${competition.code})`, answers, error);
            throw error;
        });
}

export default selectAnswers;
