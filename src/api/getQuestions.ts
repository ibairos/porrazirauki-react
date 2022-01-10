import Competition from "model/Competition";
import League from "model/League";
import Question from "model/Question";
import { QuestionState } from "model/QuestionState";


const getQuestions = async (competition: Competition, league: League): Promise<Question[]> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    apiClient.get(`${API_URL}/questions/${competition.code}/${league.id}`)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log(`Error fetching questions for Competition(${competition.code}) and League(${league.name})`, error);
        throw error;
    });
    */
    return [
        {
            id: 1, state: QuestionState.ANSWERED, text: `¿Quién ganará el ${competition.name} 2022?`, answerId: 2, answers: [
                { id: 1, text: `Un esloveno - ${league.name}`, selected: true },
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
