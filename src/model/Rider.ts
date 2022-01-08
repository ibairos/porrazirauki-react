class Rider {
    id?: number;
    name: string;
    team: string;
    value: number;
    points?: number;
    selected?: boolean;
    ideal?: boolean;

    constructor(id: number,name: string, team: string, value: number, points: number, selected: boolean, ideal: boolean) {
        this.id = id;
        this.name = name;
        this.team = team;
        this.value = value;
        this.points = points;
        this.selected = selected;
        this.ideal = ideal;
    }
}

export default Rider;
