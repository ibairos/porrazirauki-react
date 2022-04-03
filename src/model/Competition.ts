import {CompetitionState} from "model/CompetitionState";

class Competition {
    name?: string;
    year?: number;
    state?: CompetitionState;
    code?: string;
    logoUrl?: string;
    numberOfStages?: number;
    shortName?: string;
    lastStage?: number;
    updating?: boolean;

    constructor(name: string, year: number, state: string, code: string, logoUrl?: string, numberOfStages?: number,
                shortName?: string, lastStage?: number, updating?: boolean) {
        this.name = name;
        this.year = year;
        this.state = CompetitionState[state as keyof typeof CompetitionState];
        this.code = code;
        this.logoUrl = logoUrl;
        this.numberOfStages = numberOfStages;
        this.shortName = shortName;
        this.lastStage = lastStage;
        this.updating = updating;
    }

}

export default Competition;
