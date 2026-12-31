import type {TFunction} from "i18next";
import PointsReport from "model/admin/PointsReport";


/** One sentence for each thing the admin should know. None if all went as usual. */
export const describeReport = (
    {notInCompetition, combative, withoutCombative}: PointsReport, t: TFunction<"admin">
): string[] => {
    const unknown = withoutCombative.filter(({name}) => name === null).map(({stage}) => stage);
    return [
        ...notInCompetition.length
            ? [t("admin:report.notInCompetition", {riders: notInCompetition.join(", ")})]
            : [],
        ...combative.length
            ? [t("admin:report.combative", {
                riders: combative.map(({stage, rider}) => t("admin:report.combativeRider", {stage, rider})).join(", ")
            })]
            : [],
        ...withoutCombative.filter(({name}) => name !== null).map(({stage, name}) => (
            t("admin:report.combativeNotInCompetition", {stage, name})
        )),
        ...unknown.length
            ? [t("admin:report.withoutCombative", {count: unknown.length, stages: unknown.join(", ")})]
            : []
    ];
};
