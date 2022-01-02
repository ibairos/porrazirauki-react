import Rider from "model/Rider";

class AllLineupsItem {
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
