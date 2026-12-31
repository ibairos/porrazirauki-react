import React from "react";
import {useTranslation} from "react-i18next";
import FormField from "@cloudscape-design/components/form-field";
import Select from "@cloudscape-design/components/select";
import {RaceKind} from "model/RaceKind";


interface RaceKindFieldProps {
    kind: RaceKind | undefined;
    onChange: (kind: RaceKind) => void;
}

const RaceKindField: React.FC<RaceKindFieldProps> = ({kind, onChange}) => {

    const {t} = useTranslation(["admin", "common"]);
    const options = [RaceKind.GRAND_TOUR, RaceKind.ONE_WEEK, RaceKind.ONE_DAY].map(value => ({
        value,
        label: t(`race.kinds.${value}`)
    }));

    return (
        <FormField label={t("race.kind")} description={t("race.kindHint")}>
            <Select
                options={options}
                selectedOption={options.find(({value}) => value === kind) ?? null}
                placeholder={t("race.chooseKind")}
                onChange={({detail}) => onChange(detail.selectedOption.value as RaceKind)}
                selectedAriaLabel={t("common:common.selected")}
            />
        </FormField>
    );
};

export default RaceKindField;
