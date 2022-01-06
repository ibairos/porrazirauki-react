import UserAnswer from "model/UserAnswer";

class AllAnswersItem {
    username: string;
    userAnswers: UserAnswer[];
    points: number;

    constructor(username: string, userAnswers: UserAnswer[], points: number) {
        this.username = username;
        this.userAnswers = userAnswers;
        this.points = points;
    }
}

export default AllAnswersItem;
