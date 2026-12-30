import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import getAdminQuestions from "api/getAdminQuestions";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import EditableQuestions from "pages/admin/pages/edit_questions/components/EditableQuestions";
import RightAnswerSelect from "pages/admin/pages/edit_questions/components/RightAnswerSelect";


interface QuestionsOfRaceProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** Until the start they can be changed. After it, only the right answers are left to give. */
const QuestionsOfRace: React.FC<QuestionsOfRaceProps> = ({competition, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();

    const {data: questions, isLoadingError} = useQuery({
        queryKey: ["getAdminQuestions", competition.code],
        queryFn: () => getAdminQuestions(competition, user?.token)
    });

    if (isLoadingError) {
        return <Alert type="error">{t("common:errors.tryReload")}</Alert>;
    }
    if (!questions) {
        return <Spinner size="big"/>;
    }

    if (competition.state === CompetitionState.NOT_STARTED) {
        return <EditableQuestions competition={competition} questions={questions} setSubmitMessage={setSubmitMessage}/>;
    }

    return questions.length ? (
        <SpaceBetween size="l">
            <Box color="text-body-secondary">{t("pages.questions.markHint")}</Box>
            {questions.map(question => (
                <RightAnswerSelect key={question.questionId} competition={competition} question={question}/>
            ))}
        </SpaceBetween>
    ) : <Alert>{t("pages.questions.none")}</Alert>;
};

export default QuestionsOfRace;
