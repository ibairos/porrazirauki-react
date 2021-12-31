import { CompetitionState } from "src/model/CompetitionState";

class Competition {
    name: string;
    year: number;
    state: CompetitionState;
    code: string;

    constructor(name: string, year: number, state: string, code: string) {
        this.name = name;
        this.year = year;
        this.state = CompetitionState[state as keyof typeof CompetitionState];
        this.code = code;
    }
}

export default Competition;
