import React, {SetStateAction, Dispatch} from "react";
import Button from "@awsui/components-react/button";
import {useMutation} from "react-query";
import saveAnswers from "api/saveAnswers";
import Competition from "model/Competition";
import {FlashbarProps} from "@awsui/components-react/flashbar/interfaces";
import {useAuth} from "hooks/useAuth";
import {Navigate} from "react-router-dom";
import UserAnswer from "model/UserAnswer";
import parseUserAnswers from "../../admin/util/parseUserAnswers";


interface SubmitAnswersButtonProps {
    selectedAnswers: Map<number, number>;
    numberOfQuestions: number;
    competition: Competition;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const SubmitAnswersButton: React.FC<SubmitAnswersButtonProps> = (props) => {

    const selectedAnswers = props.selectedAnswers;
    const competition = props.competition;

    const [{league, user}] = useAuth();

    if (!league) {
        return (<Navigate to={"/"}/>);
    }

    const {
        mutate: callSaveAnswers,
        isLoading: saveAnswersIsLoading
    } = useMutation((answers: UserAnswer[]) => saveAnswers(competition, league, answers, user?.token), {
        onSuccess: () => {
            props.setSubmitMessage({
                header: "Preguntas guardadas correctamente",
                type: "success",
                content: "",
            })
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error al guardar las preguntas",
                type: "error",
                content: "Prueba a intentarlo de nuevo.",
            })
        },
        onSettled: () => {
            props.setButtonEnabled(false);
        }
    });

    const submitAnswers = () => {
        callSaveAnswers(parseUserAnswers(selectedAnswers));
    }

    return (
        <Button
            disabled={!props.buttonEnabled || (selectedAnswers.size < props.numberOfQuestions)}
            iconAlign="left"
            loading={saveAnswersIsLoading}
            variant="normal"
            onClick={submitAnswers}
        >
            Guardar
        </Button>
    );
};

export default SubmitAnswersButton;
