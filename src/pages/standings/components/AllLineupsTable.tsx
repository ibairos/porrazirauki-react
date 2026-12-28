import React from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Badge from "@awsui/components-react/badge";
import Table, {TableProps} from "@awsui/components-react/table";
import Box from "@awsui/components-react/box";
import Header from "@awsui/components-react/header";
import Rider from "model/Rider";
import useTable from "hooks/useTable";
import Pagination from "@awsui/components-react/pagination";
import CollectionPreferences from "@awsui/components-react/collection-preferences";
import {captainMultiplier} from "common/captainMultiplier";
import {formatNumber} from "common/formatNumber";
import RiderPopover from "components/RiderPopover";


interface AllLineupsTableProps {
    username: string;
    riders: Rider[];
    points: number;
    loading?: boolean;
    error?: Error | null;
    /** In a panel that already has the username as its title. */
    embedded?: boolean;
}

const pointsWithBonus = (rider: Rider) => (rider.points ?? 0) + (rider.captainBonus ?? 0);
// Always the same function: the table finds the sorted column by it.
const byPointsWithBonus = (a: Rider, b: Rider) => pointsWithBonus(a) - pointsWithBonus(b);

const columnDefinitions = (t: TFunction, tCommon: TFunction): TableProps.ColumnDefinition<Rider>[] => [
    {
        id: "name",
        header: t("lineupsTable.columns.name"),
        cell: (rider: Rider) => (
            <>
                <RiderPopover rider={rider} />
                {rider.captain && (
                    <> <Badge color="blue">
                        {t("lineupsTable.captain", {multiplier: captainMultiplier(rider.value)}).replace(" ", "\u00a0")}
                    </Badge></>
                )}
            </>
        ),
        sortingField: "name"
    },
    {
        id: "value",
        header: t("lineupsTable.columns.value"),
        cell: (rider: Rider) => rider.value != null ? `${formatNumber(rider.value, 1)} ${tCommon("common.million")}` : "-",
        sortingField: "value"
    },
    {
        id: "points",
        header: t("lineupsTable.columns.points"),
        cell: (rider: Rider) => (
            <>
                {rider.points ?? 0}
                {!!rider.captainBonus && <Box variant="span" color="text-status-success"> +{rider.captainBonus}</Box>}
            </>
        ),
        sortingField: "points",
        sortingComparator: byPointsWithBonus
    }
];

const AllLineupsTable: React.FC<AllLineupsTableProps> = (props) => {

    const {t} = useTranslation(["standings", "common"]);
    const {t: tCommon} = useTranslation("common");

    const {
        preferences,
        setPreferences,
        items,
        collectionProps,
        paginationProps,
        collectionPreferencesProps
    } = useTable(props.riders || [], {
        emptyStateSubtitle: props.error ?? new Error(),
        emptyStateTitle: t("standings:lineupsTable.empty"),
        pageSize: 12
    });

    return (
        <Table
            {...collectionProps}
            variant={props.embedded ? "embedded" : "container"}
            loadingText={t("standings:lineupsTable.loading")}
            columnDefinitions={columnDefinitions(t, tCommon)}
            items={items}
            loading={props.loading}
            wrapLines={false}
            pagination={!props.embedded &&
                <Pagination
                    {...paginationProps}
                    ariaLabels={{
                        nextPageLabel: tCommon("table.nextPage"),
                        previousPageLabel: tCommon("table.previousPage"),
                        pageLabel: pageNumber => tCommon("table.page", {page: pageNumber})
                    }}
                />
            }
            preferences={!props.embedded &&
                <CollectionPreferences
                    {...collectionPreferencesProps}
                    preferences={preferences}
                    onConfirm={({detail}) => setPreferences(detail)}
                />
            }
            header={!props.embedded && <Header variant="h2">{props.username}</Header>}
            footer={<Box variant="h4" textAlign="right" color="text-status-info">{props.points} {tCommon("common.points")}</Box>}
        />
    );
};

export default AllLineupsTable;
