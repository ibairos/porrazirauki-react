import {AxiosError} from "axios";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import Competition from "model/Competition";


/** Adds the questions of another race, except the ones it already has. Returns how many. */
const copyQuestions = async (competition: Competition, source: Competition, token: string | undefined): Promise<number> => {
    return await fetchApiClient(token).post<{copied: number}>(`${API_URL}/questions/${competition.code}/copy`, {from: source.code})
        .then(response => response.data.copied)
        .catch((error: AxiosError) => {
            console.log(`Error copying the questions of Competition(${source.code}) to Competition(${competition.code})`, error);
            throw error;
        });
}

export default copyQuestions;
