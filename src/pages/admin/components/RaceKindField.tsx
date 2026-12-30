import React from "react";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import Select from "@cloudscape-design/components/select";
import {RaceKind} from "model/RaceKind";


const OPTIONS = [
    {value: RaceKind.GRAND_TOUR, label: "Grand tour"},
    {value: RaceKind.ONE_WEEK, label: "One-week race"},
    {value: RaceKind.ONE_DAY, label: "One-day race"}
];

interface RaceKindFieldProps {
    kind: RaceKind | undefined;
    onChange: (kind: RaceKind) => void;
}

const RaceKindField: React.FC<RaceKindFieldProps> = ({kind, onChange}) => (
    <FormField
        label={<Header variant="h2">Kind</Header>}
        description="It decides the points, and the size and the budget of the lineups. Don't change it once there are lineups."
    >
        <Select
            options={OPTIONS}
            selectedOption={OPTIONS.find(({value}) => value === kind) ?? null}
            placeholder="Choose one"
            onChange={({detail}) => onChange(detail.selectedOption.value as RaceKind)}
        />
    </FormField>
);

export default RaceKindField;
