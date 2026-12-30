// Letters of their own, not another one with an accent: normalize() leaves them alone.
const LETTERS: Record<string, string> = {"ł": "l", "ø": "o", "đ": "d", "ı": "i", "æ": "ae", "ß": "ss"};

/**
 * In lower case and as it would be written with a plain keyboard: "Søren WÆRENSKJOLD" is "soren waerenskjold".
 * Without apostrophes, since phones write another one: "Ben O'CONNOR" is "ben oconnor".
 */
const removeSpecialChars = (text: string): string => (
    text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/[łøđıæß]/g, letter => LETTERS[letter])
);

export default removeSpecialChars;
