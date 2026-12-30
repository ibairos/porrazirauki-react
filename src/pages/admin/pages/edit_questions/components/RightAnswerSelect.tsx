import React from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import FormField from "@cloudscape-design/components/form-field";
import Select from "@cloudscape-design/components/select";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import selectAnswers from "api/selectAnswers";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import AdminQuestion from "model/admin/AdminQuestion";


const UNDECIDED = "undecided";

interface RightAnswerSelectProps {
    competition: Competition;
    question: AdminQuestion;
}

/** The right answer of one question. Each one is saved by itself, because they aren't known at the same time. */
const RightAnswerSelect: React.FC<RightAnswerSelectProps> = ({competition, question}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const queryClient = useQueryClient();
    const {questionId, text, answers} = question;

    const {mutate: mark, variables: sent, isPending, isSuccess, isError} = useMutation({
        mutationFn: (answerId: number | null) => selectAnswers(competition, [{questionId, answerId}], user?.token),
        onSuccess: (_response, answerId) => {
            queryClient.setQueryData<AdminQuestion[]>(["getAdminQuestions", competition.code], questions => questions?.map(other => (
                other.questionId === questionId ? {...other, answerId: answerId ?? undefined} : other
            )));
        }
    });

    const shown = isPending ? sent : question.answerId;
    const options = [
        {value: UNDECIDED, label: t("pages.questions.undecided")},
        ...answers.map(answer => ({value: `${answer.answerId}`, label: answer.text}))
    ];

    return (
        <FormField
            label={text}
            constraintText={
                isPending ? <StatusIndicator type="loading">{t("pages.questions.marking")}</StatusIndicator>
                    : isSuccess && <StatusIndicator type="success">{t("pages.questions.marked")}</StatusIndicator>
            }
            errorText={isError && `${t("pages.questions.markError")} ${t("common:errors.tryAgain")}`}
        >
            <Select
                options={options}
                selectedOption={options.find(({value}) => value === `${shown ?? UNDECIDED}`) ?? null}
                onChange={({detail: {selectedOption: {value}}}) => mark(value === UNDECIDED ? null : Number(value))}
                disabled={isPending}
                selectedAriaLabel={t("common:common.selected")}
            />
        </FormField>
    );
};

export default RightAnswerSelect;
