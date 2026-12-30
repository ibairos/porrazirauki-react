import React, { Dispatch, SetStateAction, useState } from "react";
import {useTranslation} from "react-i18next";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import Competition from "model/Competition";
import { useQuery } from "@tanstack/react-query";
import getCompetitions from "api/getCompetitions";
import Flashbar from "@cloudscape-design/components/flashbar";
import Spinner from "@cloudscape-design/components/spinner";
import { CompetitionState } from "model/CompetitionState";
import {useAuth} from "hooks/useAuth";
import useOnLoad from "hooks/useOnLoad";


interface CompetitionsSelectProps {
    selectedCompetition: Competition | undefined;
    setSelectedCompetition: Dispatch<SetStateAction<Competition | undefined>>;
    disabledStates: CompetitionState[];
    /** Code of the competition to start with, if it can be selected. */
    initialCode?: string;
    /** Without that code, it starts with one of these if there are any. */
    isPreferred?: (competition: Competition) => boolean;
}

/** The one being raced, or the one that closes first: several can be open, and the API sends the last created first. */
const getMostUrgent = (competitions: Competition[]): Competition | undefined => (
    competitions.find(({state}) => state === CompetitionState.STARTED)
    ?? competitions
        .filter(({closesAt}) => closesAt !== undefined)
        .sort((a, b) => a.closesAt! - b.closesAt!)[0]
    ?? competitions[0]
);

const arrangeCompetitions = (competitions: Competition[] | undefined): Map<number, Competition[]> => {
    const arranged: Map<number, Competition[]> = new Map<number, Competition[]>();

    competitions?.map(competition => {
        const result = arranged.get(competition.year || 0);
        if (result) {
            result.push(competition);
        } else {
            arranged.set(competition.year || 0, [competition]);
        }
    });

    arranged.forEach((value, key) => {
        arranged.set(key, value.sort((a, b) => (a.name || "") > (b.name || "") ? 1 : -1));
    });

    return arranged;
};

const arrangeCompetitionItemsByYear = (arrangedCompetitions: Map<number, Competition[]>, disabledStates: CompetitionState[]): SelectProps.OptionGroup[] => {
    const items: SelectProps.OptionGroup[] = [];
    arrangedCompetitions.forEach((comps: Competition[], year: number) => {
        items.push({
            label: `${year}`,
            options: comps.map(comp => ({
                label: comp.name,
                value: comp.code,
                disabled: disabledStates.includes(comp.state || CompetitionState.FINISHED)
            })),
            disabled: false
        });
    });

    return items;
};

const CompetitionsSelect: React.FC<CompetitionsSelectProps> = (props) => {

    const {t} = useTranslation(["common", "errors"]);
    const [{user}] = useAuth();
    const [selectedOption, setSelectedOption] = useState({});

    const {
        isLoading: competitionsIsLoading,
        data: competitions,
        error: getCompetitionsError
    } = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token)
    });

    useOnLoad(competitions, comps => {
        const selectableComps = comps.filter(competition => (
            !props.disabledStates.includes(competition.state || CompetitionState.FINISHED)
        ));
        // The list is loaded again when a phone gets its connection back, or
        // when a competition closes: that must not take the user away from
        // the one they chose, even if it can't be selected any more.
        const compToSelect = comps.find(competition => competition.code === props.selectedCompetition?.code)
            ?? selectableComps.find(competition => competition.code === props.initialCode)
            ?? getMostUrgent(selectableComps.filter(props.isPreferred ?? (() => true)))
            ?? getMostUrgent(selectableComps);
        compToSelect && changeCompetition({
            label: compToSelect.name,
            value: compToSelect.code
        }, comps);
    });

    const changeCompetition = (selected: SelectProps.Option, comps: Competition[]) => {
        setSelectedOption(selected);
        const selectedComp: Competition = comps?.filter(competition => (
            competition.code === selected.value
        ))[0];
        props.setSelectedCompetition(selectedComp);
    };

    if (getCompetitionsError) {
        return (
            <Flashbar
                items={[{
                    header: t("errors:competitionsLoad"),
                    type: "error",
                    content: t("common:errors.tryReload"),
                    dismissible: false,
                }]}
            />
        );
    }

    if (competitionsIsLoading || selectedOption === undefined) {
        return (
            <Spinner size="big" />
        );
    }

    return (
        <Select
            selectedOption={selectedOption}
            onChange={({ detail }) => (
                changeCompetition(detail.selectedOption, competitions || [])
            )}
            options={arrangeCompetitionItemsByYear(arrangeCompetitions(competitions), props.disabledStates)}
            selectedAriaLabel={t("common:common.selected")}
        />
    );
};

export default CompetitionsSelect;
