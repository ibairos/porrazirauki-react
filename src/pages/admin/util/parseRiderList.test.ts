/** The table with the riders and their values, copied from another page. */
import parseRiderList from "pages/admin/util/parseRiderList";


const POGACAR = {name: "Tadej POGAČAR", value: 60, team: "UAE Team Emirates - XRG"};
const VAN_DER_POEL = {name: "Mathieu VAN DER POEL", value: 24.2, team: "Alpecin-Premier Tech"};

test.each([
    ["as the page gives it", "\t\tPogačar, Tadej\t60 mls.\tUAE Team Emirates - XRG\n\t\tVan der Poel, Mathieu\t24.2 mls.\tAlpecin-Premier Tech\n"],
    ["with the line breaks of Windows", "\t\tPogačar, Tadej\t60 mls.\tUAE Team Emirates - XRG\r\n\t\tVan der Poel, Mathieu\t24.2 mls.\tAlpecin-Premier Tech\r\n"],
    ["with a header, numbers and more columns", "\t\tCiclista\tValor\tEquipo\tPuntos\tPaís\n1\t\tPogačar, Tadej\t60 mls.\tUAE Team Emirates - XRG\t100 pts.\tEslovenia\n2\t\tVan der Poel, Mathieu\t24.2 mls.\tAlpecin-Premier Tech\t0 pts.\tPaíses Bajos\n"],
    ["with one column after the other, and no empty ones before", "Pogačar, Tadej\t60\tUAE Team Emirates - XRG\nVan der Poel, Mathieu\t24.2\tAlpecin-Premier Tech"],
    ["with a line break in every cell", "\t\tPogačar, Tadej\n\t60 mls.\n\tUAE Team Emirates - XRG\n\t\tVan der Poel, Mathieu\n\t24.2 mls.\n\tAlpecin-Premier Tech\n"],
    ["with a comma for the decimals, and spaces around", "\t\t Pogačar, Tadej \t 60 mls. \t UAE Team Emirates - XRG \n\t\tVan der Poel,  Mathieu\t24,2 mls.\tAlpecin-Premier Tech"]
])("reads the list %s", (_, text) => {
    expect(parseRiderList(text)).toEqual({riders: [POGACAR, VAN_DER_POEL], unreadable: []});
});

test.each([
    ["without a price", "\t\tAyuso, Juan\t\tLidl - Trek", "Ayuso, Juan Lidl - Trek"],
    ["with a price of zero", "\t\tAyuso, Juan\t0 mls.\tLidl - Trek", "Ayuso, Juan 0 mls. Lidl - Trek"],
    ["without a team", "\t\tAyuso, Juan\t20 mls.\t", "Ayuso, Juan 20 mls."],
    ["without a team, not even empty", "\t\tAyuso, Juan\t20 mls.", "Ayuso, Juan 20 mls."],
    ["with only a name", "\t\tAyuso, Juan\t\t", "Ayuso, Juan"],
    ["with a single name", "\t\tAyuso\t20 mls.\tLidl - Trek", "Ayuso 20 mls. Lidl - Trek"],
    ["without a team, in a list with a line break in every cell", "\t\tAyuso, Juan\n\t20 mls.\n\t", "Ayuso, Juan 20 mls."]
])("says which rows can't be read: %s", (_, row, shown) => {
    // Nobody takes the price or the team of the next one, however it starts.
    ["\t\t", "3\t\t"].forEach(start => {
        const text = `\t\tPogačar, Tadej\t60 mls.\tUAE Team Emirates - XRG\n${row}\n${start}Van der Poel, Mathieu\t24.2 mls.\tAlpecin-Premier Tech\n`;
        [text, text.replaceAll("\n", "\r\n")].forEach(pasted => {
            const {riders, unreadable} = parseRiderList(pasted);
            expect(riders).toEqual([POGACAR, VAN_DER_POEL]);
            expect(unreadable.join(" ")).toBe(shown);
        });
    });
});

test("what is around the table doesn't count as rows", () => {
    const text = "Hola, Ibai\nCiclistas\tEquipos\n\n\t\tPogačar, Tadej\t60 mls.\tUAE Team Emirates - XRG\n184 ciclistas\nPágina 1 de 1\n";
    expect(parseRiderList(text)).toEqual({riders: [POGACAR], unreadable: []});
});

test.each(["", " \n ", "Pega aquí la lista"])("there may be nothing to read: %j", text => {
    expect(parseRiderList(text)).toEqual({riders: [], unreadable: []});
});
