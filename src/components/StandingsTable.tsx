import * as React from "react";
import Table from "@awsui/components-react/table";
import Box from "@awsui/components-react/box";
import Header from "@awsui/components-react/header";
import Competition from "src/model/Competition";
import StandingsItem from "src/model/StandingsItem";
import getStandings from "src/api/getStandings";
import { useQuery } from "react-query";
import Flashbar from "@awsui/components-react/flashbar";
import Spinner from "@awsui/components-react/spinner";


interface StandingsTableProps {
    competition: Competition;
}

const StandingsTable: React.FC<StandingsTableProps> = (props) => {

    const competition = props.competition;

    const {
        isLoading: standingsIsLoading,
        data: standings,
        error: getStandingsError
    } = useQuery(`getStandings-${competition.code}`, () =>
        getStandings(competition)
    );

    if (getStandingsError) {
        return (
            <Flashbar
                items={[{
                    header: "Error al cargar las clasificaciones",
                    type: "error",
                    content: "Prueba a recargar la página.",
                    dismissible: false,
                }]}
            />
        );
    }

    if (standingsIsLoading || !standings) {
        return (
            <Spinner size="big" />
        );
    }

    return (
        <Table
            columnDefinitions={[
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
                    sortingField: "position"
                },
                {
                    id: "points",
                    header: "Puntos",
                    cell: (item: StandingsItem) => item.points || "-",
                    sortingField: "position"
                },
                {
                    id: "value",
                    header: "Valor de la alineación",
                    cell: (item: StandingsItem) => `${item.value} mls.` || "-",
                    sortingField: "position"
                }
            ]}
            items={standings}
            loadingText="Cargando la clasigicación"
            loading={standingsIsLoading}
            sortingDisabled
            variant="full-page"
            empty={
                <Box textAlign="center" color="inherit">
                    <Box
                        padding={{ bottom: "s" }}
                        variant="p"
                        color="inherit"
                    >
                        No hay ninguna porra aún.
                    </Box>
                </Box>
            }
            header={<Header>{`${competition.name} ${competition.year}`}</Header>}
        />
    )
};

export default StandingsTable;