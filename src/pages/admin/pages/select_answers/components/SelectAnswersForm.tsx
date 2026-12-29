import React, { ReactNode, useState } from "react";
import Competition from "model/Competition";
import { useQuery } from "react-query";
import getQuestions from "api/getQuestions";
import Form from "@cloudscape-design/components/form";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Question from "model/Question";
import Spinner from "@cloudscape-design/components/spinner";
import SelectAnswersButton from "pages/admin/pages/select_answers/components/SelectAnswersButton";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import Select from "@cloudscape-design/components/select";
import Flashbar from "@cloudscape-design/components/flashbar";
import { QuestionState } from "model/QuestionState";
import { useAuth } from "hooks/useAuth";
import SubmitFlashbar from "components/SubmitFlashbar";


interface SelectAnswersFormProps {
    competition: Competition;
}

const SelectAnswersForm: React.FC<SelectAnswersFormProps> = (props) => {

    const competition = props.competition;

    const [{ league, user }] = useAuth();

    // <LeagueRoute> wraps /admin/select_answers in App.tsx, so league is always defined here.
    const leagueForApi = league!;

    const [answers, setAnswers] = useState<Map<number, number>>(new Map());
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const {
        isLoading: questionsIsLoading,
        data: questions,
        error: getQuestionsError
    } = useQuery<Question[], Error>(`getQuestions-${competition.code}`, () => getQuestions(competition, leagueForApi, user?.token), {
        onSuccess: (returnedQuestions: Question[]) => {
            returnedQuestions.filter(question => {
                return question.state === QuestionState.ANSWERED && question.answerId !== undefined;
            }).forEach(question => {
                changeAnswers(
                    question.questionId,
                    question.answerId ? question.answerId : 0
                );
            });
        }
    });

    const changeAnswers = (questionId: number, answerId: number): void => {
        setAnswers(new Map(answers.set(questionId, answerId)));
        setButtonEnabled(true);
    }

    const getQuestionsAsFormFields = (questions: Question[]): ReactNode[] => {
        return questions.map(question => {
            const labelText: string = question.answers.filter(answer => {
                return answer.answerId === answers.get(question.questionId);
            }).find(text => text)?.text || "-";
            return (
                <FormField key={question.questionId} label={<Header variant="h2">{question.text}</Header>}>
                    <Select
                        selectedOption={{
                            label: `${labelText}`,
                            value: `${answers.get(question.questionId)}`
                        }}
                        onChange={({ detail }) => (
                            changeAnswers(question.questionId, parseInt(detail.selectedOption.value || "", 10))
                        )}
                        options={question.answers.map(answer => ({
                            label: answer.text,
                            value: `${answer.answerId}`
                        }))}
                        selectedAriaLabel="Selected"
                    />
                </FormField>
            )
        })
    }

    if (getQuestionsError) {
        return (
            <Flashbar
                items={[{
                    header: "Error al cargar las preguntas",
                    type: "error",
                    content: "Prueba a recargar la página.",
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

    return (
        <form onSubmit={e => e.preventDefault()}>
            <Form
                actions={
                    <SpaceBetween direction="horizontal" size="xs">
                        <Button formAction="none" variant="link" href="/">
                            Cancelar
                        </Button>
                        <SelectAnswersButton
                            selectedAnswers={answers}
                            numberOfQuestions={questions.length}
                            competition={competition}
                            buttonEnabled={buttonEnabled}
                            setButtonEnabled={setButtonEnabled}
                            setSubmitMessage={setSubmitMessage}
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
                    {questions && getQuestionsAsFormFields(questions)}
                </SpaceBetween>
            </Form>
        </form>
    );

};

export default SelectAnswersForm;