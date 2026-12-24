import Competition from "model/Competition";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import { AxiosError } from "axios";
import UnauthorizedError from "api/errors/UnauthorizedError";


/** Returns the riders in scoring positions who aren't in the competition. */
const addPoints = async (competition: Competition, stage: number, isTTT: boolean, useAlternateSource: boolean, token: string | undefined): Promise<string[]> => {
    const apiClient = fetchApiClient(token);

    return apiClient.put<{notInCompetition: string[]}>(`${API_URL}/points/${competition.code}/${stage}`, {
        isTTT: isTTT,
        useAlternateSource: useAlternateSource,
    }).then((response) => response.data.notInCompetition).catch((error: AxiosError) => {
        console.log(`Error adding points for Competition(${competition.code}) and Stage(${stage})`, error);
        if (!!error.response && error.response.status === 403) {
            throw new UnauthorizedError();
        }
        throw error;
    })
}

export default addPoints;
