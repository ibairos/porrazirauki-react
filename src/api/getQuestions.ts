import Competition from "model/Competition";
import Question from "model/Question";
import { QuestionState } from "model/QuestionState";


const getQuestions = async (competition: Competition): Promise<Question[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/questions/${competition.code}`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log("Error fetching questions for", competition, error);
        throw error;
    });
    */
    return [
        {
            id: 1, state: QuestionState.ANSWERED, text: `¿Quién ganará el ${competition.name} 2022?`, answerId: 2, answers: [
                { id: 1, text: "Un esloveno", selected: true },
                { id: 2, text: "Un INEOS" },
                { id: 3, text: "Otro" }
            ]
        },
        {
            id: 2, state: QuestionState.NOT_ANSWERED, text: "¿Quién ganará el maillot de la regularidad?", answers: [
                { id: 4, text: "Caleb Ewan", selected: true },
                { id: 5, text: "Fabio Jakobsen" },
                { id: 6, text: "Otro" }
            ]
        },
    ];
}

export default getQuestions;
