class Rider {
    riderId?: number;
    name: string;
    team: string;
    value: number;
    points?: number;
    country?: string;
    url?: string;
    icon?: string;
    selected?: boolean;
    ideal?: boolean;

    constructor(riderId: number, name: string, team: string, value: number, points: number, country: string,
                url: string, icon: string, selected: boolean, ideal: boolean) {
        this.riderId = riderId;
        this.name = name;
        this.team = team;
        this.value = value;
        this.points = points;
        this.country = country;
        this.url = url;
        this.icon = icon;
        this.selected = selected;
        this.ideal = ideal;
    }
}

export default Rider;
