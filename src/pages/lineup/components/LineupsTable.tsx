import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import { TEAM_SIZE } from "common/const";
import Table, { TableProps } from "@awsui/components-react/table";
import Header from "@awsui/components-react/header";
import Competition from "model/Competition";
import { useQuery } from "react-query";
import useTable from "hooks/useTable";
import Pagination from "@awsui/components-react/pagination";
import SpaceBetween from "@awsui/components-react/space-between";
import TextFilter from "@awsui/components-react/text-filter";
import CollectionPreferences from "@awsui/components-react/collection-preferences";
import League from "model/League";
import Rider from "model/Rider";
import getRiders from "api/getRiders";
import LineupsValue from "pages/lineup/components/LineupsValue";
import SubmitLineupsButton from "pages/lineup/components/SubmitLineupsButton";
import { IconProps } from "@awsui/components-react/icon/interfaces";
import CompetitionsHeader from "components/CompetitionsHeader";
import CopyFromLeagueButton from "components/CopyFromLeagueButton";
import { useAuth } from "hooks/useAuth";
import FlagIcon from "components/icons/FlagIcon";
import {formatNumber} from "common/formatNumber";
import { FlashbarProps } from "@awsui/components-react";
import RiderPopover from "components/RiderPopover";


interface LineupsTableProps {
    competition: Competition;
    team: Rider[];
    captain?: Rider;
    onTeamChange: (riders: Rider[], captain?: Rider) => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    onSaved: (competition: Competition) => void;
}

const columnDefinitions = (t: TFunction, tCommon: TFunction): TableProps.ColumnDefinition<Rider>[] => [
    {
        id: "name",
        header: t("columns.name"),
        cell: (item: Rider) => <RiderPopover rider={item} />,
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
        cell: (item: Rider) => `${formatNumber(item.value, 1)} ${tCommon("common.million")}`,
        sortingField: "value"
    }
];

const LineupsTable: React.FC<LineupsTableProps> = (props) => {

    const {t} = useTranslation("lineup");
    const {t: tCommon} = useTranslation("common");
    const {competition, team, captain, onTeamChange} = props;

    const [{ league, user }] = useAuth();

    // <LeagueRoute> wraps /lineup in App.tsx, so league is always defined here.
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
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
    } = useQuery<Rider[], Error>(`getRiders-${competition.code}`, () => getRiders(competition, leagueForApi, user?.token), {
        // onSuccess selects the saved riders, and it only runs after a fetch.
        // Reusing cached data when the user switches back to a competition
        // would leave the other one's riders selected.
        cacheTime: 0,
        // For the same reason, a phone getting its connection back must not
        // fetch again: that would replace the riders not saved yet.
        staleTime: Infinity,
        onSuccess: (returnedRiders: Rider[]) => {
            onTeamChange(returnedRiders.filter(rider => rider.selected), returnedRiders.find(rider => rider.captain));
        }
    });

    const {
        preferences,
        setPreferences,
        items,
        collectionProps,
        filterProps,
        paginationProps,
        collectionPreferencesProps
    } = useTable(riders || [], {
        emptyStateSubtitle: getRidersError as Error,
        emptyStateTitle: t("empty"),
        pageSize: 50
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

    return (
        <Table
            {...collectionProps}
            loadingText={t("loading")}
            columnDefinitions={columnDefinitions(t, tCommon)}
            items={items}
            loading={ridersIsLoading}
            wrapLines={false}
            header={
                <Header
                    counter={`(${team.length}/${TEAM_SIZE}) `}
                    info={<LineupsValue selectedRiders={team} />}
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
                                selectedRiders={team}
                                captain={captain}
                                competition={competition}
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
