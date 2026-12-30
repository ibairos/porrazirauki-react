import React, { SetStateAction, Dispatch } from "react";
import { AxiosError } from "axios";
import Button from "@cloudscape-design/components/button";
import { useMutation } from "@tanstack/react-query";
import Competition from "model/Competition";
import PointsReport from "model/admin/PointsReport";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import addPoints from "api/addPoints";
import Box from "@cloudscape-design/components/box";
import {getCompetitionUrl} from "common/competitionUrl";
import {useAuth} from "hooks/useAuth";
import {describeReport} from "pages/admin/util/describeReport";


interface AddPointsButtonProps {
    competition: Competition;
    stage: number;
    buttonEnabled: boolean;
    isTTT: boolean;
    useAlternateSource: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddPointsButton: React.FC<AddPointsButtonProps> = (props) => {

    const competition = props.competition;
    const stage = props.stage;
    const isTTT = props.isTTT;
    const useAlternateSource = props.useAlternateSource;

    const [{user}] = useAuth();

    const {
        mutate: addPointsMutation,
        isPending: addPointsIsLoading
    } = useMutation<PointsReport, AxiosError<{description?: string}>>({
        mutationFn: () => addPoints(competition, stage, isTTT, useAlternateSource, user?.token),
        onMutate: () => props.setSubmitMessage(undefined),
        onSuccess: (report) => {
            props.setSubmitMessage({
                header: "Points added correctly",
                type: "success",
                content: describeReport(report).map(sentence => <div key={sentence}>{sentence}</div>),
                action: report.withoutCombative.length > 0 && (
                    <Button href={getCompetitionUrl("/admin/set_combative", competition.code)}>
                        Set by hand
                    </Button>
                )
            });
            props.setButtonEnabled(false);
        },
        // The button stays enabled: most of the time the stage isn't over yet
        // or a rider needs a synonym, and the way out is to try again.
        onError: (error) => {
            props.setSubmitMessage({
                header: "Error when adding points",
                type: "error",
                content: error.response?.data?.description || "Try to refresh the page.",
            })
        }
    });

    const submitPoints = () => {
        addPointsMutation();
    }

    return (
        <Box float="right">
            <Button
                disabled={!props.buttonEnabled}
                iconAlign="left"
                loading={addPointsIsLoading}
                variant="primary"
                onClick={submitPoints}
            >
                Submit
            </Button>
        </Box>
    );
};

export default AddPointsButton;
