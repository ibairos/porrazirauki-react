import {fetchApiClient} from "common/fetchApiClient";
import {API_URL} from "common/const";
import { AxiosError } from "axios";
import UnauthorizedError from "api/errors/UnauthorizedError";
import User from "model/User";


const resetToken = async (user: User, token: string | undefined): Promise<void> => {
    const apiClient = fetchApiClient(token);

    await apiClient.get(`${API_URL}/reset_token/${user.uid}`)
    .catch((error: AxiosError) => {
        console.log(`Error resetting token for User(${user.uid})`, error);
        if (!!error.response && error.response.status === 403) {
            throw new UnauthorizedError();
        }
        throw error;
    });
}

export default resetToken;
