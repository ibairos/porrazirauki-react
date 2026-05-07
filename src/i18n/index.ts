import i18n from "i18next";
import {initReactI18next} from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import commonEs from "./resources/es/common.json";
import navigationEs from "./resources/es/navigation.json";
import notificationsEs from "./resources/es/notifications.json";
import errorsEs from "./resources/es/errors.json";
import homeEs from "./resources/es/home.json";
import aboutEs from "./resources/es/about.json";
import authEs from "./resources/es/auth.json";
import leaguesEs from "./resources/es/leagues.json";
import lineupEs from "./resources/es/lineup.json";
import questionsEs from "./resources/es/questions.json";
import standingsEs from "./resources/es/standings.json";
import statsEs from "./resources/es/stats.json";
import palmaresEs from "./resources/es/palmares.json";
import prefsEs from "./resources/es/prefs.json";
import notFoundEs from "./resources/es/notFound.json";
import adminEs from "./resources/es/admin.json";

import commonEn from "./resources/en/common.json";
import navigationEn from "./resources/en/navigation.json";
import notificationsEn from "./resources/en/notifications.json";
import errorsEn from "./resources/en/errors.json";
import homeEn from "./resources/en/home.json";
import aboutEn from "./resources/en/about.json";
import authEn from "./resources/en/auth.json";
import leaguesEn from "./resources/en/leagues.json";
import lineupEn from "./resources/en/lineup.json";
import questionsEn from "./resources/en/questions.json";
import standingsEn from "./resources/en/standings.json";
import statsEn from "./resources/en/stats.json";
import palmaresEn from "./resources/en/palmares.json";
import prefsEn from "./resources/en/prefs.json";
import notFoundEn from "./resources/en/notFound.json";
import adminEn from "./resources/en/admin.json";


export const SUPPORTED_LANGUAGES = ["es", "en"] as const;
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

const resources = {
    es: {
        common: commonEs,
        navigation: navigationEs,
        notifications: notificationsEs,
        errors: errorsEs,
        home: homeEs,
        about: aboutEs,
        auth: authEs,
        leagues: leaguesEs,
        lineup: lineupEs,
        questions: questionsEs,
        standings: standingsEs,
        stats: statsEs,
        palmares: palmaresEs,
        prefs: prefsEs,
        notFound: notFoundEs,
        admin: adminEs,
    },
    en: {
        common: commonEn,
        navigation: navigationEn,
        notifications: notificationsEn,
        errors: errorsEn,
        home: homeEn,
        about: aboutEn,
        auth: authEn,
        leagues: leaguesEn,
        lineup: lineupEn,
        questions: questionsEn,
        standings: standingsEn,
        stats: statsEn,
        palmares: palmaresEn,
        prefs: prefsEn,
        notFound: notFoundEn,
        admin: adminEn,
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: "es",
        supportedLngs: [...SUPPORTED_LANGUAGES],
        // Strip region subtags (e.g. "en-US" -> "en") so our short codes still match.
        load: "languageOnly",
        nonExplicitSupportedLngs: true,
        defaultNS: "common",
        interpolation: {
            escapeValue: false,
        },
        detection: {
            order: ["localStorage", "navigator", "htmlTag"],
            caches: ["localStorage"],
        },
        returnNull: false,
    });

export default i18n;
