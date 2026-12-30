import React, { SetStateAction, Dispatch } from "react";
import Button from "@cloudscape-design/components/button";
import { useMutation } from "@tanstack/react-query";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import addCompetition from "api/addCompetition";
import Box from "@cloudscape-design/components/box";
import {useAuth} from "hooks/useAuth";
import NewCompetition from "model/admin/NewCompetition";
import { isComplete } from "pages/admin/util/isComplete";
import { isValidStart } from "pages/admin/util/startTime";


interface AddCompetitionButtonProps {
    competition: NewCompetition;
    setCompetition: Dispatch<SetStateAction<NewCompetition>>;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddCompetitionButton: React.FC<AddCompetitionButtonProps> = (props) => {

    const competition = props.competition;
    const [{user}] = useAuth();

    const {
        mutate: addCompetitionMutation,
        isPending: addCompetitionIsLoading
    } = useMutation({
        mutationFn: (competition: NewCompetition) => addCompetition(competition, user?.token),
        onSuccess: () => {
            props.setSubmitMessage({
                header: "Competition added correctly",
                type: "success",
                content: "",
            })
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error when adding competition",
                type: "error",
                content: "Try to refresh the page.",
            })
        },
        onSettled: () => {
            props.setButtonEnabled(false);
            props.setCompetition({});
        }
    });

    const submitCompetition = () => {
        addCompetitionMutation(competition);
    }

    return (
        <Box float="right">
            <Button
                disabled={!props.buttonEnabled || !isValidStart(competition.startsAt)
                    || !isComplete(competition)}
                iconAlign="left"
                loading={addCompetitionIsLoading}
                variant="primary"
                onClick={submitCompetition}
            >
                Submit
            </Button>
        </Box>
    );
};

export default AddCompetitionButton;
