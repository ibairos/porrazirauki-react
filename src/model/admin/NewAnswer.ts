class NewAnswer {
    id?: number;
    text: string;
    selected?: boolean;

    constructor(id: number, text: string, selected: boolean) {
        this.id = id;
        this.text = text;
        this.selected = selected;
    }
}

export default NewAnswer;
