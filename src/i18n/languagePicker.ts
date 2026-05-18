import type {TFunction, i18n as I18n} from "i18next";
import type {ButtonDropdownProps} from "@awsui/components-react/button-dropdown";
import type {TopNavigationProps} from "@awsui/components-react/top-navigation";
import {SUPPORTED_LANGUAGES, SupportedLanguage} from "i18n";


// Material Design "globe" / "language" icon, embedded as a data URL so the
// trigger stays language-agnostic (no flag) and renders identically on every
// browser. currentColor inherits the TopNavigation foreground color so it
// adapts to dark mode automatically.
const LANGUAGE_ICON_SVG: string =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" +
            "<circle cx='12' cy='12' r='10'/>" +
            "<path d='M2 12h20'/>" +
            "<path d='M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'/>" +
        "</svg>"
    );

// Inline base64 of the Ikurriña used by FlagIcon.tsx — the Basque flag isn't
// served by flagcdn.com, so we embed it directly to keep parity with the rest
// of the app.
const BASQUE_FLAG_PNG: string =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAMAAAAoLQ9TAAAABGdBTUEAALGPC/xhBQAAACBjSFJN" +
    "AAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAXVBMVEX////jVVXWaT3/TFT6" +
    "mJ7fYECmiyB5qwTDdjH+S1X/S1X4wMP5T1GwgyV0rgGUlxTqWkjfYkCJnw14qwO/eC79TFT7TlO1" +
    "gCh1rQGRmhLxxb/wx77V2q7p7t7///+kJPq7AAAAB3RSTlMACVBAYQjpiXZdpQAAAAFiS0dEAIgF" +
    "HUgAAAAJcEhZcwAAAG8AAABvAfGi3EMAAAAHdElNRQfmAx8UAiRWCeLZAAAAZklEQVQY04WOSRKA" +
    "IAwEo6JIAgKyuID//6aoxxzsQ5apymQAfun64UGIt/UjTHJWiEjUiprlBNos1n2Cs4vRgOjXEBNR" +
    "imH1iE3AvO3HeR77ltsC9FDqddXyjlxgJ8yUvWXBWPRfbhN/CY1DW8f/AAAAJXRFWHRkYXRlOmNy" +
    "ZWF0ZQAyMDIyLTAzLTMxVDIwOjAyOjM2KzAwOjAwdKzFhwAAACV0RVh0ZGF0ZTptb2RpZnkAMjAy" +
    "Mi0wMy0zMVQyMDowMjozNiswMDowMAXxfTsAAAAZdEVYdFNvZnR3YXJlAHd3dy5pbmtzY2FwZS5v" +
    "cmeb7jwaAAAAAElFTkSuQmCC";

// Catalan: flagcdn.com serves the Senyera under the ISO 3166-2 subdivision
// code es-ct. English is represented with the GB flag, since flagcdn has no
// "language" endpoint and showing the country we'd most associate with the
// language is the convention here.
const FLAG_URL_BY_LANGUAGE: Record<SupportedLanguage, string> = {
    es: "https://flagcdn.com/40x30/es.png",
    en: "https://flagcdn.com/40x30/gb.png",
    eu: BASQUE_FLAG_PNG,
    ca: "https://flagcdn.com/40x30/es-ct.png",
};

export const getFlagUrlForLanguage = (code: SupportedLanguage): string =>
    FLAG_URL_BY_LANGUAGE[code];

export const resolveSupportedLanguage = (raw: string | undefined): SupportedLanguage => {
    if (!raw) return "es";
    const base = raw.split("-")[0] as SupportedLanguage;
    return (SUPPORTED_LANGUAGES as readonly string[]).includes(base) ? base : "es";
};

/**
 * Build the "languages" menu-dropdown utility for the top navigation bar.
 * Renders as an icon-only trigger (the flag of the active language) so it
 * stays compact, with a dropdown listing all four languages.
 *
 * The click handler is wired directly on the utility (TopNavigation does not
 * expose a top-level onUtilityClick).
 */
export const buildLanguagePickerUtility = (
    t: TFunction,
    i18n: I18n,
    currentLanguage: SupportedLanguage
): TopNavigationProps.MenuDropdownUtility => ({
    type: "menu-dropdown",
    ariaLabel: t("prefs:language"),
    iconUrl: LANGUAGE_ICON_SVG,
    onItemClick: ({detail}) => {
        if (detail.id.startsWith("lang-")) {
            i18n.changeLanguage(detail.id.replace(/^lang-/, ""));
        }
    },
    items: SUPPORTED_LANGUAGES.map((code: SupportedLanguage): ButtonDropdownProps.Item => ({
        id: `lang-${code}`,
        text: t(`prefs:languages.${code}`),
        iconUrl: getFlagUrlForLanguage(code),
        ...(code === currentLanguage ? {iconName: "check"} : {}),
    })),
});
