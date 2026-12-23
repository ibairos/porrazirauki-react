import {CAPTAIN_MULTIPLIERS} from "common/const";

/** What a rider of this value multiplies their points by as captain, like "x1.5". */
export const captainMultiplier = (value: number): string =>
    `x${CAPTAIN_MULTIPLIERS.find(([under]) => value < under)?.[1]}`;
