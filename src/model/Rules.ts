import {Feature} from "model/Feature";


/** What a kind of race is worth. Lists go by position, best first; 0 or an empty list means that it doesn't score. */
interface Rules {
    teamSize: number;
    /** In millions. */
    budget: number;
    /** Of each stage, or of the race if it lasts one day. */
    stage: number[];
    firstBasque: number;
    /** After each stage. */
    overall: number[];
    teamTimeTrial: number[];
    combative: number;
    finalOverall: number[];
    finalPoints: number;
    finalMountains: number;
    finalYouth: number;
    finalTeam: number;
    lastRider: number;
    question: number;
    /** The ones that a race of this kind can have. */
    features: Feature[];
    /** The ones that it has unless the admin says otherwise. */
    usualFeatures: Feature[];
}

export default Rules;
