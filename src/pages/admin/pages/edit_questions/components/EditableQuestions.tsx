import React, {Dispatch, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import deleteQuestion from "api/deleteQuestion";
import ConfirmModal from "components/ConfirmModal";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import AdminQuestion from "model/admin/AdminQuestion";
import CopyQuestions from "pages/admin/pages/edit_questions/components/CopyQuestions";
import QuestionModal from "pages/admin/pages/edit_questions/components/QuestionModal";
import useExplainError from "pages/admin/pages/edit_questions/hooks/useExplainError";


interface EditableQuestionsProps {
    competition: Competition;
    questions: AdminQuestion[];
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** The questions of a race that is still open. */
const EditableQuestions: React.FC<EditableQuestionsProps> = ({competition, questions, setSubmitMessage}) => {

    const {t} = useTranslation("admin");
    const [{user}] = useAuth();
    const queryClient = useQueryClient();
    const explain = useExplainError();
    /** The one being changed, or a new one. */
    const [edited, setEdited] = useState<AdminQuestion | "new">();
    const [toDelete, setToDelete] = useState<AdminQuestion>();

    const reload = () => {
        queryClient.invalidateQueries({queryKey: ["getAdminQuestions", competition.code]});
        // With the first one, or without the last one, players have something to answer or not.
        queryClient.invalidateQueries({queryKey: ["getCompetitions"]});
    };

    const {mutate: callDelete, isPending: isDeleting} = useMutation({
        mutationFn: ({questionId}: AdminQuestion) => deleteQuestion(competition, questionId, user?.token),
        onSuccess: (_response, {text}) => {
            setSubmitMessage({type: "success", header: t("pages.questions.deleted"), content: text});
            reload();
        },
        onError: error => setSubmitMessage({type: "error", header: t("pages.questions.deleteError"), content: explain(error)}),
        onSettled: () => setToDelete(undefined)
    });

    const describeTimes = (count: number): string => (
        count ? t("pages.questions.timesAnswered", {count}) : t("pages.questions.neverAnswered")
    );

    return (
        <SpaceBetween size="l">
            <Header
                variant="h2"
                counter={`(${questions.length})`}
                actions={<Button variant="primary" onClick={() => setEdited("new")}>{t("pages.questions.add")}</Button>}
            >
                {`${competition.name} ${competition.year}`}
            </Header>
            {questions.length > 0 ? (
                <ColumnLayout borders="horizontal">
                    {questions.map(question => (
                        <SpaceBetween key={question.questionId} size="xs">
                            <Header
                                variant="h3"
                                description={describeTimes(question.timesAnswered)}
                                actions={
                                    <SpaceBetween direction="horizontal" size="xs">
                                        <Button
                                            ariaLabel={`${t("pages.questions.edit")}: ${question.text}`}
                                            onClick={() => setEdited(question)}
                                        >
                                            {t("pages.questions.edit")}
                                        </Button>
                                        <Button
                                            ariaLabel={`${t("pages.questions.delete")}: ${question.text}`}
                                            onClick={() => setToDelete(question)}
                                        >
                                            {t("pages.questions.delete")}
                                        </Button>
                                    </SpaceBetween>
                                }
                            >
                                {question.text}
                            </Header>
                            <Box>{question.answers.map(({text}) => text).join(" · ")}</Box>
                        </SpaceBetween>
                    ))}
                </ColumnLayout>
            ) : <Box color="text-body-secondary">{t("pages.questions.none")}</Box>}
            <CopyQuestions competition={competition} setSubmitMessage={setSubmitMessage} onCopied={reload}/>

            {edited && (
                <QuestionModal
                    competition={competition}
                    question={edited === "new" ? undefined : edited}
                    onSaved={text => {
                        setEdited(undefined);
                        setSubmitMessage({type: "success", header: t("pages.questions.saved"), content: text});
                        reload();
                    }}
                    onClose={() => setEdited(undefined)}
                />
            )}
            {toDelete && (
                <ConfirmModal
                    title={t("pages.questions.confirmDelete")}
                    action={t("pages.questions.delete")}
                    isLoading={isDeleting}
                    onConfirm={() => callDelete(toDelete)}
                    onCancel={() => setToDelete(undefined)}
                >
                    <SpaceBetween size="s">
                        <Box variant="strong">{toDelete.text}</Box>
                        {toDelete.timesAnswered > 0 && (
                            <Box>{t("pages.questions.deleteConsequence", {count: toDelete.timesAnswered})}</Box>
                        )}
                    </SpaceBetween>
                </ConfirmModal>
            )}
        </SpaceBetween>
    );
};

export default EditableQuestions;
