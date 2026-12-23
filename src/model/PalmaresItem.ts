/** How a player did in a finished competition. Players with the same points share the position. */
export interface PalmaresResult {
    competitionCode: string;
    position: number;
    points: number;
}

class PalmaresItem {
    position: number;
    user: string;
    points: number;
    results: PalmaresResult[];

    constructor(position: number, user: string, points: number, results: PalmaresResult[]) {
        this.position = position;
        this.user = user;
        this.points = points;
        this.results = results;
    }
}

export default PalmaresItem;
