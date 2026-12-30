import Question from "model/Question";


interface AdminQuestion extends Question {
    /** By players of any league. What they chose isn't known until the start, not even here. */
    timesAnswered: number;
}

export default AdminQuestion;
