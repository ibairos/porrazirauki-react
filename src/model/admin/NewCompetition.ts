class NewCompetition {
    name?: string;
    year?: number;
    code?: string;
    logoUrl?: string;
    numberOfStages?: number;
    shortName?: string;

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
