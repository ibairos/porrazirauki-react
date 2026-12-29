import React from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Table, {TableProps} from "@cloudscape-design/components/table";
import Header from "@cloudscape-design/components/header";
import PalmaresItem from "model/PalmaresItem";
import useTable from "hooks/useTable";
import Pagination from "@cloudscape-design/components/pagination";
import TextFilter from "@cloudscape-design/components/text-filter";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import Box from "@cloudscape-design/components/box";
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

// Plain values only: the text filter looks at every field, and an array or an
// object would match any search for a piece of "[object Object]".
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
    length: number
): TableProps.ColumnDefinition<PalmaresRow>[] => [
    {
        id: "position",
        header: t("columns.position"),
        cell: (item: PalmaresRow) => item.position || "-",
        sortingField: "position"
    },
    {
        id: "username",
        header: t("columns.user"),
        cell: (item: PalmaresRow) =>
            <Box variant="span">
                <PositionIcon length={length} position={item.position}/>
                {item.user || "-"}
            </Box>,
        sortingField: "user"
    },
    {
        id: "points",
        header: t("columns.points"),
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
        collectionPreferencesProps
    } = useTable(rows, {
        emptyStateSubtitle: props.error as Error,
        emptyStateTitle: t("empty"),
        pageSize: 10
    });

    return (
        <Table
            {...collectionProps}
            loadingText={t("loading")}
            columnDefinitions={buildColumnDefinitions(t, rows.length)}
            items={items}
            loading={props.isLoading}
            wrapLines={false}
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
