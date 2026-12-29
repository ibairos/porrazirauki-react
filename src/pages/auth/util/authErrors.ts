/** Firebase asks for at least these. */
export const MIN_PASSWORD_LENGTH = 6;

/** Leaving Google's window isn't an error. */
const NOTHING_TO_SAY = ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"];

/** What to tell the player for each of Firebase's errors, as keys of auth.json. */
const EXPLANATIONS: Record<string, string> = {
    // Which of the two depends on a setting of the project. Players who enter
    // with Google have no password, and get the same.
    "auth/wrong-password": "errors.wrong",
    "auth/invalid-credential": "errors.wrong",
    "auth/user-not-found": "errors.notFound",
    "auth/email-already-in-use": "errors.inUse",
    "auth/weak-password": "errors.weak",
    "auth/password-does-not-meet-requirements": "errors.weak",
    "auth/invalid-email": "errors.invalidEmail",
    "auth/too-many-requests": "errors.tooMany",
    "auth/network-request-failed": "errors.network",
    "auth/popup-blocked": "errors.popupBlocked",
    // The browsers that other apps open inside them.
    "auth/operation-not-supported-in-this-environment": "errors.browser",
    "auth/web-storage-unsupported": "errors.browser"
};

/** The key of the text for the player, or undefined if there is nothing to say. */
export const explainAuthError = (error: unknown): string | undefined => {
    const code = (error as {code?: string} | undefined)?.code ?? "";
    if (NOTHING_TO_SAY.includes(code)) {
        return undefined;
    }
    console.log("Error signing in with Firebase", code || error);
    return EXPLANATIONS[code] ?? "errors.unknown";
};
