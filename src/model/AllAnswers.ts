import AllAnswersItem from "model/AllAnswersItem";
import Question from "model/Question";

class AllAnswers {
    questions: Question[];
    answers: AllAnswersItem[];

    constructor(questions: Question[], answers: AllAnswersItem[]) {
        this.questions = questions;
        this.answers = answers;
    }
}

export default AllAnswers;
