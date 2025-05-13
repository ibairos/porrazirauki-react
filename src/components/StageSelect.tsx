import React, {Dispatch, SetStateAction, useEffect, useState} from "react";
import Select, {SelectProps} from "@awsui/components-react/select";
import {OptionDefinition} from "@awsui/components-react/internal/components/option/interfaces";


interface StageSelectProps {
    setStage: Dispatch<SetStateAction<number>>;
    length: number | undefined;
    lastStage?: number | undefined;
}

const allStagesOption: SelectProps.Option = {
    value: "-1",
    label: "Todas las etapas"
};

const generalStageOption: SelectProps.Option = {
    value: "0",
    label: "General final"
};

const stageOptions = (length: number): SelectProps.Option[] =>
    [allStagesOption].concat([...Array(length).keys()].map(value => ({
        value: `${value + 1}`,
        label: `Etapa ${value + 1}`
    }))).concat([generalStageOption]);

const StageSelect: React.FC<StageSelectProps> = (props) => {

    const [selectedOption, setSelectedOption] = useState(props.lastStage !== undefined
        ? {
            value: `${props.lastStage + 1}`,
            label: `Etapa ${props.lastStage + 1}`
        } : allStagesOption);

    useEffect(() => {
        if (props.lastStage !== undefined) {
            props.setStage(props.lastStage + 1);
        }
    }, []);

    const changeStage = (selected: OptionDefinition) => {
        setSelectedOption(selected);
        props.setStage(parseInt(selected.value || "0"));
    }

    return (
        <Select
            selectedOption={selectedOption}
            onChange={({detail}) => (
                changeStage(detail.selectedOption)
            )}
            options={stageOptions(props.length || 21)}
            selectedAriaLabel="Selected"
        />
    );
}

export default StageSelect;
