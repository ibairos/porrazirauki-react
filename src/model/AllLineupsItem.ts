import Rider from "model/Rider";

class AllLineupsItem {
    /** Tells players with the same name apart. The same as in StandingsItem. */
    membershipId?: number;
    username: string;
    riders: Rider[];
    points: number;

    constructor(username: string, riders: Rider[], points: number) {
        this.username = username;
        this.riders = riders;
        this.points = points;
    }
}

export default AllLineupsItem;
