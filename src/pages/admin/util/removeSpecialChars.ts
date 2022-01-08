const specialChars = "śýãńòøöîšüçčžłëäņáàéèíìóòúù";
const replaceChars = "syanoooisucczleanaaeeiioouu";


interface Translations {
    from: string;
    to: string;
}

const getTranslations = (): Translations[] => {
    return specialChars.split("").map((value, index) => ({
        from: value,
        to: replaceChars[index]
    }));
}

const removeSpecialChars = (text: string): string => {
    let returnValue = text;

    getTranslations().forEach(translation => {
        returnValue = returnValue.replaceAll(translation.from, translation.to);
    });

    return returnValue;
}

export default removeSpecialChars;
