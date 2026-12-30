import React, { SetStateAction, Dispatch } from "react";
import Button from "@cloudscape-design/components/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Competition from "model/Competition";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import addQuestion from "api/addQuestion";
import Box from "@cloudscape-design/components/box";
import NewQuestion from "model/admin/NewQuestion";
import {useAuth} from "hooks/useAuth";


interface AddQuestionButtonProps {
    competition: Competition | undefined;
    question: NewQuestion;
    setQuestion: Dispatch<SetStateAction<NewQuestion>>;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddQuestionButton: React.FC<AddQuestionButtonProps> = (props) => {

    const competition = props.competition;
    const question = props.question;

    const [{user}] = useAuth();
    const queryClient = useQueryClient();

    const {
        mutate: addQuestionMutation,
        isPending: addQuestionIsLoading
    } = useMutation({
        mutationFn: (question: NewQuestion) => addQuestion(competition || {}, question, user?.token),
        onSuccess: () => {
            props.setSubmitMessage({
                header: "Question added correctly",
                type: "success",
                content: "",
            });
            // With the first one, the competition has something to answer.
            queryClient.invalidateQueries({queryKey: ["getCompetitions"]});
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error when adding question",
                type: "error",
                content: "Try to refresh the page.",
            })
        },
        onSettled: () => {
            props.setButtonEnabled(false);
            props.setQuestion({});
        }
    });

    const submitQuestion = () => {
        question && competition && addQuestionMutation(question);
    }

    return (
        <Box float="right">
            <Button
                disabled={!props.buttonEnabled || (Object.keys(question).length === 0 || !question.answers)}
                iconAlign="left"
                loading={addQuestionIsLoading}
                variant="primary"
                onClick={submitQuestion}
            >
                Submit
            </Button>
        </Box>
    );
};

export default AddQuestionButton;
