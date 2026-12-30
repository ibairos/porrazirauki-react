import Competition from "model/Competition";


/** What the admin can switch on and off in each competition. */
export enum Feature {
    QUESTIONS = "QUESTIONS",
    CAPTAIN = "CAPTAIN",
    COMBATIVE = "COMBATIVE",
    LAST_RIDER = "LAST_RIDER",
    FIRST_BASQUE = "FIRST_BASQUE",
    JERSEYS = "JERSEYS"
}

/** For the questions, `hasQuestions` of the competition also says whether there is any to answer. */
export const hasFeature = (competition: Competition | undefined, feature: Feature): boolean => (
    !!competition?.features?.includes(feature)
);
