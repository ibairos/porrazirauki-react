class StandingsItem {
    position: number;
    user: string;
    points: number;
    value: number;
    lineupPoints: number;
    penaltyPoints: number;
    questionsPoints: number;
    answeredQuestions: boolean;

    constructor(position: number, user: string, points: number, value: number, lineupPoints: number, questionsPoints: number, penaltyPoints: number, answeredQuestions: boolean) {
        this.position = position;
        this.user = user;
        this.points = points;
        this.value = value;
        this.lineupPoints = lineupPoints;
        this.questionsPoints = questionsPoints;
        this.penaltyPoints = penaltyPoints;
        this.answeredQuestions = answeredQuestions;
    }
}

export default StandingsItem;
