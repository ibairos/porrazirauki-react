import React, { SetStateAction, Dispatch } from "react";
import Button from "@awsui/components-react/button";
import { useMutation } from "react-query";
import Competition from "model/Competition";
import { FlashbarProps } from "@awsui/components-react/flashbar/interfaces";
import addCompetition from "api/addCompetition";
import Box from "@awsui/components-react/box";
import {useAuth} from "../../../../../hooks/useAuth";


interface AddCompetitionButtonProps {
    competition: Competition;
    setCompetition: Dispatch<SetStateAction<Competition>>;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddCompetitionButton: React.FC<AddCompetitionButtonProps> = (props) => {

    const competition = props.competition;
    const [{user}] = useAuth();

    const {
        mutate: addCompetitionMutation,
        isLoading: addCompetitionIsLoading
    } = useMutation((competition: Competition) => addCompetition(competition, user?.token), {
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
    }
    );

    const submitCompetition = () => {
        addCompetitionMutation(competition);
    }

    return (
        <Box float="right">
            <Button
                disabled={!props.buttonEnabled || (competition === {})}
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
