import React, { SetStateAction, Dispatch } from "react";
import Button from "@cloudscape-design/components/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Competition from "model/Competition";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import editCompetition from "api/editCompetition";
import Box from "@cloudscape-design/components/box";
import {useAuth} from "hooks/useAuth";
import { isComplete } from "pages/admin/util/isComplete";
import { isValidStart } from "pages/admin/util/startTime";


interface EditCompetitionButtonProps {
    competition: Competition | undefined;
    setCompetition: Dispatch<SetStateAction<Competition | undefined>>;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const EditCompetitionButton: React.FC<EditCompetitionButtonProps> = (props) => {

    const competition = props.competition;

    const [{user}] = useAuth();
    const queryClient = useQueryClient();

    const {
        mutate: editCompetitionMutation,
        isPending: editCompetitionIsLoading
    } = useMutation({
        mutationFn: (competition: Competition) => editCompetition(competition, user?.token),
        onSuccess: () => {
            props.setSubmitMessage({
                header: "Competition edited correctly",
                type: "success",
                content: "",
            });
            // Otherwise, coming back to this competition would bring back what
            // it had before, and saving anything else would undo this.
            queryClient.invalidateQueries({queryKey: ["getCompetitions"]});
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error when editing competition",
                type: "error",
                content: "Try to refresh the page.",
            })
        },
        onSettled: () => {
            props.setButtonEnabled(false);
        }
    });

    const submitEditCompetition = () => {
        competition && editCompetitionMutation(competition);
    }

    return (
        <Box float="right">
            <Button
                disabled={!props.buttonEnabled || !isValidStart(competition?.startsAt)
                    || !competition || !isComplete(competition)}
                iconAlign="left"
                loading={editCompetitionIsLoading}
                variant="primary"
                onClick={submitEditCompetition}
            >
                Submit
            </Button>
        </Box>
    );
};

export default EditCompetitionButton;
