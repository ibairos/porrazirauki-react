import React from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Table, {TableProps} from "@cloudscape-design/components/table";
import Header from "@cloudscape-design/components/header";
import {FIT_TO_TEXT} from "common/const";
import PalmaresItem from "model/PalmaresItem";
import useTable from "hooks/useTable";
import Pagination from "@cloudscape-design/components/pagination";
import TextFilter from "@cloudscape-design/components/text-filter";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import PositionIcon from "../../../components/icons/PositionIcon";


interface PalmaresTableProps {
    palmares: PalmaresItem[] | undefined;
    isLoading: boolean;
    error: Error | null;
}

interface PalmaresRow {
    position: number;
    user: string;
    points: number;
    wins: number;
    podiums: number;
    bestPosition?: number;
    entries: number;
}

// Plain values only: the table sorts by them, and its filter ignores the rest.
const toRow = ({position, user, points, results}: PalmaresItem): PalmaresRow => ({
    position,
    user,
    points,
    wins: results.filter(result => result.position === 1).length,
    podiums: results.filter(result => result.position <= 3).length,
    bestPosition: results.length ? Math.min(...results.map(result => result.position)) : undefined,
    entries: results.length
});

const buildColumnDefinitions = (
    t: TFunction,
    length: number,
    isCompact: boolean
): TableProps.ColumnDefinition<PalmaresRow>[] => [
    {
        id: "position",
        header: isCompact ? "#" : t("columns.position"),
        width: isCompact ? FIT_TO_TEXT : undefined,
        cell: (item: PalmaresRow) => item.position || "-",
        // The arrow takes the room of the name, and the ranking already comes in this order.
        sortingField: isCompact ? undefined : "position"
    },
    {
        id: "username",
        header: t("columns.user"),
        cell: (item: PalmaresRow) =>
            // A name can be a whole email address: break it, rather than push the points out of a phone.
            <span style={{overflowWrap: "anywhere"}}>
                <PositionIcon length={length} position={item.position}/>
                {item.user || "-"}
            </span>,
        sortingField: isCompact ? undefined : "user"
    },
    {
        id: "points",
        header: t("columns.points"),
        width: isCompact ? FIT_TO_TEXT : undefined,
        cell: (item: PalmaresRow) => item.points || "-",
        sortingField: "points"
    },
    {
        id: "wins",
        header: t("columns.wins"),
        cell: (item: PalmaresRow) => item.wins || "-",
        sortingField: "wins"
    },
    {
        id: "podiums",
        header: t("columns.podiums"),
        cell: (item: PalmaresRow) => item.podiums || "-",
        sortingField: "podiums"
    },
    {
        id: "bestPosition",
        header: t("columns.bestPosition"),
        cell: (item: PalmaresRow) => item.bestPosition || "-",
        sortingField: "bestPosition"
    },
    {
        id: "entries",
        header: t("columns.entries"),
        cell: (item: PalmaresRow) => item.entries || "-",
        sortingField: "entries"
    }
];

const PalmaresTable: React.FC<PalmaresTableProps> = (props) => {

    const {t} = useTranslation("palmares");
    const {t: tCommon} = useTranslation("common");
    const rows = (props.palmares || []).map(toRow);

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
    } = useTable(rows, {
        phoneColumns: ["position", "username", "points"],
        emptyStateSubtitle: props.error as Error,
        emptyStateTitle: t("empty"),
        pageSize: 10
    });

    return (
        <Table
            {...collectionProps}
            {...columnProps}
            variant={isCompact ? "borderless" : "container"}
            loadingText={t("loading")}
            columnDefinitions={buildColumnDefinitions(t, rows.length, isCompact)}
            items={items}
            loading={props.isLoading}
            header={<Header>{t("historicalRanking")}</Header>}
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
                    onConfirm={({detail}) => setPreferences(detail)}
                />
            }
        />
    );
};

export default PalmaresTable;
