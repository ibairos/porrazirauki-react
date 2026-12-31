import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import AttributeEditor from "@cloudscape-design/components/attribute-editor";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";
import addQuestion from "api/addQuestion";
import editQuestion from "api/editQuestion";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import AdminQuestion from "model/admin/AdminQuestion";
import {NewAnswer} from "model/admin/NewQuestion";
import useExplainError from "pages/admin/hooks/useExplainError";


/** What the database keeps, for the question and for each answer. */
const MAX_LENGTH = 100;

interface QuestionModalProps {
    competition: Competition;
    /** Without one, it's a new question. */
    question?: AdminQuestion;
    onSaved: (text: string) => void;
    onClose: () => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({competition, question, onSaved, onClose}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const explain = useExplainError();
    const [text, setText] = useState(question?.text ?? "");
    const [answers, setAnswers] = useState<NewAnswer[]>(
        question?.answers.map(answer => ({answerId: answer.answerId, text: answer.text})) ?? [{text: ""}, {text: ""}]
    );

    // An empty one isn't an answer, even if it was before.
    const written = answers.map(answer => ({...answer, text: answer.text.trim()})).filter(answer => answer.text);
    // Somebody may have chosen them.
    const previous = question?.timesAnswered ? question.answers : [];
    const isAnyRemoved = previous.some(({answerId}) => !written.some(answer => answer.answerId === answerId));
    const isAnyChanged = previous.some(({answerId, text}) => (
        written.some(answer => answer.answerId === answerId && answer.text !== text)
    ));
    const isTooLong = (value: string) => value.trim().length > MAX_LENGTH;
    const tooLong = t("pages.questions.tooLong", {max: MAX_LENGTH});

    const getMissing = (): string | undefined => {
        if (!text.trim()) {
            return t("pages.questions.writeQuestion");
        }
        if (written.length < 2) {
            return t("pages.questions.twoAnswers");
        }
        if (new Set(written.map(answer => answer.text.toLowerCase())).size < written.length) {
            return t("pages.questions.repeated");
        }
        return [text, ...written.map(answer => answer.text)].some(isTooLong) ? tooLong : undefined;
    };
    const missing = getMissing();

    const {mutate: save, isPending, error} = useMutation({
        mutationFn: () => {
            const sent = {text: text.trim(), answers: written};
            return question
                ? editQuestion(competition, question.questionId, sent, user?.token)
                : addQuestion(competition, sent, user?.token);
        },
        onSuccess: () => onSaved(text.trim())
    });
    const close = () => isPending || onClose();

    return (
        <Modal
            visible
            // Not by pressing outside: what is written would be lost.
            onDismiss={({detail}) => detail.reason === "overlay" || close()}
            closeAriaLabel={t("common:buttons.close")}
            header={question ? t("pages.questions.editTitle") : t("pages.questions.add")}
            footer={
                <Box float="right">
                    <SpaceBetween direction="horizontal" size="xs" alignItems="center">
                        {missing && <Box color="text-body-secondary">{missing}</Box>}
                        <Button variant="link" onClick={close}>{t("common:buttons.cancel")}</Button>
                        <Button
                            variant="primary"
                            disabled={!!missing}
                            disabledReason={missing}
                            loading={isPending}
                            onClick={() => save()}
                        >
                            {t("common:buttons.save")}
                        </Button>
                    </SpaceBetween>
                </Box>
            }
        >
            <SpaceBetween size="l">
                <FormField label={t("pages.questions.question")} errorText={isTooLong(text) && tooLong}>
                    <Input value={text} onChange={({detail}) => setText(detail.value)}/>
                </FormField>
                <SpaceBetween size="xs">
                    <Box variant="awsui-key-label">{t("pages.questions.answers")}</Box>
                    <AttributeEditor
                        items={answers}
                        definition={[{
                            control: (answer, index) => (
                                <Input
                                    value={answer.text}
                                    ariaLabel={t("pages.questions.answerN", {n: index + 1})}
                                    onChange={({detail}) => setAnswers(answers.map((other, position) => (
                                        position === index ? {...other, text: detail.value} : other
                                    )))}
                                />
                            ),
                            errorText: answer => isTooLong(answer.text) ? tooLong : undefined
                        }]}
                        addButtonText={t("pages.questions.addAnswer")}
                        onAddButtonClick={() => setAnswers([...answers, {text: ""}])}
                        removeButtonText={t("pages.questions.removeAnswer")}
                        removeButtonAriaLabel={answer => `${t("pages.questions.removeAnswer")}: ${answer.text}`}
                        onRemoveButtonClick={({detail}) => setAnswers(answers.filter((_, index) => index !== detail.itemIndex))}
                    />
                </SpaceBetween>
                {isAnyRemoved && <Alert type="warning">{t("pages.questions.removedAnswer")}</Alert>}
                {isAnyChanged && <Alert>{t("pages.questions.changedAnswer")}</Alert>}
                {error && !isPending && <Alert type="error" header={t("pages.questions.saveError")}>{explain(error)}</Alert>}
            </SpaceBetween>
        </Modal>
    );
};

export default QuestionModal;
