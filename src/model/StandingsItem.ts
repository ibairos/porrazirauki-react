class StandingsItem {
    position: number;
    user: string;
    points: number;
    value: number;
    lineupPoints: number;
    /** The part of `lineupPoints` that comes from having a captain. */
    captainBonus?: number;
    penaltyPoints: number;
    questionsPoints: number;
    answeredQuestions: boolean;
    completeLineup: boolean;

    constructor(position: number, user: string, points: number, value: number, lineupPoints: number, questionsPoints: number, penaltyPoints: number, answeredQuestions: boolean, completeLineup: boolean) {
        this.position = position;
        this.user = user;
        this.points = points;
        this.value = value;
        this.lineupPoints = lineupPoints;
        this.questionsPoints = questionsPoints;
        this.penaltyPoints = penaltyPoints;
        this.answeredQuestions = answeredQuestions;
        this.completeLineup = completeLineup;
    }
}

export default StandingsItem;
