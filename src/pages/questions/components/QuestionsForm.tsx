import React, { ReactNode, useState } from "react";
import {useTranslation} from "react-i18next";
import Competition from "model/Competition";
import { useQuery } from "react-query";
import getQuestions from "api/getQuestions";
import Form from "@awsui/components-react/form";
import SpaceBetween from "@awsui/components-react/space-between";
import Button from "@awsui/components-react/button";
import FormField from "@awsui/components-react/form-field";
import RadioGroup from "@awsui/components-react/radio-group";
import Question from "model/Question";
import Spinner from "@awsui/components-react/spinner";
import { Flashbar, FlashbarProps, Header, IconProps } from "@awsui/components-react";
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
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const leagueForApi = league!;

    const [answers, setAnswers] = useState<Map<number, number>>(new Map());
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const [buttonIconName, setButtonIconName] = useState<IconProps.Name | undefined>();

    const {
        isLoading: questionsIsLoading,
        data: questions,
        error: getQuestionsError
    } = useQuery<Question[], Error>(`getQuestions-${competition.code}`, () => getQuestions(competition, leagueForApi, user?.token), {
        // onSuccess fills in the saved answers. Fetching again, for example when
        // a phone gets its connection back, would replace the ones not saved yet.
        staleTime: Infinity,
        onSuccess: (returnedQuestions: Question[]) => changeAnswers(getSavedAnswers(returnedQuestions))
    });

    const getSavedAnswers = (questions: Question[]): [number, number][] => (
        questions.flatMap(question => question.answers
            .filter(answer => answer.selected)
            .map((answer): [number, number] => [question.questionId, answer.answerId])
        )
    );

    const changeAnswers = (changes: [questionId: number, answerId: number][]): void => {
        setAnswers(previous => new Map([...Array.from(previous), ...changes]));
        setButtonEnabled(true);
        setButtonIconName(undefined);
    };

    const loadAnswers = async (source: League): Promise<[number, number][]> => (
        getSavedAnswers(await getQuestions(competition, source, user?.token))
    );

    const getQuestionsAsFormFields = (questions: Question[]): ReactNode[] => {
        return questions.map(question => (
            <FormField key={question.questionId} label={<Header variant="h2">{question.text}</Header>}>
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

    // `answers` survives switching competition in the selector above, so it can
    // hold picks for another one. Those must not count here nor be sent.
    const competitionAnswers = new Map(
        Array.from(answers).filter(([questionId]) => (
            questions.some(question => question.questionId === questionId)
        ))
    );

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
                            selectedAnswers={competitionAnswers}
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
                    {getQuestionsAsFormFields(questions)}
                </SpaceBetween>
            </Form>
        </form>
    );

};

export default QuestionsForm;
