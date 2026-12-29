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

interface StageStandings {
    /** The ones with points. Number 0, the last one, is the end of the race: final classifications and questions. */
    stages: number[];
    /** In the order of the standings. */
    players: PlayerProgress[];
}

export default StageStandings;
