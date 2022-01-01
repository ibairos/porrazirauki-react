import * as React from "react";
import Table, { TableProps } from "@awsui/components-react/table";
import Header from "@awsui/components-react/header";
import Competition from "src/model/Competition";
import StandingsItem from "src/model/StandingsItem";
import getStandings from "src/api/getStandings";
import { useQuery } from "react-query";
import useTable from "src/hooks/useTable";
import Pagination from "@awsui/components-react/pagination";
import TextFilter from "@awsui/components-react/text-filter";
import CollectionPreferences from "@awsui/components-react/collection-preferences";


interface StandingsTableProps {
    competition: Competition;
}

const columnDefinitions: TableProps.ColumnDefinition<StandingsItem>[] = [
    {
        id: "position",
        header: "Puesto",
        cell: (item: StandingsItem) => item.position || "-",
        sortingField: "position"
    },
    {
        id: "username",
        header: "Usuario",
        cell: (item: StandingsItem) => item.user || "-",
        sortingField: "user"
    },
    {
        id: "points",
        header: "Puntos",
        cell: (item: StandingsItem) => item.points || "-",
        sortingField: "points"
    },
    {
        id: "value",
        header: "Valor de la alineación",
        cell: (item: StandingsItem) => `${item.value} mls.` || "-",
        sortingField: "value"
    }
];

const StandingsTable: React.FC<StandingsTableProps> = (props) => {

    const competition = props.competition;

    const {
        isLoading: standingsIsLoading,
        data: standings,
        error: getStandingsError
    } = useQuery(`getStandings-${competition.code}`, () =>
        getStandings(competition)
    );

    const {
        preferences,
        setPreferences,
        items,
        collectionProps,
        filterProps,
        paginationProps,
        collectionPreferencesProps
    } = useTable(standings || [], {
        emptyStateSubtitle: getStandingsError as Error,
        emptyStateTitle: "No hay estadísticas."
    });

    return (
        <Table
            {...collectionProps}
            loadingText="Cargando las estadísticas"
            columnDefinitions={columnDefinitions}
            items={items}
            loading={standingsIsLoading}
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

export default StandingsTable;