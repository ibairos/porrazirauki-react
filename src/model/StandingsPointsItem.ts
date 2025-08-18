class StandingsPointsItem {
    totalPoints: number;
    lineupPoints: number;
    questionsPoints: number;
    answeredQuestions: boolean;

    constructor(totalPoints: number, lineupPoints: number, questionsPoints: number, answeredQuestions: boolean) {
        this.totalPoints = totalPoints;
        this.lineupPoints = lineupPoints;
        this.questionsPoints = questionsPoints;
        this.answeredQuestions = answeredQuestions;
    }
}

export default StandingsPointsItem;
