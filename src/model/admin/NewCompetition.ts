import {Feature} from "model/Feature";
import {RaceKind} from "model/RaceKind";

class NewCompetition {
    name?: string;
    year?: number;
    code?: string;
    logoUrl?: string;
    numberOfStages?: number;
    shortName?: string;
    kind?: RaceKind;
    /** In Spanish time: "2027-05-08T13:00". Without it, it's started by hand. */
    startsAt?: string | null;
    /** Without them, the usual ones of its kind. */
    features?: Feature[];

    constructor(name?: string, year?: number, code?: string, logoUrl?: string, numberOfStages?: number, shortName?: string) {
        this.name = name;
        this.year = year;
        this.code = code;
        this.logoUrl = logoUrl;
        this.numberOfStages = numberOfStages;
        this.shortName = shortName;
    }
}

export default NewCompetition;
