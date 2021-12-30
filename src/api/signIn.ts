import { API_URL } from "src/common/const";
import User from "src/model/User";
const axios = require('axios').default;


const signIn = async (user: User, previousToken: string): Promise<void> => {
    axios.post(`${API_URL}/auth/signin`, {
        user: user
    }).catch(function (error: Error) {
        console.log(error);
    });
}

export default signIn;
