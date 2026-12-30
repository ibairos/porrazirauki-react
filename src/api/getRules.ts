import {RaceKind} from "model/RaceKind";
import Rules from "model/Rules";
import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import {AxiosError} from "axios";


/** It needs no account. */
const getRules = async (): Promise<Record<RaceKind, Rules>> => {
    const apiClient = fetchApiClient(undefined);

    return await apiClient.get<Record<RaceKind, Rules>>(`${API_URL}/rules`)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError) => {
            console.log("Error fetching the rules", error);
            throw error;
        });
}

export default getRules;
