class League {
    leagueId: number;
    name: string;
    members: number;
    isPrivate: boolean;
    password?: string;

    constructor(leagueId: number, name: string, members: number, isPrivate: boolean, password: string) {
        this.leagueId = leagueId;
        this.name = name;
        this.members = members;
        this.isPrivate = isPrivate;
        this.password = password;
    }
}

export default League;
