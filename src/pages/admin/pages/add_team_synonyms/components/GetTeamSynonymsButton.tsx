import React, {Dispatch, SetStateAction} from "react";
import Button from "@cloudscape-design/components/button";
import {useMutation} from "@tanstack/react-query";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Box from "@cloudscape-design/components/box";
import parseRiderList from "pages/admin/util/parseRiderList";
import Rider from "model/Rider";
import {useAuth} from "hooks/useAuth";
import TeamAndSynonyms from "model/TeamAndSynonyms";
import getTeamSynonyms from "api/getTeamSynonyms";
import Competition from "../../../../../model/Competition";


interface GetTeamSynonymsButtonProps {
    ridersText: string;
    setRidersText: Dispatch<SetStateAction<string>>;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    setTeamSynonyms: Dispatch<SetStateAction<TeamAndSynonyms[] | undefined>>;
    competition: Competition;
}

const GetTeamSynonymsButton: React.FC<GetTeamSynonymsButtonProps> = (props) => {

    const ridersText = props.ridersText;
    const competition = props.competition;

    const [{user}] = useAuth();

    const {
        mutate: getTeamSynonymsMutation,
        isPending: getTeamSynonymsIsLoading
    } = useMutation({
        mutationFn: (riders: Rider[]) => getTeamSynonyms(riders, competition, user?.token),
        onSuccess: (riderSynonyms: TeamAndSynonyms[]) => {
            props.setTeamSynonyms(riderSynonyms);
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error when getting rider synonyms",
                type: "error",
                content: "Try to refresh the page.",
            })
        },
        onSettled: () => {
            props.setButtonEnabled(false);
            props.setRidersText("");
        }
    });

    const submitRiders = () => {
        getTeamSynonymsMutation(parseRiderList(ridersText).riders);
    }

    return (
        <Box float="right">
            <Button
                disabled={!props.buttonEnabled || (ridersText === "")}
                iconAlign="left"
                loading={getTeamSynonymsIsLoading}
                variant="primary"
                onClick={submitRiders}
            >
                Submit
            </Button>
        </Box>
    );
};

export default GetTeamSynonymsButton;
