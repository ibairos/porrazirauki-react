import React, {useEffect} from "react";
import {useTranslation} from "react-i18next";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import Competition from "model/Competition";
import {RaceKind} from "model/RaceKind";


/** Every stage together. */
const ALL = -1;
/** The number of the final classifications. */
const FINAL = 0;

interface StageSelectProps {
    competition: Competition;
    stage: number;
    setStage: (stage: number) => void;
    /** Chooses the next one to score by itself. */
    startsWithNext?: boolean;
}

/** The last stage is -1 while there is none with points. After the last one come the final classifications. */
const getNextStage = ({kind, lastStage = -1, numberOfStages = 21}: Competition): number => {
    if (kind === RaceKind.ONE_DAY || lastStage < 0) {
        return 1;
    }
    return lastStage === FINAL || lastStage >= numberOfStages ? FINAL : lastStage + 1;
};

/** Nothing in a race of one day: there is nothing to choose. */
const StageSelect: React.FC<StageSelectProps> = ({competition, stage, setStage, startsWithNext = false}) => {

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
        {value: `${ALL}`, label: t("stages.all")},
        ...[...Array(competition.numberOfStages || 21).keys()].map(index => ({
            value: `${index + 1}`,
            label: t("stages.stageN", {n: index + 1})
        })),
        {value: `${FINAL}`, label: t("stages.overall")}
    ];

    return (
        <Select
            selectedOption={options.find(({value}) => value === `${stage}`) ?? null}
            onChange={({detail}) => setStage(Number(detail.selectedOption.value))}
            options={options}
            selectedAriaLabel={t("common.selected")}
        />
    );
};

export default StageSelect;
