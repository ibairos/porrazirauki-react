class Rider {
    riderId?: number;
    name: string;
    team: string;
    value: number;
    points?: number;
    selected?: boolean;
    ideal?: boolean;

    constructor(riderId: number, name: string, team: string, value: number, points: number, selected: boolean, ideal: boolean) {
        this.riderId = riderId;
        this.name = name;
        this.team = team;
        this.value = value;
        this.points = points;
        this.selected = selected;
        this.ideal = ideal;
    }
}

export default Rider;
