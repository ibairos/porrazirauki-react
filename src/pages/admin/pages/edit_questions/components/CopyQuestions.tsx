import React, {Dispatch, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQuery} from "@tanstack/react-query";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Select from "@cloudscape-design/components/select";
import copyQuestions from "api/copyQuestions";
import getCompetitions from "api/getCompetitions";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import useExplainError from "pages/admin/pages/edit_questions/hooks/useExplainError";


interface CopyQuestionsProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    onCopied: () => void;
}

const getName = ({name, year}: Competition): string => `${name} ${year}`;

/** Many questions are the same every year, with other possible answers. */
const CopyQuestions: React.FC<CopyQuestionsProps> = ({competition, setSubmitMessage, onCopied}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const explain = useExplainError();
    const [chosenCode, setChosenCode] = useState<string>();

    const {data: competitions = []} = useQuery({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token)
    });
    const sources = competitions.filter(({code, hasQuestions}) => hasQuestions && code !== competition.code);
    const source = sources.find(({code}) => code === chosenCode);

    const {mutate: copy, isPending} = useMutation({
        mutationFn: (from: Competition) => copyQuestions(competition, from, user?.token),
        onSuccess: (count, from) => {
            setSubmitMessage(count ? {
                type: "success",
                header: t("pages.questions.copied", {count}),
                content: t("pages.questions.copiedHint", {race: getName(from)})
            } : {
                type: "info",
                content: t("pages.questions.nothingToCopy", {race: getName(from)})
            });
            onCopied();
        },
        onError: error => setSubmitMessage({type: "error", header: t("pages.questions.copyError"), content: explain(error)})
    });

    if (!sources.length) {
        return null;
    }

    const options = sources.map(other => ({value: other.code, label: getName(other)}));

    return (
        <FormField
            label={t("pages.questions.copyFrom")}
            secondaryControl={
                <Button
                    disabled={!source}
                    disabledReason={t("pages.questions.chooseRace")}
                    loading={isPending}
                    onClick={() => source && copy(source)}
                >
                    {t("pages.questions.copy")}
                </Button>
            }
        >
            <Select
                options={options}
                selectedOption={options.find(({value}) => value === source?.code) ?? null}
                placeholder={t("pages.questions.chooseRace")}
                onChange={({detail}) => setChosenCode(detail.selectedOption.value)}
                selectedAriaLabel={t("common:common.selected")}
            />
        </FormField>
    );
};

export default CopyQuestions;
