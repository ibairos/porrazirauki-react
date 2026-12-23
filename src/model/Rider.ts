class Rider {
    riderId?: number;
    name: string;
    team: string;
    value: number;
    points?: number;
    country?: string;
    link?: string;
    img?: string;
    selected?: boolean;
    ideal?: boolean;
    captain?: boolean;
    /** What being the captain adds to `points`. */
    captainBonus?: number;

    constructor(riderId: number, name: string, team: string, value: number, points: number, country: string,
        link: string, img: string, selected: boolean, ideal: boolean) {
        this.riderId = riderId;
        this.name = name;
        this.team = team;
        this.value = value;
        this.points = points;
        this.country = country;
        this.link = link;
        this.img = img;
        this.selected = selected;
        this.ideal = ideal;
    }
}

export default Rider;
