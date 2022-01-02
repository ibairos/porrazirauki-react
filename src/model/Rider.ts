class Rider {
    id: number;
    name: string;
    team: string;
    value: number;
    points?: number;
    selected?: boolean;

    constructor(id: number,name: string, team: string, value: number, points: number, selected: boolean) {
        this.id = id;
        this.name = name;
        this.team = team;
        this.value = value;
        this.points = points;
        this.selected = selected;
    }
}

export default Rider;
