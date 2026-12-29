import React, { ReactNode, useEffect, useState } from "react";
import {useTranslation} from "react-i18next";
import Competition from "model/Competition";
import { useQuery } from "@tanstack/react-query";
import getQuestions from "api/getQuestions";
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

    if (getQuestionsError) {
        return (
            <Flashbar
                items={[{
                    header: t("errors:questionsLoad"),
                    type: "error",
                    content: t("common:errors.tryReload"),
                    dismissible: false,
                }]}
            />
        );
    }

    if (questionsIsLoading || !questions) {
        return (
            <Spinner />
        );
    }

    // Picks for another competition must not count here nor be sent.
    const answers = new Map([...getSavedAnswers(questions), ...picked].filter(([questionId]) => (
        questions.some(question => question.questionId === questionId)
    )));

    return (
        <form onSubmit={e => e.preventDefault()}>
            <Form
                actions={
                    <SpaceBetween direction="horizontal" size="xs">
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
                            numberOfQuestions={questions.length}
                            competition={competition}
                            buttonEnabled={buttonEnabled}
                            setButtonEnabled={setButtonEnabled}
                            setSubmitMessage={setSubmitMessage}
                            buttonIconName={buttonIconName}
                            setButtonIconName={setButtonIconName}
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
