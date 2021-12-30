import { getDatabase, ref, set } from "firebase/database";
import firebase from 'firebase/compat/app';


interface DBUser { 
    uid: string;
    displayName: string;
    email: string;
    photoURL: string;
}

export const setFirebaseUser = (user: firebase.User, token: string, isNewUser: boolean, providerId: string): void => {
    const db = getDatabase();
    set(ref(db, "/users/" + user.uid), {
        name: user.displayName,
        email: user.email,
        photo_url: user.photoURL,
        uid: user.uid,
        token: token,
        isNewUser: isNewUser,
        method: providerId
    }).catch((error: Error) => {
        console.error("SetToken error: ", error);
    });
}
