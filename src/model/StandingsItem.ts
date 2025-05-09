class StandingsItem {
    position: number;
    user: string;
    points: number;
    value: number;
    lineupPoints: number;
    questionsPoints: number;
    answeredQuestions: boolean;

    constructor(position: number, user: string, points: number, value: number, lineupPoints: number, questionsPoints: number, answeredQuestions: boolean) {
        this.position = position;
        this.user = user;
        this.points = points;
        this.value = value;
        this.lineupPoints = lineupPoints;
        this.questionsPoints = questionsPoints;
        this.answeredQuestions = answeredQuestions;
    }
}

export default StandingsItem;
