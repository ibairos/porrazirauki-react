class League {
    leagueId: number;
    name: string;
    members: number;
    isPrivate: boolean;

    constructor(leagueId: number, name: string, members: number, isPrivate: boolean) {
        this.leagueId = leagueId;
        this.name = name;
        this.members = members;
        this.isPrivate = isPrivate;
    }
}

export default League;
