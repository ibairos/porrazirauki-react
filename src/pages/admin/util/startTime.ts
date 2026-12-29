/**
 * Start times as the admin types them, "2027-05-08T13:00", or as the API sends
 * them, "2027-05-08T13:00:00+02:00". Both are in Spanish time, so they are
 * compared as text, and it doesn't matter where the admin is.
 */
const COMPLETE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const nowInSpain = (): string =>
    // Swedish writes dates like that, with a space instead of the T.
    new Date().toLocaleString("sv", {timeZone: "Europe/Madrid"}).replace(" ", "T");

/** A competition without a start time is started by hand. */
export const isValidStart = (startsAt: string | null | undefined): boolean => !startsAt || COMPLETE.test(startsAt);

export const hasPassed = (startsAt: string | null | undefined): boolean =>
    !!startsAt && COMPLETE.test(startsAt) && startsAt.slice(0, 16) <= nowInSpain().slice(0, 16);

export const isToCome = (startsAt: string | null | undefined): boolean =>
    !!startsAt && COMPLETE.test(startsAt) && !hasPassed(startsAt);
