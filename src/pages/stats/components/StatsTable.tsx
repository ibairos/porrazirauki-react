import React from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Table, { TableProps } from "@cloudscape-design/components/table";
import Competition from "model/Competition";
import StatsItem from "model/StatsItem";
import getStats from "api/getStats";
import { useQuery } from "@tanstack/react-query";
import TextFilter from "@cloudscape-design/components/text-filter";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import useTable from "hooks/useTable";
import Pagination from "@cloudscape-design/components/pagination";
import CompetitionsHeader from "components/CompetitionsHeader";
import {useAuth} from "hooks/useAuth";
import Rider from "model/Rider";
import FlagIcon from "components/icons/FlagIcon";
import {FIT_TO_TEXT} from "common/const";
import {formatNumber} from "common/formatNumber";
import RiderAndTeam from "components/RiderAndTeam";
import RiderPopover from "components/RiderPopover";


interface StatsTableProps {
    competition: Competition;
}

const buildColumnDefinitions = (t: TFunction, tCommon: TFunction, isCompact: boolean): TableProps.ColumnDefinition<StatsItem>[] => [
    {
        id: "name",
        header: t("columns.name"),
        cell: (item: StatsItem) => isCompact ? <RiderAndTeam rider={item} showValue /> : <RiderPopover rider={item} />,
        // On a phone, the arrow takes the room of the name.
        sortingField: isCompact ? undefined : "name"
    },
    {
        id: "team",
        header: t("columns.team"),
        cell: (item: StatsItem) => item.team,
        sortingField: "team"
    },
    {
        id: "country",
        header: t("columns.country"),
        cell: (item: Rider) => item.country && <FlagIcon country={item.country}/>,
        sortingField: "country"
    },
    {
        id: "points",
        header: t("columns.points"),
        width: isCompact ? FIT_TO_TEXT : undefined,
        cell: (item: StatsItem) => item.points,
        sortingField: "points"
    },
    {
        id: "value",
        header: t("columns.value"),
        cell: (item: StatsItem) => `${item.value} ${tCommon("common.million")}`,
        sortingField: "value"
    },
    {
        id: "efficiency",
        header: t("columns.efficiency"),
        cell: (item: StatsItem) => formatNumber(item.efficiency, 2),
        sortingField: "efficiency"
    },
    {
        id: "ideal",
        header: t("columns.ideal"),
        cell: (item: StatsItem) => item.ideal ? tCommon("yes") : tCommon("no"),
        sortingField: "ideal"
    },
    {
        id: "pickedPercentage",
        header: t("columns.pickedPercentage"),
        cell: (item: StatsItem) => item.pickedPercentage ? `${formatNumber(item.pickedPercentage, 2)} %` : "-",
        sortingField: "pickedPercentage"
    },
];

const StatsTable: React.FC<StatsTableProps> = (props) => {

    const {t} = useTranslation("stats");
    const {t: tCommon} = useTranslation("common");
    const competition = props.competition;

    const [{user}] = useAuth();

    const {
        isLoading: statsIsLoading,
        data: stats,
        error: getStatsError
    } = useQuery<StatsItem[], Error>({
        queryKey: ["getStats", competition.code],
        queryFn: () => getStats(competition, user?.token)
    });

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
    } = useTable(stats || [], {
        phoneColumns: ["name", "points"],
        emptyStateSubtitle: getStatsError as Error,
        emptyStateTitle: t("empty"),
        pageSize: 50,
        filteringFields: ["name", "team", "country", "points", "value"]
    });


    return (
        <Table
            {...collectionProps}
            {...columnProps}
            variant={isCompact ? "borderless" : "container"}
            loadingText={t("loading")}
            columnDefinitions={buildColumnDefinitions(t, tCommon, isCompact)}
            items={items}
            loading={statsIsLoading}
            header={<CompetitionsHeader competition={competition} />}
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

export default StatsTable;
