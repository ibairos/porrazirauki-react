import Rider from "model/Rider";


export interface RiderList {
    riders: Rider[];
    /** The rows that look like a rider and can't be read. */
    unreadable: string[];
}

/** Some browsers put each cell of a row in its own line, after a tab. */
const CELL_IN_ITS_LINE = /\r?\n\t(?=[^\t\n]*(?:\n|$))/g;
/** "Pogačar, Tadej", "60 mls." and the team, in columns. Before and after them there can be others, but in the same line. */
const RIDER = /([^\t\n]+?), +([^\t\n]+?)[^\S\n]*\t[^\S\n]*(\d+(?:[.,]\d+)?)(?!\d)[^\t\n]*\t[^\S\n]*(\S[^\t\n]*)/g;
const READ = "\0";

const looksLikeARider = (row: string): boolean => {
    const words = row.split("\t").filter(cell => /\p{L}/u.test(cell));
    return /\p{L}, .*[\t\d]/u.test(row) || (words.length > 1 && /\d/.test(row));
};

/** Reads a table copied from the page with the values. */
const parseRiderList = (text: string): RiderList => {
    const riders: Rider[] = [];
    const rest = text.replace(CELL_IN_ITS_LINE, "\t").replace(RIDER, (row, lastName, firstName, digits, team) => {
        const value = parseFloat(digits.replace(",", "."));
        if (!value) {
            return row;
        }
        riders.push({name: `${firstName} ${lastName.trim().toUpperCase()}`, value, team: team.trim()});
        return READ;
    });

    return {
        riders,
        unreadable: rest.split("\n")
            .filter(row => !row.includes(READ) && looksLikeARider(row))
            .map(row => row.replace(/\s+/g, " ").trim())
    };
};

export default parseRiderList;
