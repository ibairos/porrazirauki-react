import React, {useEffect} from "react";
import {useTranslation} from "react-i18next";
import FormField from "@cloudscape-design/components/form-field";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import {FINAL_STAGE, getNextStage} from "common/stages";
import Competition from "model/Competition";
import {RaceKind} from "model/RaceKind";


/** Every stage together. */
const ALL = -1;

interface StageSelectProps {
    competition: Competition;
    stage: number;
    setStage: (stage: number) => void;
    /** To score one: it chooses the next by itself, and there is no way to choose them all. */
    startsWithNext?: boolean;
    label?: string;
}

/** Nothing in a race of one day: there is nothing to choose. */
const StageSelect: React.FC<StageSelectProps> = ({competition, stage, setStage, startsWithNext = false, label}) => {

    const {t} = useTranslation("common");
    const nextStage = getNextStage(competition);

    useEffect(() => {
        if (startsWithNext) {
            setStage(nextStage);
        }
    }, [startsWithNext, competition.code, nextStage, setStage]);

    if (competition.kind === RaceKind.ONE_DAY) {
        return null;
    }

    const options: SelectProps.Option[] = [
        ...startsWithNext ? [] : [{value: `${ALL}`, label: t("stages.all")}],
        ...[...Array(competition.numberOfStages || 21).keys()].map(index => ({
            value: `${index + 1}`,
            label: t("stages.stageN", {n: index + 1})
        })),
        {value: `${FINAL_STAGE}`, label: t("stages.overall")}
    ];

    const select = (
        <Select
            selectedOption={options.find(({value}) => value === `${stage}`) ?? null}
            onChange={({detail}) => setStage(Number(detail.selectedOption.value))}
            options={options}
            selectedAriaLabel={t("common.selected")}
        />
    );
    return label ? <FormField label={label}>{select}</FormField> : select;
};

export default StageSelect;
