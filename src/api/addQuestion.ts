import NewQuestion from "model/admin/NewQuestion";
import Competition from "model/Competition";


const addQuestion = async (competition: Competition, question: NewQuestion): Promise<void> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.post(`${API_URL}/questions/${competition.code}`, {
        question: question
    })
    .catch((error: Error) => {
        console.log(`Error adding question to Competition(${competition})`, question, error);
        throw error;
    });
    */
    console.log(`Added question for Competition(${competition})`, question);
}

export default addQuestion;
