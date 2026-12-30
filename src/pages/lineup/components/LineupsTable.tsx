import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Table, { TableProps } from "@cloudscape-design/components/table";
import Header from "@cloudscape-design/components/header";
import Competition from "model/Competition";
import { useQuery } from "@tanstack/react-query";
import useOnLoad from "hooks/useOnLoad";
import useTable from "hooks/useTable";
import Pagination from "@cloudscape-design/components/pagination";
import SpaceBetween from "@cloudscape-design/components/space-between";
import TextFilter from "@cloudscape-design/components/text-filter";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import League from "model/League";
import Rider from "model/Rider";
import getRiders from "api/getRiders";
import LineupsValue from "pages/lineup/components/LineupsValue";
import SubmitLineupsButton from "pages/lineup/components/SubmitLineupsButton";
import { getMissing, Team } from "pages/lineup/util/team";
import { IconProps } from "@cloudscape-design/components/icon";
import CompetitionsHeader from "components/CompetitionsHeader";
import CopyFromLeagueButton from "components/CopyFromLeagueButton";
import { useAuth } from "hooks/useAuth";
import FlagIcon from "components/icons/FlagIcon";
import {FIT_TO_TEXT, NO_BREAK_SPACE} from "common/const";
import {formatNumber} from "common/formatNumber";
import { FlashbarProps } from "@cloudscape-design/components";
import RiderAndTeam from "components/RiderAndTeam";
import RiderPopover from "components/RiderPopover";


interface LineupsTableProps {
    competition: Competition;
    team: Rider[];
    captain?: Rider;
    /** With the team that was saved, each time that the riders load. */
    onTeamLoad: (riders: Rider[], captain?: Rider) => void;
    onTeamChange: (riders: Rider[], captain?: Rider) => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    onSaved: (team: Team, isOnScreen: boolean) => void;
}

const columnDefinitions = (t: TFunction, tCommon: TFunction, isCompact: boolean): TableProps.ColumnDefinition<Rider>[] => [
    {
        id: "name",
        header: t("columns.name"),
        cell: (item: Rider) => isCompact ? <RiderAndTeam rider={item} /> : <RiderPopover rider={item} />,
        sortingField: "name"
    },
    {
        id: "team",
        header: t("columns.team"),
        cell: (item: Rider) => item.team || "-",
        sortingField: "team"
    },
    {
        id: "country",
        header: t("columns.country"),
        cell: (item: Rider) => item.country && <FlagIcon country={item.country}/>,
        sortingField: "country"
    },
    {
        id: "value",
        header: t("columns.value"),
        width: isCompact ? FIT_TO_TEXT : undefined,
        cell: (item: Rider) => `${formatNumber(item.value, 1)}${NO_BREAK_SPACE}${tCommon("common.million")}`,
        sortingField: "value"
    }
];

const LineupsTable: React.FC<LineupsTableProps> = (props) => {

    const {t} = useTranslation("lineup");
    const {t: tCommon} = useTranslation("common");
    const {competition, team, captain, onTeamChange} = props;

    const [{ league, user }] = useAuth();

    // <LeagueRoute> wraps /lineup in App.tsx, so league is always defined here.
    const leagueForApi = league!;

    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [buttonIconName, setButtonIconName] = useState<IconProps.Name | undefined>();

    // The result of the last save says nothing about a team changed since.
    useEffect(() => {
        setButtonEnabled(true);
        setButtonIconName(undefined);
    }, [team, captain]);

    const {
        isLoading: ridersIsLoading,
        data: riders,
        error: getRidersError
    } = useQuery<Rider[], Error>({
        queryKey: ["getRiders", competition.code],
        queryFn: () => getRiders(competition, leagueForApi, user?.token),
        // The saved riders are selected when they load. Switching back to a
        // competition must ask for them again: those kept from the first time
        // may be older than the last save.
        gcTime: 0,
        // But a phone getting its connection back must not: that would replace
        // the riders not saved yet.
        staleTime: Infinity
    });

    useOnLoad(riders, loaded => (
        props.onTeamLoad(loaded.filter(rider => rider.selected), loaded.find(rider => rider.captain))
    ));

    const {
        preferences,
        setPreferences,
        items,
        collectionProps,
        filterProps,
        paginationProps,
        collectionPreferencesProps,
        isCompact,
        columnProps
    } = useTable(riders || [], {
        phoneColumns: ["name", "value"],
        emptyStateSubtitle: getRidersError as Error,
        emptyStateTitle: t("empty"),
        pageSize: 50,
        filteringFields: ["name", "team", "country", "value"]
    });

    const loadTeam = async (source: League): Promise<Rider[]> => (
        (await getRiders(competition, source, user?.token)).filter(rider => rider.selected)
    );

    const applyTeam = (copied: Rider[]) => {
        // The table tells rows apart by reference, so select its own objects.
        const own = (riders || []).filter(rider => copied.some(({riderId}) => riderId === rider.riderId));
        const copiedCaptain = copied.find(rider => rider.captain);
        onTeamChange(own, own.find(rider => rider.riderId === copiedCaptain?.riderId));
    };

    const teamToSave: Team = { competition, riders: team, captain };
    const missing = getMissing(t, teamToSave);

    return (
        <Table
            {...collectionProps}
            {...columnProps}
            variant={isCompact ? "borderless" : "container"}
            loadingText={t("loading")}
            columnDefinitions={columnDefinitions(t, tCommon, isCompact)}
            items={items}
            loading={ridersIsLoading}
            header={
                <Header
                    counter={`(${team.length}/${competition.teamSize}) `}
                    info={<LineupsValue selectedRiders={team} budget={competition.budget ?? 0} />}
                    description={riders && missing.join(" · ")}
                    actions={
                        <SpaceBetween direction="horizontal" size="xs">
                            <CopyFromLeagueButton
                                key={competition.code}
                                load={loadTeam}
                                apply={applyTeam}
                                setSubmitMessage={props.setSubmitMessage}
                                disabled={!riders}
                            />
                            <SubmitLineupsButton
                                team={teamToSave}
                                missing={missing}
                                league={leagueForApi}
                                buttonEnabled={buttonEnabled}
                                setButtonEnabled={setButtonEnabled}
                                buttonIconName={buttonIconName}
                                setButtonIconName={setButtonIconName}
                                setSubmitMessage={props.setSubmitMessage}
                                onSaved={props.onSaved}
                            />
                        </SpaceBetween>
                    }
                >
                    <CompetitionsHeader competition={competition} />
                </Header>
            }
            selectionType="multi"
            onSelectionChange={({ detail }) => onTeamChange(detail.selectedItems as Rider[], captain)}
            selectedItems={team}
            pagination={
                <Pagination
                    {...paginationProps}
                    ariaLabels={{
                        nextPageLabel: tCommon("table.nextPage"),
                        previousPageLabel: tCommon("table.previousPage"),
                        pageLabel: pageNumber => tCommon("table.page", {page: pageNumber})
                    }}
                />
            }
            filter={
                <TextFilter
                    {...filterProps}
                    filteringPlaceholder={tCommon("table.filterPlaceholder")}
                />
            }
            preferences={
                <CollectionPreferences
                    {...collectionPreferencesProps}
                    preferences={preferences}
                    onConfirm={({ detail }) => setPreferences(detail)}
                />
            }
        />
    );
};

export default LineupsTable;
