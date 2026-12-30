/** Where a player was after each of the stages in `StageStandings.stages`. */
export interface PlayerProgress {
    membershipId: number;
    user: string;
    /** Whether it's the player who is looking. */
    mine: boolean;
    positions: number[];
    /** The total so far. What a stage added is the difference with the one before. */
    points: number[];
}

/** By membershipId. Null if nobody has points for it yet. */
export interface Jerseys {
    leader: number | null;
    /** Who does best day after day. */
    green: number | null;
    /** Who has the most points in the mountain stages. */
    mountain: number | null;
}

/** Of the last stage with points, without counting the end of the race. */
export interface DayWinner {
    stage: number;
    points: number;
    /** More than one if they tied. */
    membershipIds: number[];
}

interface StageStandings {
    /** The ones with points. Number 0, the last one, is the end of the race: final classifications and questions. */
    stages: number[];
    /** In the order of the standings. */
    players: PlayerProgress[];
    /** Null in a race of one day. */
    jerseys: Jerseys | null;
    /** Null in a race of one day, or while nobody has points. */
    dayWinner: DayWinner | null;
}

export default StageStandings;
