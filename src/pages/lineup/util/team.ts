import type {TFunction} from "i18next";
import {BUDGET_ROUNDING} from "common/const";
import {formatNumber} from "common/formatNumber";
import Competition from "model/Competition";
import {Feature, hasFeature} from "model/Feature";
import Rider from "model/Rider";


export interface Team {
    competition: Competition;
    riders: Rider[];
    captain?: Rider;
}

/** By id: the riders are other objects each time they load. */
export const isSameTeam = (a: Team, b: Team): boolean => (
    a.competition.code === b.competition.code
    && a.captain?.riderId === b.captain?.riderId
    && a.riders.length === b.riders.length
    && a.riders.every(({riderId}) => b.riders.some(rider => rider.riderId === riderId))
);

/** What keeps a team from being saved, in words. Empty if nothing does. */
export const getMissing = (t: TFunction, {competition, riders, captain}: Team): string[] => {
    const {teamSize = 0, budget = 0} = competition;
    const value = riders.reduce((total, rider) => total + rider.value, 0);
    const missing: string[] = [];
    if (riders.length < teamSize) {
        missing.push(t("lineup:missing.riders", {count: teamSize - riders.length}));
    }
    if (riders.length > teamSize) {
        missing.push(t("lineup:missing.tooMany", {count: riders.length - teamSize}));
    }
    if (value > budget + BUDGET_ROUNDING) {
        missing.push(t("lineup:missing.budget", {amount: formatNumber(value - budget, 1)}));
    }
    // The last thing to choose, among the riders of the team.
    if (!missing.length && hasFeature(competition, Feature.CAPTAIN) && !captain) {
        missing.push(t("lineup:missing.captain"));
    }
    return missing;
};
