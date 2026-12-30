/** What an admin should know after scoring a stage. */
interface PointsReport {
    /** Riders in scoring positions who aren't in the competition. */
    notInCompetition: string[];
    /** Who got the points of the most combative rider. Also of earlier stages, if they were known late. */
    combative: {stage: number, rider: string}[];
    /** Stages where nobody did. With the name, if there is one, of someone who isn't in the competition. */
    withoutCombative: {stage: number, name: string | null}[];
}

export default PointsReport;
