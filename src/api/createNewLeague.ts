import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import { AxiosError } from "axios";
import UnauthorizedError from "api/errors/UnauthorizedError";
import NewLeague from "model/NewLeague";
import League from "model/League";


const createNewLeague = async (newLeague: NewLeague, token: string | undefined): Promise<League> => {
    const apiClient = fetchApiClient(token);

    return await apiClient.put(`${API_URL}/leagues`, {
        league: newLeague
    }).then(response => {
        return response.data;
    }).catch((error: AxiosError) => {
        console.log(`Error creating League(${newLeague.name})`, error);
        if (!!error.response && error.response.status === 403) {
            throw new UnauthorizedError();
        }
        throw error;
    });
}

export default createNewLeague;
