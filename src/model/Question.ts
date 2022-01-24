import { QuestionState } from "model/QuestionState";
import Answer from "model/Answer";

class Question {
    questionId: number;
    state: QuestionState;
    text: string;
    answers: Answer[];
    answerId?: number;

    constructor(questionId: number, state: string, text: string, answers: Answer[], answerId: number) {
        this.questionId = questionId;
        this.state = QuestionState[state as keyof typeof QuestionState];
        this.text = text;
        this.answers = answers;
        this.answerId = answerId;
    }
}

export default Question;
