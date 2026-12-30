import Competition from "model/Competition";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import {AxiosError} from "axios";
import UnauthorizedError from "api/errors/UnauthorizedError";


/** Gives a rider the points of the most combative one of a stage, and takes them from whoever had them. Null for nobody. */
const setCombative = async (competition: Competition, stage: number, riderId: number | null, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.put(`${API_URL}/combative/${competition.code}/${stage}`, {riderId})
        .catch((error: AxiosError) => {
            console.log(`Error setting the most combative rider of Competition(${competition.code}) and Stage(${stage})`, error);
            if (!!error.response && error.response.status === 403) {
                throw new UnauthorizedError();
            }
            throw error;
        });
}

export default setCombative;
