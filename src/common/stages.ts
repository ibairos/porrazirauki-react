import Competition from "model/Competition";
import {RaceKind} from "model/RaceKind";


/** The number of the final classifications. */
export const FINAL_STAGE = 0;

/** The last stage is -1 while there is none with points. After the last one come the final classifications. */
export const getNextStage = ({kind, lastStage = -1, numberOfStages = 21}: Competition): number => {
    if (kind === RaceKind.ONE_DAY || lastStage < 0) {
        return 1;
    }
    return lastStage === FINAL_STAGE || lastStage >= numberOfStages ? FINAL_STAGE : lastStage + 1;
};

/** Whether there is nothing left to score after the last one with points. */
export const isScoredToTheEnd = ({kind, lastStage = -1}: Competition): boolean => (
    lastStage === FINAL_STAGE || (kind === RaceKind.ONE_DAY && lastStage > 0)
);

/** 1, 2, 3, 5 -> "1–3, 5". The stages come in order. */
export const formatStages = (stages: number[]): string => {
    const ranges: [number, number][] = [];
    stages.forEach(stage => {
        const last = ranges.at(-1);
        if (last && last[1] === stage - 1) {
            last[1] = stage;
        } else {
            ranges.push([stage, stage]);
        }
    });
    return ranges.map(([first, last]) => first === last ? first : `${first}${last === first + 1 ? ", " : "–"}${last}`).join(", ");
};
