import NewCompetition from "model/admin/NewCompetition";
import {RaceKind} from "model/RaceKind";


/** Whether it has what the API asks for. It knows by itself how many stages a race of one day has. */
export const isComplete = ({code, year, kind, numberOfStages}: NewCompetition): boolean => (
    !!code && !!year && !!kind && (kind === RaceKind.ONE_DAY || !!numberOfStages)
);
