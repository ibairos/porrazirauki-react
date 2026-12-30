import League from "model/League";
import PalmaresItem from "model/PalmaresItem";
import {RaceKind} from "model/RaceKind";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import UnauthorizedError from "api/errors/UnauthorizedError";
import {AxiosError} from "axios";


/** Of every race together if there is no kind. */
const getPalmares = async (league: League, kind: RaceKind | undefined, token: string | undefined): Promise<PalmaresItem[]> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.get<PalmaresItem[]>(`${API_URL}/palmares/${league.leagueId}`, {params: {kind}})
        .then(response => {
            return response.data;
        }).catch((error: AxiosError) => {
            console.log(`Error fetching palmares for League(${league.leagueId})`, error);
            if (!!error.response && error.response.status === 403) {
                throw new UnauthorizedError();
            }
            throw error;
        });
}

export default getPalmares;
