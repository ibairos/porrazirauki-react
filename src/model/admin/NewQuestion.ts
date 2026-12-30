/** One to choose from. With an id, it's one that the question already had, and whoever chose it keeps it. */
export interface NewAnswer {
    answerId?: number;
    text: string;
}

/** What is sent to add a question, or to change one. */
interface NewQuestion {
    text: string;
    answers: NewAnswer[];
}

export default NewQuestion;
