class NewAnswer {
    answerId?: number;
    text: string;
    selected?: boolean;

    constructor(id: number, text: string, selected: boolean) {
        this.answerId = id;
        this.text = text;
        this.selected = selected;
    }
}

export default NewAnswer;
