import React from "react";
import {useTranslation} from "react-i18next";
import Select, {SelectProps} from "@cloudscape-design/components/select";


interface SearchableSelectProps {
    options: SelectProps.Option[];
    value: string | undefined;
    onChange: (value: string | undefined) => void;
    placeholder: string;
}

/** To choose one by its name, among too many to look through. */
const SearchableSelect: React.FC<SearchableSelectProps> = ({options, value, onChange, placeholder}) => {

    const {t} = useTranslation("common");

    return (
        <Select
            options={options}
            selectedOption={options.find(option => option.value === value) ?? null}
            onChange={({detail}) => onChange(detail.selectedOption.value)}
            placeholder={placeholder}
            filteringType="auto"
            filteringPlaceholder={t("table.filterByNamePlaceholder")}
            empty={t("table.noMatch")}
            selectedAriaLabel={t("common.selected")}
        />
    );
};

export default SearchableSelect;
