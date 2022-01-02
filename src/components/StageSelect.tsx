import * as React from "react";
import Select, { SelectProps } from "@awsui/components-react/select";
import { Dispatch, SetStateAction, useState } from "react";
import { OptionDefinition } from "@awsui/components-react/internal/components/option/interfaces";


interface CompetitionsSelectProps {
    setStage: Dispatch<SetStateAction<number>>;
}

const generalStageOption: SelectProps.Option = {
    value: "-1",
    label: "General"
};
const stageOptions: SelectProps.Option[] = [generalStageOption].concat([...Array(21).keys()].map(value => ({
    value: `${value + 1}`,
    label: `${value + 1}`
})));

const CompetitionsSelect: React.FC<CompetitionsSelectProps> = (props) => {

    const [selectedOption, setSelectedOption] = useState(generalStageOption);

    const changeStage = (selected: OptionDefinition) => {
        setSelectedOption(selected);
        props.setStage(parseInt(selected.value || "-1"));
    }

    return (
        <Select
            name="Etapa"
            selectedOption={selectedOption}
            onChange={({ detail }) => (
                changeStage(detail.selectedOption)
            )}
            options={stageOptions}
            selectedAriaLabel="Selected"
        />
    );
}

export default CompetitionsSelect;
