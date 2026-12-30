type Unit = "day" | "hour" | "minute" | "second";

const SECONDS_IN: [Unit, number][] = [
    ["day", 24 * 60 * 60],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1]
];

// Chrome doesn't know Basque: it would answer in the language of the device.
const BASQUE = "eu";
const BASQUE_UNITS: Record<Unit, string> = {day: "egun", hour: "h", minute: "min", second: "s"};
const BASQUE_WEEKDAYS = ["igandea", "astelehena", "asteartea", "asteazkena", "osteguna", "ostirala", "larunbata"];
const BASQUE_MONTHS = ["urtarrila", "otsaila", "martxoa", "apirila", "maiatza", "ekaina", "uztaila", "abuztua",
    "iraila", "urria", "azaroa", "abendua"];

const formatUnit = (value: number, unit: Unit, language: string): string => language === BASQUE
    ? `${value} ${BASQUE_UNITS[unit]}`
    : new Intl.NumberFormat(language, {style: "unit", unit, unitDisplay: "short"}).format(value);

/** The two biggest units that matter: "3 d 4 h", "12 min 30 s", "5 s". */
export const formatTimeLeft = (milliseconds: number, language: string): string => {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const biggest = SECONDS_IN.findIndex(([, size]) => seconds >= size);
    if (biggest < 0) {
        return formatUnit(0, "second", language);
    }
    const [[unit, size], next] = SECONDS_IN.slice(biggest);
    const rest = next ? Math.floor(seconds % size / next[1]) : 0;
    return [
        formatUnit(Math.floor(seconds / size), unit, language),
        ...(rest ? [formatUnit(rest, next[0], language)] : [])
    ].join(" ");
};

/** "13:00", where the player is. Hours are written the same way in Basque and in Spanish. */
export const formatTimeOfDay = (time: number, language: string): string => (
    new Date(time).toLocaleTimeString(language === BASQUE ? "es" : language, {timeStyle: "short"})
);

export const isToday = (time: number): boolean => new Date(time).toDateString() === new Date().toDateString();

/** "sábado, 8 de mayo, 13:00", where the player is. */
export const formatDateTime = (time: number, language: string): string => {
    const date = new Date(time);
    const day = language === BASQUE
        ? `${BASQUE_WEEKDAYS[date.getDay()]}, ${BASQUE_MONTHS[date.getMonth()]}ren ${date.getDate()}a`
        : date.toLocaleDateString(language, {weekday: "long", day: "numeric", month: "long"});
    return `${day}, ${formatTimeOfDay(time, language)}`;
};
