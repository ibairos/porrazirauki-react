/** Every text is in the four languages, with the same gaps to fill in. */
type Texts = {[key: string]: string | Texts};

const files = import.meta.glob<Texts>("./resources/*/*.json", {eager: true, import: "default"});

/** Every text by its whole key, whose "one" and "other" are the same one: some languages need just one of them. */
const flatten = (texts: Texts, prefix = ""): [string, string][] => Object.entries(texts).flatMap(([key, value]) => (
    typeof value === "string" ? [[prefix + key.replace(/_(one|other)$/, ""), value] as [string, string]] : flatten(value, `${prefix}${key}.`)
));
/** The values that a text is given, and the tags of its links. */
const gaps = (text: string) => [...new Set(text.match(/{{\w+}}|<\/?\d+>/g))].filter(gap => gap !== "{{count}}").sort();
const describeTexts = (language: string) => Object.fromEntries(Object.entries(files)
    .filter(([path]) => path.startsWith(`./resources/${language}/`))
    .flatMap(([path, texts]) => flatten(texts, `${path.split("/").pop()?.replace(".json", "")}:`))
    .map(([key, text]) => [key, gaps(text)]));

test.each(["eu", "ca", "en"])("%s has the same texts as Spanish", language => {
    const spanish = describeTexts("es");
    expect(Object.keys(spanish).length).toBeGreaterThan(300);
    expect(describeTexts(language)).toEqual(spanish);
});

test("no text is empty", () => {
    const empty = Object.entries(files).flatMap(([path, texts]) => (
        flatten(texts).filter(([, text]) => !text.trim()).map(([key]) => `${path} ${key}`)
    ));
    expect(empty).toEqual([]);
});
