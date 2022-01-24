class Answer {
    answerId: number;
    text: string;
    selected?: boolean;

    constructor(answerId: number, text: string, selected: boolean) {
        this.answerId = answerId;
        this.text = text;
        this.selected = selected;
    }
}

export default Answer;
