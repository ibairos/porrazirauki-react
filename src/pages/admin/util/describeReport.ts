import PointsReport from "model/admin/PointsReport";


/** One sentence for each thing the admin should know. None if all went as usual. */
export const describeReport = ({notInCompetition, combative, withoutCombative}: PointsReport): string[] => {
    const unknown = withoutCombative.filter(({name}) => name === null).map(({stage}) => stage);
    return [
        ...notInCompetition.length
            ? [`Points for nobody, as they aren't in the competition: ${notInCompetition.join(", ")}.`]
            : [],
        ...combative.length
            ? [`Most combative: ${combative.map(({stage, rider}) => `${rider} (stage ${stage})`).join(", ")}.`]
            : [],
        ...withoutCombative.filter(({name}) => name !== null).map(({stage, name}) => (
            `The most combative of stage ${stage}, ${name}, isn't in the competition. If it's another spelling, add it as a synonym and score a stage again.`
        )),
        ...unknown.length
            ? [`No most combative rider yet in stage ${unknown.join(", ")}. Time trials have none. The others are looked for again with every stage, or you can set them by hand.`]
            : []
    ];
};
