import {COUNTRIES_MAP} from "common/const";


// Countries must be stored under the same full names the rest of the app uses:
// FlagIcon looks the value up in COUNTRIES_MAP to resolve a flag, and
// SetBasquenessPage compares against "Spain" / "France" / "Basque Country".
// A free-text field would let a UCI code like "SLO" through and silently break
// flag rendering, so this is a closed list.
export const COUNTRY_OPTIONS = [...COUNTRIES_MAP.keys()]
    .sort((a, b) => a.localeCompare(b))
    .map(country => ({label: country, value: country}));
