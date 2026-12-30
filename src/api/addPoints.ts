import Competition from "model/Competition";
import PointsReport from "model/admin/PointsReport";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import { AxiosError } from "axios";
import UnauthorizedError from "api/errors/UnauthorizedError";


const addPoints = async (competition: Competition, stage: number, isTTT: boolean, useAlternateSource: boolean, token: string | undefined): Promise<PointsReport> => {
    const apiClient = fetchApiClient(token);

    return apiClient.put<PointsReport>(`${API_URL}/points/${competition.code}/${stage}`, {
        isTTT: isTTT,
        useAlternateSource: useAlternateSource,
    }).then((response) => response.data).catch((error: AxiosError) => {
        console.log(`Error adding points for Competition(${competition.code}) and Stage(${stage})`, error);
        if (!!error.response && error.response.status === 403) {
            throw new UnauthorizedError();
        }
        throw error;
    })
}

export default addPoints;
