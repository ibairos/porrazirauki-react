import { QuestionState } from "model/QuestionState";
import NewAnswer from "model/admin/NewAnswer";


class NewQuestion {
    id?: number;
    state?: QuestionState;
    text?: string;
    answers?: NewAnswer[];
    answerId?: number;

    constructor(id: number, state: string, text: string, answers: NewAnswer[], answerId: number) {
        this.id = id;
        this.state = QuestionState[state as keyof typeof QuestionState];
        this.text = text;
        this.answers = answers;
        this.answerId = answerId;
    }
}

export default NewQuestion;
