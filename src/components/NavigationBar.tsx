import TopNavigation, {TopNavigationProps} from "@cloudscape-design/components/top-navigation";
import React from "react";
import {useTranslation} from "react-i18next";
import type {TFunction} from "i18next";
import {useSearchParams} from "react-router-dom";
import {COMPETITION_PARAM, getCompetitionUrl} from "common/competitionUrl";
import {useAuth} from "hooks/useAuth";
import useNotifications from "hooks/useNotifications";
import User from "model/User";
import {ButtonDropdownProps} from "@cloudscape-design/components/button-dropdown";
import League from "model/League";
import getCompetitions from "../api/getCompetitions";
import Competition from "../model/Competition";
import {useQuery} from "@tanstack/react-query";
import logo from "assets/logo.png";
import {CompetitionState} from "../model/CompetitionState";
import Notification, {buildNotificationMenuItem} from "../model/Notification";
import {
    buildLanguagePickerUtility,
    resolveSupportedLanguage,
} from "../i18n/languagePicker";


const commonUtilities = (t: TFunction): TopNavigationProps.Utility[] => [{
    type: "button",
    variant: "link",
    href: "/about",
    text: t("navigation:about")
}];

/** Only what can be filled in now: some competitions have no questions. */
const lineupAndQuestions = (t: TFunction, competitions: Competition[] = []): TopNavigationProps.Utility[] => {
    const open = competitions.filter(({state}) => state === CompetitionState.NOT_STARTED);
    return [
        ...open.length ? [{
            type: "button" as const,
            text: t("navigation:lineup"),
            href: "/lineup",
            externalIconAriaLabel: t("navigation:externalLabels.lineup")
        }] : [],
        ...open.some(({hasQuestions}) => hasQuestions) ? [{
            type: "button" as const,
            text: t("navigation:questions"),
            href: "/questions",
            externalIconAriaLabel: t("navigation:externalLabels.questions")
        }] : []
    ];
};

const notificationsComponent = (t: TFunction, notifications: Notification[] | undefined): TopNavigationProps.MenuDropdownUtility[] =>
    notifications?.length ? [{
        type: "menu-dropdown",
        // In the menu of a phone, which has room for it; the bar has just the icon.
        title: t("navigation:reminders"),
        ariaLabel: t("navigation:reminders"),
        iconName: "notification",
        badge: true,
        items: notifications.map(notification => buildNotificationMenuItem(t, notification.code, notification.competition))
    }] : [];

const commonSignedInItems = (t: TFunction): ButtonDropdownProps.Item[] => [
    {
        id: "prefs", text: t("navigation:preferences"), href: "/prefs"
    },
    {
        id: "leagues", text: t("navigation:leagues"), href: "/leagues"
    },
    {
        id: "signout", text: t("navigation:signOut"), href: "/signout"
    }
];

const signedInUtilities = (
    t: TFunction,
    user: User,
    isAdmin: boolean,
    competitions: Competition[] | undefined,
    league: League | undefined,
    notifications: Notification[] | undefined
): TopNavigationProps.Utility[] => [
    {
        type: "button",
        text: t("navigation:standings"),
        href: "/standings",
        externalIconAriaLabel: t("navigation:externalLabels.standings")
    },
    ...lineupAndQuestions(t, competitions),
    {
        type: "button",
        text: t("navigation:stats"),
        href: "/stats",
        externalIconAriaLabel: t("navigation:externalLabels.stats")
    },
    {
        type: "button",
        text: t("navigation:palmares"),
        href: "/palmares",
        externalIconAriaLabel: t("navigation:externalLabels.palmares")
    },
    ...commonUtilities(t),
    ...notificationsComponent(t, notifications),
    {
        type: "menu-dropdown",
        text: `${user.name}`.concat(league ? ` | ${league?.name}` : ""),
        description: user.email || "",
        iconUrl: user.photoUrl,
        iconName: "user-profile",
        items: !isAdmin
            ? [
                ...commonSignedInItems(t)
            ]
            : [
                {id: "admin", text: t("navigation:admin"), href: "/admin"},
                ...commonSignedInItems(t)
            ]
    }];

const notSignedInUtilities = (t: TFunction): TopNavigationProps.Utility[] => [
    ...commonUtilities(t),
    {
        type: "button",
        variant: "primary-button",
        href: "/auth",
        text: t("navigation:signIn"),
        iconName: "user-profile"
    }];

/**
 * The race chosen in a page goes on to the next one. Those without a race to
 * choose have it too, so it isn't lost on the way.
 */
const keepCompetition = (utility: TopNavigationProps.Utility, code: string | null): TopNavigationProps.Utility => {
    // A reminder already has its own race.
    const keepIn = <T extends object>(link: T): T => (
        "href" in link && typeof link.href === "string" && !link.href.includes("?")
            ? {...link, href: getCompetitionUrl(link.href, code)}
            : link
    );
    return utility.type === "button" ? keepIn(utility) : {...utility, items: utility.items.map(keepIn)};
};

const NavigationBar: React.FC = () => {

    const {t, i18n} = useTranslation(["navigation", "notifications", "prefs"]);
    const [{user, isSignedIn, isAdmin, league}] = useAuth();
    const [searchParams] = useSearchParams();

    const currentLanguage = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language);
    const languagePickerUtility = buildLanguagePickerUtility(t, i18n, currentLanguage);

    // Hooks live at the top level so the call order is identical on every render.
    // Queries are gated via `enabled` so they only fire when the data is actually useful.
    const {data: notifications} = useNotifications();
    const {data: competitions} = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions((user as User).token),
        enabled: isSignedIn && !!user?.token && !!league
    });

    const baseUtilities: TopNavigationProps.Utility[] = (isSignedIn && !!user)
        ? signedInUtilities(t, user, isAdmin, competitions, league, notifications)
        : notSignedInUtilities(t);

    // Insert the language picker right after the "About" link so it's reachable
    // by both signed-in and signed-out users without crowding the right edge.
    const aboutIndex = baseUtilities.findIndex(
        utility => utility.type === "button" && utility.href === "/about"
    );
    const utilities: TopNavigationProps.Utility[] =
        aboutIndex >= 0
            ? [
                ...baseUtilities.slice(0, aboutIndex + 1),
                languagePickerUtility,
                ...baseUtilities.slice(aboutIndex + 1),
            ]
            : [languagePickerUtility, ...baseUtilities];

    return (
        <TopNavigation
            identity={{
                href: "/",
                title: t("navigation:title"),
                logo: {
                    src: logo,
                    alt: t("navigation:logoAlt")
                }
            }}
            utilities={utilities.map(utility => keepCompetition(utility, searchParams.get(COMPETITION_PARAM)))}
            i18nStrings={{
                searchIconAriaLabel: t("navigation:search"),
                searchDismissIconAriaLabel: t("navigation:dismissSearch"),
                overflowMenuTriggerText: t("navigation:overflowMenu")
            }}
        />
    )
};

export default NavigationBar;
