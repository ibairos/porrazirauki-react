class StatsItem {
    ideal: boolean;
    name: string;
    team: string;
    points: number;
    value: number;
    efficiency: number;
    pickedPercentage: number;

    constructor(ideal: boolean, name: string, team: string, points: number, value: number, efficiency: number, pickedPercentage: number) {
        this.ideal = ideal;
        this.name = name;
        this.team = team;
        this.points = points;
        this.value = value;
        this.efficiency = efficiency;
        this.pickedPercentage = pickedPercentage;
    }
}

export default StatsItem;
