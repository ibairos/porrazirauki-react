import React from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Table, { TableProps } from "@cloudscape-design/components/table";
import Badge from "@cloudscape-design/components/badge";
import Link from "@cloudscape-design/components/link";
import Header from "@cloudscape-design/components/header";
import Competition from "model/Competition";
import { Jerseys } from "model/StageStandings";
import StandingsItem from "model/StandingsItem";
import getStandings from "api/getStandings";
import { useQuery } from "@tanstack/react-query";
import useStageStandings from "hooks/useStageStandings";
import useTable from "hooks/useTable";
import Pagination from "@cloudscape-design/components/pagination";
import TextFilter from "@cloudscape-design/components/text-filter";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import { useAuth } from "hooks/useAuth";
import { FIT_TO_TEXT } from "common/const";
import { formatNumber } from "common/formatNumber";
import Box from "@cloudscape-design/components/box";
import JerseyIcon, { JERSEYS } from "components/icons/JerseyIcon";
import PositionIcon from "../../../components/icons/PositionIcon";
import PositionChange from "pages/standings/components/PositionChange";


interface StandingsTableProps {
    competition: Competition;
    /** Makes the names links. Without it, there's nothing to see behind them yet. */
    onPlayerClick?: (player: StandingsItem) => void;
}

const buildColumnDefinitions = (
    t: TFunction,
    tCommon: TFunction,
    competition: Competition,
    standings: StandingsItem[] | undefined,
    jerseys: Jerseys | null | undefined,
    onPlayerClick: StandingsTableProps["onPlayerClick"],
    isCompact: boolean
): TableProps.ColumnDefinition<StandingsItem>[] => [
    {
        id: "position",
        header: isCompact ? "#" : t("columns.position"),
        width: isCompact ? FIT_TO_TEXT : undefined,
        cell: (item: StandingsItem) =>
            <Box variant="span">
                {item.position || "-"}
                <PositionChange position={item.position} previousPosition={item.previousPosition} />
            </Box>,
        // The arrow takes the room of the name, and the standings already come in this order.
        sortingField: isCompact ? undefined : "position"
    },
    {
        id: "username",
        header: t("columns.user"),
        cell: (item: StandingsItem) =>
            // A name can be a whole email address: break it, rather than push the points out of a phone.
            <span style={{ overflowWrap: "anywhere" }}>
                <PositionIcon competition={competition} length={standings?.length} position={item.position} />
                {onPlayerClick ? (
                    <Link
                        ariaLabel={t("playerPanel.open", {user: item.user})}
                        onFollow={() => onPlayerClick(item)}
                    >
                        {item.user || "-"}
                    </Link>
                ) : item.user || "-"}
                {JERSEYS.filter(jersey => jerseys?.[jersey] === item.membershipId).map(jersey => (
                    <React.Fragment key={jersey}>
                        {" "}
                        <JerseyIcon
                            jersey={jersey}
                            competitionCode={competition.code}
                            ariaLabel={t(`jerseys.${jersey}`)}
                        />
                    </React.Fragment>
                ))}
                {item.mine && <> <Badge color="green">{t("you")}</Badge></>}
            </span>,
        sortingField: isCompact ? undefined : "user"
    },
    {
        id: "points",
        header: isCompact ? t("lineupsTable.columns.points") : t("columns.totalPoints"),
        width: isCompact ? FIT_TO_TEXT : undefined,
        cell: (item: StandingsItem) => {
            const penaltyPoints = item.penaltyPoints || 0;
            if (penaltyPoints > 0) {
                return (
                    <Box variant="span">
                        {item.points || "-"} <span style={{ color: "red" }}>(-{penaltyPoints})</span>
                    </Box>
                );
            }
            return item.points || "-";
        },
        sortingField: "points"
    },
    {
        id: "value",
        header: t("columns.lineupValue"),
        cell: (item: StandingsItem) => {
            const value = `${formatNumber(item.value, 1)} ${tCommon("common.million")}`;
            // The backend only sends completeLineup=false for users with 1-11 picks
            // (users with zero picks aren't in the response at all). Testing for an
            // explicit `false` means a frontend deployed ahead of the backend simply
            // shows no marker, rather than flagging every single user.
            if (item.completeLineup === false) {
                return (
                    <Box variant="span">
                        {value} <Box variant="span" color="text-body-secondary">({t("missingRiders")})</Box>
                    </Box>
                );
            }
            return value;
        },
        sortingField: "value"
    },
    {
        id: "lineup_points",
        header: t("columns.lineupPoints"),
        cell: (item: StandingsItem) => item.captainBonus ? (
            <Box variant="span">
                {item.lineupPoints} <Box variant="span" color="text-body-secondary">({t("captainBonus", {points: item.captainBonus})})</Box>
            </Box>
        ) : item.lineupPoints || "-",
        sortingField: "lineupPoints",
    },
    ...(competition.hasQuestions ? [{
        id: "questions_points",
        header: t("columns.questionsPoints"),
        cell: (item: StandingsItem) => (item.answeredQuestions) ? item.questionsPoints || "-" : tCommon("common.notAnswered"),
        sortingField: "questionsPoints",
    }] : [])
];

const StandingsTable: React.FC<StandingsTableProps> = (props) => {

    const {t} = useTranslation("standings");
    const {t: tCommon} = useTranslation("common");
    const competition = props.competition;

    const [{ league, user }] = useAuth();

    // <LeagueRoute> wraps /standings in App.tsx, so league is always defined here.
    const leagueForApi = league!;

    const {
        isLoading: standingsIsLoading,
        data: standings,
        error: getStandingsError
    } = useQuery<StandingsItem[], Error>({
        queryKey: ["getStandings", competition.code],
        queryFn: () => getStandings(competition, leagueForApi, user?.token)
    });

    const {data: stageStandings} = useStageStandings(competition);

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
    } = useTable(standings || [], {
        emptyStateSubtitle: getStandingsError as Error,
        emptyStateTitle: t("empty"),
        phoneColumns: ["position", "username", "points"],
        // Every player of a league, so that nobody has to look for their own page.
        pageSize: 50
    });

    return (
        <Table
            {...collectionProps}
            {...columnProps}
            // Without its own box inside the page's, there's more room.
            variant={isCompact ? "borderless" : "container"}
            loadingText={t("loading")}
            columnDefinitions={buildColumnDefinitions(
                t, tCommon, competition, standings, stageStandings?.jerseys, props.onPlayerClick, isCompact)}
            items={items}
            loading={standingsIsLoading}
            header={<Header>{t("title")}</Header>}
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

export default StandingsTable;
