class StatsItem {
    ideal: boolean;
    name: string;
    team: string;
    country: string;
    points: number;
    value: number;
    efficiency: number;
    pickedPercentage: number;
    img: string;
    link: string;

    constructor(ideal: boolean, name: string, team: string, country: string, points: number, value: number,
                efficiency: number, pickedPercentage: number, img: string, link: string) {
        this.ideal = ideal;
        this.name = name;
        this.team = team;
        this.country = country;
        this.points = points;
        this.value = value;
        this.efficiency = efficiency;
        this.pickedPercentage = pickedPercentage;
        this.img = img;
        this.link = link;
    }
}

export default StatsItem;
