import React, { ReactNode, useEffect, useState } from "react";
import {useTranslation} from "react-i18next";
import Competition from "model/Competition";
import { useQuery } from "@tanstack/react-query";
import getQuestions from "api/getQuestions";
import Box from "@cloudscape-design/components/box";
import Form from "@cloudscape-design/components/form";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import RadioGroup from "@cloudscape-design/components/radio-group";
import Question from "model/Question";
import Spinner from "@cloudscape-design/components/spinner";
import { Flashbar, FlashbarProps, Header, IconProps } from "@cloudscape-design/components";
import SubmitAnswersButton from "pages/questions/components/SubmitAnswersButton";
import { useAuth } from "hooks/useAuth";
import useOnLoad from "hooks/useOnLoad";
import useUnsavedChanges from "hooks/useUnsavedChanges";
import SubmitFlashbar from "components/SubmitFlashbar";
import CopyFromLeagueButton from "components/CopyFromLeagueButton";
import League from "model/League";


interface QuestionsFormProps {
    competition: Competition;
}

const QuestionsForm: React.FC<QuestionsFormProps> = (props) => {

    const {t} = useTranslation(["questions", "common", "errors"]);
    const competition = props.competition;

    const [{ league, user }] = useAuth();

    // <LeagueRoute> wraps /questions in App.tsx, so league is always defined here.
    const leagueForApi = league!;

    // What the user has picked, in this competition and in any other they have
    // switched to. The saved answers go below it, so loading never undoes a pick.
    const [picked, setPicked] = useState<Map<number, number>>(new Map());
    // What the API has, as far as this page knows, in the same competitions.
    const [saved, setSaved] = useState<Map<number, number>>(new Map());
    const isUnsaved = [...picked].some(([questionId, answerId]) => saved.get(questionId) !== answerId);
    const {unsavedModal} = useUnsavedChanges(isUnsaved);
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const [buttonIconName, setButtonIconName] = useState<IconProps.Name | undefined>();

    const {
        isLoading: questionsIsLoading,
        data: questions,
        error: getQuestionsError
    } = useQuery<Question[], Error>({
        queryKey: ["getQuestions", competition.code],
        queryFn: () => getQuestions(competition, leagueForApi, user?.token),
        // A phone getting its connection back doesn't ask again: if that failed,
        // the error would take the place of a form that isn't saved yet.
        staleTime: Infinity
    });

    // The result of the last save says nothing about another competition.
    useEffect(() => {
        setButtonEnabled(true);
        setButtonIconName(undefined);
    }, [competition.code]);

    const getSavedAnswers = (questions: Question[]): [number, number][] => (
        questions.flatMap(question => question.answers
            .filter(answer => answer.selected)
            .map((answer): [number, number] => [question.questionId, answer.answerId])
        )
    );

    // What has been saved from here is newer than what was loaded before.
    useOnLoad(questions, loaded => setSaved(previous => new Map([...getSavedAnswers(loaded), ...previous])));

    const changeAnswers = (changes: [questionId: number, answerId: number][]): void => {
        setPicked(previous => new Map([...previous, ...changes]));
        setButtonEnabled(true);
        setButtonIconName(undefined);
    };

    const loadAnswers = async (source: League): Promise<[number, number][]> => (
        getSavedAnswers(await getQuestions(competition, source, user?.token))
    );

    const getQuestionsAsFormFields = (questions: Question[], answers: Map<number, number>): ReactNode[] => {
        return questions.map(question => (
            <FormField key={question.questionId} label={<Header variant="h3">{question.text}</Header>}>
                <RadioGroup
                    onChange={({ detail }) => changeAnswers([[question.questionId, parseInt(detail.value, 10)]])}
                    value={`${answers.get(question.questionId)}`}
                    items={question.answers.map(answer => ({
                        label: answer.text,
                        value: `${answer.answerId}`
                    }))}
                />
            </FormField>
        ));
    };

    // Without the questions of this competition there may still be something not
    // saved in another one, and the links ask about it.
    if (getQuestionsError) {
        return (
            <>
                {unsavedModal}
                <Flashbar
                    items={[{
                        header: t("errors:questionsLoad"),
                        type: "error",
                        content: t("common:errors.tryReload"),
                        dismissible: false,
                    }]}
                />
            </>
        );
    }

    if (questionsIsLoading || !questions) {
        return (
            <>
                {unsavedModal}
                <Spinner />
            </>
        );
    }

    // Picks for another competition must not count here nor be sent.
    const answers = new Map([...getSavedAnswers(questions), ...picked].filter(([questionId]) => (
        questions.some(question => question.questionId === questionId)
    )));
    const missing = answers.size < questions.length
        ? t("questions:missing", {count: questions.length - answers.size})
        : undefined;

    return (
        <form onSubmit={e => e.preventDefault()}>
            {unsavedModal}
            <Form
                actions={
                    <SpaceBetween direction="horizontal" size="xs" alignItems="center">
                        {missing && <Box color="text-body-secondary">{missing}</Box>}
                        <Button formAction="none" variant="link" href="/">
                            {t("common:buttons.cancel")}
                        </Button>
                        <CopyFromLeagueButton
                            key={competition.code}
                            load={loadAnswers}
                            apply={changeAnswers}
                            setSubmitMessage={setSubmitMessage}
                        />
                        <SubmitAnswersButton
                            selectedAnswers={answers}
                            missing={missing}
                            competition={competition}
                            buttonEnabled={buttonEnabled}
                            setButtonEnabled={setButtonEnabled}
                            setSubmitMessage={setSubmitMessage}
                            buttonIconName={buttonIconName}
                            setButtonIconName={setButtonIconName}
                            onSaved={sent => setSaved(previous => new Map([
                                ...previous,
                                ...sent.map(({questionId, answerId}): [number, number] => [questionId, answerId])
                            ]))}
                        />
                    </SpaceBetween>
                }
            >
                <SpaceBetween direction="vertical" size="l">
                    {submitMessage && (
                        <SubmitFlashbar
                            submitMessage={submitMessage}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                    {getQuestionsAsFormFields(questions, answers)}
                </SpaceBetween>
            </Form>
        </form>
    );

};

export default QuestionsForm;
