import * as React from "react";
import Table, { TableProps } from "@awsui/components-react/table";
import Header from "@awsui/components-react/header";
import Competition from "src/model/Competition";
import StatsItem from "src/model/StatsItem";
import getStats from "src/api/getStats";
import { useQuery } from "react-query";
import TextFilter from "@awsui/components-react/text-filter";
import CollectionPreferences from "@awsui/components-react/collection-preferences";
import useTable from "src/hooks/useTable";
import Pagination from "@awsui/components-react/pagination";


interface StatsTableProps {
    competition: Competition;
}

const columnDefinitions: TableProps.ColumnDefinition<StatsItem>[] = [
    {
        id: "name",
        header: "Nombre",
        cell: (item: StatsItem) => item.name || "-",
        sortingField: "points"
    },
    {
        id: "team",
        header: "Equipo",
        cell: (item: StatsItem) => item.points || "-",
        sortingField: "points"
    },
    {
        id: "points",
        header: "Puntos",
        cell: (item: StatsItem) => item.points || "-",
        sortingField: "points"
    },
    {
        id: "value",
        header: "Valor",
        cell: (item: StatsItem) => item.value || "-",
        sortingField: "points"
    },
    {
        id: "efficiency",
        header: "Eficiencia",
        cell: (item: StatsItem) => Math.round(item.efficiency * 100) / 100 || "-",
        sortingField: "points"
    },
    {
        id: "pickedPercentage",
        header: "Porcentaje de elección",
        cell: (item: StatsItem) => `${Math.round(item.pickedPercentage * 100) / 100} %` || "-",
        sortingField: "points"
    },
];

const StatsTable: React.FC<StatsTableProps> = (props) => {

    const competition = props.competition;

    const {
        isLoading: statsIsLoading,
        data: stats,
        error: getStatsError
    } = useQuery(`getStats-${competition.code}`, () =>
        getStats(competition)
    );

    const {
        preferences,
        setPreferences,
        items,
        collectionProps,
        filterProps,
        paginationProps,
        collectionPreferencesProps
    } = useTable(stats || [], {
        emptyStateSubtitle: getStatsError as Error,
        emptyStateTitle: "No hay estadísticas."
    });


    return (
        <Table
            {...collectionProps}
            loadingText="Cargando las estadísticas"
            columnDefinitions={columnDefinitions}
            items={items}
            loading={statsIsLoading}
            wrapLines={false}
            header={<Header>{`${competition.name} ${competition.year}`}</Header>}
            pagination={
                <Pagination
                    {...paginationProps}
                    ariaLabels={{
                        nextPageLabel: "Siguiente página",
                        previousPageLabel: "Página anterior",
                        pageLabel: pageNumber => `Página ${pageNumber}`
                    }}
                />
            }
            filter={
                <TextFilter
                    {...filterProps}
                    filteringPlaceholder="Buscar por texto"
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