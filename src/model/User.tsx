class User {
    name?: string;
    email?: string;
    photo_url?: string;
    uid?: string;
    token?: string;
    method?: string;

    constructor(name: string, email: string, photo_url: string, uid: string, token: string, method: string) {
        this.name = name;
        this.email = email;
        this.photo_url = photo_url;
        this.uid = uid;
        this.token = token;
        this.method = method;
    }
}

export default User;
