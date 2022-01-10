import AllAnswers from "model/AllAnswers";
import Competition from "model/Competition";
import League from "model/League";
import { QuestionState } from "model/QuestionState";


const getAnswers = async (competition: Competition, league: League): Promise<AllAnswers> => {
    // TODO uncomment when API working
    /*
    const apiClient = fetchApiClient();

    const url = "${API_URL}/answers/${competition.code}/${league.id}"; 

    apiClient.get(url)
    .then(response => {
        return response.data;
    })
    .catch((error: Error) => {
        console.log(`Error fetching answers for Competition(${competition.code}) in League(${league.name})`, error);
        throw error;
    });
    */
    return {
        questions: [
            {
                id: 1, state: QuestionState.ANSWERED, text: `¿Quién ganará el ${competition.name} 2022?`, answerId: 1, answers: [
                    { id: 1, text: "Un esloveno" },
                    { id: 2, text: "Un INEOS" },
                    { id: 3, text: "Otro" }
                ]
            },
            {
                id: 2, state: QuestionState.NOT_ANSWERED, text: "¿Quién ganará el maillot de la regularidad?", answerId: 5, answers: [
                    { id: 4, text: "Caleb Ewan" },
                    { id: 5, text: "Fabio Jakobsen" },
                    { id: 6, text: "Otro" }
                ]
            },
        ],
        answers: [
        {
            username: `Ibai 1 - ${league.name}`, points: 3445, userAnswers: [
                {
                    questionId: 1,
                    answerId: 1
                },
                {
                    questionId: 2,
                    answerId: 6
                }
            ]
        },
        {
            username: "Ibai 2", points: 975, userAnswers: [
                {
                    questionId: 1,
                    answerId: 2
                },
                {
                    questionId: 2,
                    answerId: 5
                }
            ]
        },
        {
            username: "Ibai 3", points: 333, userAnswers: [
                {
                    questionId: 1,
                    answerId: 3
                },
                {
                    questionId: 2,
                    answerId: 4
                }
            ]
        },
        {
            username: "Ibai 4", points: 222, userAnswers: [
                {
                    questionId: 1,
                    answerId: 1
                },
                {
                    questionId: 2,
                    answerId: 4
                }
            ]
        },
        {
            username: "Ibai 5", points: 11, userAnswers: [
                {
                    questionId: 1,
                    answerId: 3
                },
                {
                    questionId: 2,
                    answerId: 6
                }
            ]
        }
    ]};
}

export default getAnswers;
