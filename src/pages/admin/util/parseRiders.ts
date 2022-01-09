import Rider from "model/Rider";
import removeSpecialChars from "pages/admin/util/removeSpecialChars";


const parseRiders = (ridersText: string): Rider[] => {
    const cleanInput = removeSpecialChars(ridersText);
    const separatedRiders = cleanInput.split("\t\t").slice(1).map(riderTxtItem =>
        riderTxtItem.split("\r\n")[0].split("\t")).map(text => text.map(r => r.split("\n")[0]));

    return separatedRiders.map(rider => {
        const split_name = rider[0].split(", ");
        return {
            name: `${split_name[1]} ${split_name[0].toUpperCase()}`,
            value: parseFloat(rider[1].split(" ")[0]),
            team: rider[2],
        };
    });
}

export default parseRiders;
