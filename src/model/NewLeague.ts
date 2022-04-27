class NewLeague {
    name?: string;
    isPrivate?: boolean;
    password?: string;

    constructor(name: string, isPrivate: boolean, password: string) {
        this.name = name;
        this.isPrivate = isPrivate;
        this.password = password;
    }
}

export default NewLeague;
