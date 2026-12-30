import {CompetitionState} from "model/CompetitionState";
import {Feature} from "model/Feature";
import {RaceKind} from "model/RaceKind";

class Competition {
    name?: string;
    year?: number;
    state?: CompetitionState;
    code?: string;
    logoUrl?: string;
    numberOfStages?: number;
    shortName?: string;
    /** The furthest one with points: 0 with the final classifications, -1 with none. */
    lastStage?: number;
    updating?: boolean;
    kind?: RaceKind;
    /** How many riders a lineup has. */
    teamSize?: number;
    /** How much they can cost together, in millions. */
    budget?: number;
    /** The ones that count for the mountain jersey, or null if nobody has said which yet. */
    mountainStages?: number[] | null;
    /** When it starts by itself, in Spanish time: "2027-05-08T13:00:00+02:00". */
    startsAt?: string | null;
    /** What was left for that when the server answered. */
    secondsToStart?: number | null;
    /** When lineups and questions close, on the clock of this device. */
    closesAt?: number;
    /** The ones it has. */
    features?: Feature[];
    /** Whether there is something to answer. */
    hasQuestions?: boolean;
    /** The last time that something changed the standings: "2027-07-14T16:13:00+00:00". */
    pointsUpdatedAt?: string | null;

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
