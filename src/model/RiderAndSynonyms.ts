import RiderSynonym from "model/RiderSynonym";

class RiderAndSynonyms {
    riderName: string;
    synonyms: RiderSynonym[];

    constructor(riderName: string, synonyms: RiderSynonym[]) {
        this.riderName = riderName;
        this.synonyms = synonyms;
    }
}

export default RiderAndSynonyms;
