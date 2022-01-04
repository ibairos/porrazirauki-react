import { QuestionState } from "model/QuestionState";
import Answer from "model/Answer";

class Question {
    id: number;
    state: QuestionState;
    text: string;
    answers: Answer[];
    answerId?: number;

    constructor(id: number, state: string, text: string, answers: Answer[], answerId: number) {
        this.id = id;
        this.state = QuestionState[state as keyof typeof QuestionState];
        this.text = text;
        this.answers = answers;
        this.answerId = answerId;
    }
}

export default Question;
