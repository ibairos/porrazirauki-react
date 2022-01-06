import * as React from "react";
import Table from "@awsui/components-react/table";
import Box from "@awsui/components-react/box";
import Header from "@awsui/components-react/header";
import Rider from "model/Rider";
import StarIcon from "../../../components/StarIcon";


interface AllLineupsTableProps {
    username: string;
    riders: Rider[];
    points: number;
}

const AllLineupsTable: React.FC<AllLineupsTableProps> = (props) => (
    <Table
        columnDefinitions={[
            {
                id: "position",
                header: "Nombre",
                cell: (rider: Rider) => <Box>
                    {rider.ideal && <StarIcon />} {rider.name}
                </Box>,
                sortingField: "position"
            },
            {
                id: "value",
                header: "Valor",
                cell: (rider: Rider) => `${rider.value} mls.` || "-",
                sortingField: "value"
            },
            {
                id: "points",
                header: "Puntos",
                cell: (rider: Rider) => rider.points || "-",
                sortingField: "points"
            }
        ]}
        items={props.riders}
        loadingText="Cargando ciclistas"
        sortingDisabled
        variant="full-page"
        empty={
            <Box textAlign="center" color="inherit">
                <Box
                    padding={{ bottom: "s" }}
                    variant="p"
                    color="inherit"
                >
                    No hay ciclistas.
                </Box>
            </Box>
        }
        header={<Header variant="h2">{props.username}</Header>}
        footer={<Box variant="h4" textAlign="right" color="text-status-info">{props.points} puntos</Box>}
    />
);

export default AllLineupsTable;