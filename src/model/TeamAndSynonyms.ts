import TeamSynonym from "model/TeamSynonym";

class TeamAndSynonyms {
    teamName: string;
    synonyms: TeamSynonym[];

    constructor(riderName: string, synonyms: TeamSynonym[]) {
        this.teamName = riderName;
        this.synonyms = synonyms;
    }
}

export default TeamAndSynonyms;
