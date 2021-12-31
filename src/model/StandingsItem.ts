class StandingsItem {
    position: number;
    user: string;
    points: number;
    value: number;

    constructor(position: number, user: string, points: number, value: number) {
        this.position = position;
        this.user = user;
        this.points = points;
        this.value = value;
    }
}

export default StandingsItem;
