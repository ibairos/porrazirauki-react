import React, { ReactNode, useEffect, useState } from "react";
import {useTranslation} from "react-i18next";
import {useSearchParams} from "react-router-dom";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import Competition from "model/Competition";
import { useQuery } from "@tanstack/react-query";
import getCompetitions from "api/getCompetitions";
import Flashbar from "@cloudscape-design/components/flashbar";
import Spinner from "@cloudscape-design/components/spinner";
import { CompetitionState } from "model/CompetitionState";
import {useAuth} from "hooks/useAuth";
import useOnLoad from "hooks/useOnLoad";
import { COMPETITION_PARAM } from "common/competitionUrl";


interface CompetitionsSelectProps {
    selectedCompetition: Competition | undefined;
    /** With the one chosen, and again with the same one when the list is reloaded. */
    setSelectedCompetition: (competition: Competition) => void;
    disabledStates: CompetitionState[];
    /** Which ones there are to choose from. Without it, all of them. */
    isListed?: (competition: Competition) => boolean;
    /** What to show instead when none of those can be selected. */
    empty?: ReactNode;
}

/** The one being raced, or the one that closes first: several can be open, and the API sends the last created first. */
const getMostUrgent = (competitions: Competition[]): Competition | undefined => (
    competitions.find(({state}) => state === CompetitionState.STARTED)
    ?? competitions
        .filter(({closesAt}) => closesAt !== undefined)
        .sort((a, b) => a.closesAt! - b.closesAt!)[0]
    ?? competitions[0]
);

const arrangeCompetitions = (competitions: Competition[]): Map<number, Competition[]> => {
    const arranged: Map<number, Competition[]> = new Map<number, Competition[]>();

    competitions.map(competition => {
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

/**
 * The one chosen here is kept in the address of the page, which survives a
 * reload, can be shared, and is where the menu takes it from for the next page.
 */
const CompetitionsSelect: React.FC<CompetitionsSelectProps> = (props) => {

    const {t} = useTranslation(["common", "errors"]);
    const [{user}] = useAuth();
    const {selectedCompetition} = props;
    const [searchParams, setSearchParams] = useSearchParams();
    const codeInUrl = searchParams.get(COMPETITION_PARAM);
    const [chosenCode, setChosenCode] = useState<string>();

    useEffect(() => {
        // Not before the page has changed to it, because it may ask first. And
        // never the one it starts with: each page has a different one to prefer.
        if (chosenCode && chosenCode === selectedCompetition?.code && chosenCode !== codeInUrl) {
            setSearchParams(params => {
                params.set(COMPETITION_PARAM, chosenCode);
                return params;
            }, {replace: true});
        }
    }, [chosenCode, selectedCompetition?.code, codeInUrl, setSearchParams]);

    const {
        isLoading: competitionsIsLoading,
        data: competitions,
        error: getCompetitionsError
    } = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token)
    });

    const getListed = (comps: Competition[]) => comps.filter(props.isListed ?? (() => true));
    const getSelectable = (comps: Competition[]) => getListed(comps).filter(({state}) => (
        !props.disabledStates.includes(state || CompetitionState.FINISHED)
    ));

    useOnLoad(competitions, comps => {
        const selectableComps = getSelectable(comps);
        // The list is loaded again when a phone gets its connection back, or
        // when a competition closes: that must not take the user away from
        // the one they chose, even if it can't be selected any more.
        const compToSelect = comps.find(competition => competition.code === selectedCompetition?.code)
            ?? selectableComps.find(competition => competition.code === codeInUrl)
            ?? getMostUrgent(selectableComps);
        compToSelect && props.setSelectedCompetition(compToSelect);
    });

    const choose = ({ value }: SelectProps.Option) => {
        const chosen = competitions?.find(({ code }) => code === value);
        if (chosen) {
            setChosenCode(chosen.code);
            props.setSelectedCompetition(chosen);
        }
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

    if (competitionsIsLoading) {
        return (
            <Spinner size="big" />
        );
    }

    if (props.empty && !selectedCompetition && !getSelectable(competitions ?? []).length) {
        return props.empty;
    }

    return (
        <Select
            // The one of the page, which can refuse to change it.
            selectedOption={selectedCompetition ? { label: selectedCompetition.name, value: selectedCompetition.code } : null}
            onChange={({ detail }) => choose(detail.selectedOption)}
            options={arrangeCompetitionItemsByYear(arrangeCompetitions(getListed(competitions ?? [])), props.disabledStates)}
            selectedAriaLabel={t("common:common.selected")}
        />
    );
};

export default CompetitionsSelect;
