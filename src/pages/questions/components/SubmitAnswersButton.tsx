import React, {SetStateAction, Dispatch, useRef} from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import saveAnswers from "api/saveAnswers";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import Competition from "model/Competition";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import {useAuth} from "hooks/useAuth";
import UserAnswer from "model/UserAnswer";
import parseUserAnswers from "pages/admin/util/parseUserAnswers";
import { IconProps } from "@cloudscape-design/components";


interface SubmitAnswersButtonProps {
    selectedAnswers: Map<number, number>;
    /** What keeps the answers from being saved, in words. */
    missing: string | undefined;
    competition: Competition;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    buttonIconName: IconProps.Name | undefined;
    setButtonIconName: Dispatch<SetStateAction<IconProps.Name | undefined>>;
    onSaved: (answers: UserAnswer[]) => void;
}

const SubmitAnswersButton: React.FC<SubmitAnswersButtonProps> = (props) => {

    const {t} = useTranslation(["questions", "common", "errors"]);
    const selectedAnswers = props.selectedAnswers;
    const competition = props.competition;

    const [{league, user}] = useAuth();
    const queryClient = useQueryClient();

    // The answers on screen when a save ends can differ from the ones it sent.
    const answersOnScreen = useRef(selectedAnswers);
    answersOnScreen.current = selectedAnswers;

    const {
        mutate: callSaveAnswers,
        isPending: saveAnswersIsLoading
    } = useMutation({
        mutationFn: (answers: UserAnswer[]) => saveAnswers(competition, league, answers, user?.token),
        onSuccess: (_response, savedAnswers) => {
            props.setSubmitMessage({
                header: t("questions:saveSuccess"),
                type: "success",
                content: "",
            });
            if (savedAnswers.every(saved => answersOnScreen.current.get(saved.questionId) === saved.answerId)) {
                props.setButtonIconName("status-positive");
                props.setButtonEnabled(false);
            }
            props.onSaved(savedAnswers);
            // One thing less to do.
            queryClient.invalidateQueries({queryKey: ["getNotifications"]});
        },
        onError: (error) => {
            const hasStarted = error instanceof CompetitionStartedError;
            props.setSubmitMessage({
                header: t("errors:saveAnswers"),
                type: "error",
                content: hasStarted ? t("errors:competitionStarted") : t("common:errors.tryAgain"),
            });
            props.setButtonIconName("status-negative");
            props.setButtonEnabled(!hasStarted);
        }
    });

    const submitAnswers = () => {
        callSaveAnswers(parseUserAnswers(selectedAnswers));
    };

    // After a save, until something changes. Or for good, if the race has started.
    const whyNotAgain = props.buttonIconName === "status-positive" ? t("common:unsaved.nothing") : t("errors:competitionStarted");

    return (
        <Button
            disabled={!props.buttonEnabled || !!props.missing}
            disabledReason={props.missing || whyNotAgain}
            iconAlign="left"
            loading={saveAnswersIsLoading}
            variant="primary"
            onClick={submitAnswers}
            iconName={props.buttonIconName}
        >
            {t("common:buttons.save")}
        </Button>
    );
};

export default SubmitAnswersButton;
