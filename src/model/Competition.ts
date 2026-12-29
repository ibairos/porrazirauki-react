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
    /** When it starts by itself, in Spanish time: "2027-05-08T13:00:00+02:00". */
    startsAt?: string | null;
    /** What was left for that when the server answered. */
    secondsToStart?: number | null;
    /** When lineups and questions close, on the clock of this device. */
    closesAt?: number;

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
