/** "Mathieu VAN DER POEL" -> "M. VAN DER POEL". Surnames are stored in capitals (see parseRiderList). */
export const shortRiderName = (name: string): string => {
    const surname = name.split(" ").filter(word => word === word.toUpperCase()).join(" ");
    return surname && surname !== name ? `${name[0]}. ${surname}` : name;
};
