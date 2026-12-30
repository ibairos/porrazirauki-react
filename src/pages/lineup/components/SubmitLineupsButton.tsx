import React, {SetStateAction, Dispatch, useRef} from "react";
import {useTranslation} from "react-i18next";
import Rider from "model/Rider";
import Button from "@cloudscape-design/components/button";
import {useMutation} from "@tanstack/react-query";
import saveLineups from "api/saveLineups";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import Competition from "model/Competition";
import {Feature, hasFeature} from "model/Feature";
import {FlashbarProps, IconProps} from "@cloudscape-design/components";
import League from "model/League";
import {useAuth} from "hooks/useAuth";
import {BUDGET_ROUNDING} from "common/const";


interface SubmitLineupsButtonProps {
    selectedRiders: Rider[];
    captain?: Rider;
    competition: Competition;
    league: League;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    buttonIconName: IconProps.Name | undefined;
    setButtonIconName: Dispatch<SetStateAction<IconProps.Name | undefined>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    onSaved: (competition: Competition) => void;
}

const SubmitLineupsButton: React.FC<SubmitLineupsButtonProps> = (props) => {

    const {t} = useTranslation(["lineup", "common", "errors"]);
    const {selectedRiders, captain} = props;
    const competition = props.competition;
    const league = props.league;

    const [{user}] = useAuth();

    // The team on screen when a save ends can differ from the one it sent.
    const onScreen = useRef({selectedRiders, captain});
    onScreen.current = {selectedRiders, captain};

    const {
        isPending: saveLineupsIsLoading,
        mutate: callSaveLineups
    } = useMutation({
        mutationFn: (saved: {riders: Rider[], captain?: Rider}) => saveLineups(competition, league, saved.riders, saved.captain, user?.token),
        onSuccess: (_response, saved) => {
            props.setSubmitMessage({
                header: t("lineup:saveSuccess"),
                type: "success",
                content: "",
            });
            if (onScreen.current.selectedRiders === saved.riders && onScreen.current.captain === saved.captain) {
                props.setButtonIconName("status-positive");
                props.setButtonEnabled(false);
                props.onSaved(competition);
            }
        },
        onError: (error) => {
            const hasStarted = error instanceof CompetitionStartedError;
            props.setSubmitMessage({
                header: t("errors:saveLineup"),
                type: "error",
                content: hasStarted ? t("errors:competitionStarted") : t("common:errors.tryAgain"),
            });
            props.setButtonIconName("status-negative");
            props.setButtonEnabled(!hasStarted);
        }
    });

    const ridersValue: number = selectedRiders.length
        ? selectedRiders
            .map((item: { value: number; }) => item.value)
            .reduce((previousValue: number, currentValue: number) => previousValue + currentValue)
        : 0;
    const {teamSize, budget = 0} = competition;
    const isTeamValid = ridersValue <= budget + BUDGET_ROUNDING && selectedRiders.length === teamSize;
    const isCaptainMissing = hasFeature(competition, Feature.CAPTAIN) && !captain;

    return (
        <Button
            disabled={!props.buttonEnabled || !isTeamValid || isCaptainMissing}
            disabledReason={isTeamValid && isCaptainMissing ? t("lineup:captain.missing") : undefined}
            iconAlign="left"
            iconName={props.buttonIconName}
            loading={saveLineupsIsLoading}
            variant="primary"
            onClick={() => callSaveLineups({riders: selectedRiders, captain})}
        >
            {t("common:buttons.save")}
        </Button>
    );
};

export default SubmitLineupsButton;
