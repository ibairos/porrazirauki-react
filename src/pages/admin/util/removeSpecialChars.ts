// Normalize accents and diacritics to their ASCII base form, then handle the
// handful of Latin-extended letters that NFD leaves alone (they're single
// codepoints, not base+combining). Previously this used a hand-maintained
// parallel pair of strings which silently skipped whatever wasn't in the list.
const extraMap: Record<string, string> = {
    "ł": "l",
    "Ł": "L",
    "ø": "o",
    "Ø": "O",
    "ñ": "n",
    "Ñ": "N",
};

const removeSpecialChars = (text: string): string => {
    let out = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (const [from, to] of Object.entries(extraMap)) {
        out = out.split(from).join(to);
    }
    return out.toLowerCase();
};

export default removeSpecialChars;
