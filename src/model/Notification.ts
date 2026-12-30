import {NotificationCode} from "./NotificationCode";
import {ButtonDropdownProps} from "@cloudscape-design/components/button-dropdown";
import Competition from "./Competition";
import {getCompetitionUrl} from "../common/competitionUrl";
import type {TFunction} from "i18next";


export const buildNotificationMenuItem = (
    t: TFunction,
    code: NotificationCode,
    competition?: Competition
): ButtonDropdownProps.Item => {
    switch (code) {
        case NotificationCode.LINEUP_NOT_DONE:
            return {
                id: `${code}-${competition?.code}`,
                text: t("notifications:lineupNotDone", {competition: competition?.name}),
                href: getCompetitionUrl("/lineup", competition?.code),
                iconName: "status-warning"
            };
        case NotificationCode.QUESTIONS_NOT_ANSWERED:
            return {
                id: `${code}-${competition?.code}`,
                text: t("notifications:questionsNotAnswered", {competition: competition?.name}),
                href: getCompetitionUrl("/questions", competition?.code),
                iconName: "status-warning"
            };
        default:
            throw Error(`Cannot find menu item for the notification you just passed: ${code}`);
    }
}

class Notification {
    code: NotificationCode;
    competition?: Competition;

    constructor(code: NotificationCode, competition?: Competition) {
        this.code = code;
        this.competition = competition;
    }
}

export default Notification;
