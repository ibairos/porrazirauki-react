import Competition from "model/Competition";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import {AxiosError} from "axios";
import UnauthorizedError from "api/errors/UnauthorizedError";


/** The most combative rider of each stage with points, or null where there is none. */
const getCombative = async (competition: Competition, token: string | undefined): Promise<{stage: number, riderId: number | null}[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<{stage: number, riderId: number | null}[]>(`${API_URL}/combative/${competition.code}`)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError) => {
            console.log(`Error fetching the most combative riders of Competition(${competition.code})`, error);
            if (!!error.response && error.response.status === 403) {
                throw new UnauthorizedError();
            }
            throw error;
        });
}

export default getCombative;
