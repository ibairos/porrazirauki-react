import {AxiosError} from "axios";
import {API_URL} from "common/const";
import {fetchApiClient} from "common/fetchApiClient";
import Competition from "model/Competition";
import AdminQuestion from "model/admin/AdminQuestion";


/** The questions of a race, whatever the league. */
const getAdminQuestions = async (competition: Competition, token: string | undefined): Promise<AdminQuestion[]> => {
    return await fetchApiClient(token).get<AdminQuestion[]>(`${API_URL}/questions/${competition.code}`)
        .then(response => response.data)
        .catch((error: AxiosError) => {
            console.log(`Error fetching the questions of Competition(${competition.code})`, error);
            throw error;
        });
}

export default getAdminQuestions;
