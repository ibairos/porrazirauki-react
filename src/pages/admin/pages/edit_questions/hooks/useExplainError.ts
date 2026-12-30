import {useTranslation} from "react-i18next";
import CompetitionStartedError from "api/errors/CompetitionStartedError";


/** What to do about a change to the questions that failed. The race may have started with the page open. */
const useExplainError = (): (error: Error) => string => {

    const {t} = useTranslation(["errors", "common"]);

    return error => error instanceof CompetitionStartedError ? t("errors:competitionStarted") : t("common:errors.tryAgain");
};

export default useExplainError;
