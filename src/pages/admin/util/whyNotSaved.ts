import type {TFunction} from "i18next";
import NewCompetition from "model/admin/NewCompetition";
import {RaceKind} from "model/RaceKind";
import {isValidStart} from "pages/admin/util/startTime";


/** What a competition lacks before the API takes it. Nothing if it can be saved. */
export const whyNotSaved = (
    {code, year, kind, numberOfStages, startsAt}: NewCompetition, t: TFunction<"admin">
): string | undefined => {
    const missing = [
        ...year ? [] : [t("admin:fields.year")],
        ...code ? [] : [t("admin:fields.code")],
        ...kind ? [] : [t("admin:race.kind")],
        // The API knows by itself how many a race of one day has.
        ...numberOfStages || kind === RaceKind.ONE_DAY ? [] : [t("admin:fields.numberOfStages")]
    ];
    if (missing.length) {
        return t("admin:race.missing", {fields: missing.join(", ")});
    }
    return isValidStart(startsAt) ? undefined : t("admin:race.bothOrNone");
};
