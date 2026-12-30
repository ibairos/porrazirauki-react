import RiderAndSynonyms from "model/RiderAndSynonyms";
import TeamAndSynonyms from "model/TeamAndSynonyms";


export interface ListedRider {
    name: string;
    team: string;
    value: number;
}

/** What a list of riders would change in a race. */
interface RidersPreview {
    newRiders: ListedRider[];
    /** With the name, the team and the value they keep. */
    keptRiders: (ListedRider & {listedValue: number})[];
    /** With how many lineups would lose them. */
    removedRiders: (ListedRider & {lineups: number})[];
    unknownRiders: RiderAndSynonyms[];
    unknownTeams: TeamAndSynonyms[];
}

export default RidersPreview;
