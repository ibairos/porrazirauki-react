import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import {formatDateTime, formatTimeOfDay, isToday} from "common/formatTime";
import {FINAL_STAGE} from "common/stages";
import {resolveSupportedLanguage} from "i18n/languagePicker";
import Competition from "model/Competition";
import {RaceKind} from "model/RaceKind";


/** Which stage the points of a race get to, and when they last changed. For one that is on. */
const PointsUpTo: React.FC<{competition: Competition}> = ({competition}) => {

    const {t, i18n} = useTranslation("common");
    const {kind, lastStage = -1, pointsUpdatedAt} = competition;

    const getPoints = (): string => {
        if (lastStage < 0) {
            return t("pointsUpTo.none");
        }
        if (kind === RaceKind.ONE_DAY) {
            return t("pointsUpTo.race");
        }
        return lastStage === FINAL_STAGE ? t("pointsUpTo.final") : t("pointsUpTo.stage", {stage: lastStage});
    };

    const addTime = (points: string): string => {
        // Without points, or for the ones from before the API noted it, there is nothing to add.
        if (lastStage < 0 || !pointsUpdatedAt) {
            return points;
        }
        const time = Date.parse(pointsUpdatedAt);
        const language = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language);
        return isToday(time)
            ? t("pointsUpTo.today", {points, time: formatTimeOfDay(time, language)})
            : t("pointsUpTo.earlier", {points, date: formatDateTime(time, language)});
    };

    return <Box color="text-body-secondary">{addTime(getPoints())}</Box>;
};

export default PointsUpTo;
