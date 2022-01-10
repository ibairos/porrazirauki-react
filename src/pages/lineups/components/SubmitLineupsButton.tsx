import React, { SetStateAction, Dispatch } from "react";
import Rider from "model/Rider";
import Button from "@awsui/components-react/button";
import { useQuery } from "react-query";
import saveLineups from "api/saveRiders";
import Competition from "model/Competition";
import { IconProps } from "@awsui/components-react";
import League from "model/League";


interface SubmitLineupsButtonProps {
    selectedRiders: Rider[];
    competition: Competition;
    league: League;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    buttonIconName: IconProps.Name | undefined;
    setButtonIconName: Dispatch<SetStateAction<IconProps.Name | undefined>>;
}

const SubmitLineupsButton: React.FC<SubmitLineupsButtonProps> = (props) => {

    const selectedRiders = props.selectedRiders;
    const competition = props.competition;
    const league = props.league;

    const {
        isLoading: saveLineupsIsLoading,
        refetch: callSaveLineups
    } = useQuery(`saveLineups-${selectedRiders.map(rider => rider.id)}`, () => saveLineups(competition, league, selectedRiders), {
        enabled: false,
        onSuccess: () => {
            props.setButtonIconName("status-positive");
        },
        onError: () => {
            props.setButtonIconName("status-negative");
        },
        onSettled: () => {
            props.setButtonEnabled(false);
        }
    });

    const saveRiders = () => {
        callSaveLineups();
    }

    const ridersValue: number = selectedRiders.length
        ? selectedRiders
            .map((item: { value: number; }) => item.value)
            .reduce((previousValue: number, currentValue: number) => previousValue + currentValue)
        : 0;

    return (
        <Button
            disabled={!props.buttonEnabled || (ridersValue > 151 || selectedRiders.length != 2)} // TODO change this
            iconAlign="left"
            iconName={props.buttonIconName}
            loading={saveLineupsIsLoading}
            variant="normal"
            onClick={saveRiders}
        >
            Guardar
        </Button>
    );
};

export default SubmitLineupsButton;
