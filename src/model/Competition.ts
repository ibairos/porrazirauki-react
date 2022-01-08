import { CompetitionState } from "model/CompetitionState";

class Competition {
    name?: string;
    year?: number;
    state?: CompetitionState;
    code?: string;
    logoUrl?: string; 

    constructor(name: string, year: number, state: string, code: string, logoUrl?: string) {
        this.name = name;
        this.year = year;
        this.state = CompetitionState[state as keyof typeof CompetitionState];
        this.code = code;
        this.logoUrl = logoUrl;
    }
}

export default Competition;
