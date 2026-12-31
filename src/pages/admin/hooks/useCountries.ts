import {useMemo} from "react";
import {useTranslation} from "react-i18next";
import {SelectProps} from "@cloudscape-design/components/select";
import {COUNTRIES_MAP} from "common/const";
import {resolveSupportedLanguage} from "i18n/languagePicker";


/** The one that isn't in any standard. */
const BASQUE_COUNTRY = "Basque Country";

/** Some have two names in the map. The last one is the one that riders are saved with. */
const COUNTRIES = [...new Map([...COUNTRIES_MAP].map(([country, code]) => [code, country])).values()];

interface Countries {
    /** Of a country as it's saved, which is in English: "Spain" is "España". */
    getCountryName: (country: string) => string;
    /** Every country, by its name. The value is what is saved, which is also how its flag is found. */
    countryOptions: SelectProps.Option[];
}

/** The countries in the language of the user. */
const useCountries = (): Countries => {

    const {t, i18n} = useTranslation("admin");
    const language = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language);

    return useMemo(() => {
        // Chrome doesn't know Basque, so then they are in Spanish.
        const names = new Intl.DisplayNames([language, "es"], {type: "region"});
        const getCountryName = (country: string): string => {
            if (country === BASQUE_COUNTRY) {
                return t("countries.basqueCountry");
            }
            // Those of a part of a country, like "gb-eng", have no name there.
            const code = COUNTRIES_MAP.get(country);
            return (code?.length === 2 && names.of(code.toUpperCase())) || country;
        };
        return {
            getCountryName,
            countryOptions: COUNTRIES
                .map(country => ({value: country, label: getCountryName(country)}))
                .sort((a, b) => a.label.localeCompare(b.label, language))
        };
    }, [language, t]);
};

export default useCountries;
