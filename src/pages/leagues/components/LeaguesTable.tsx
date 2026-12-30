import React, { Dispatch, SetStateAction, useState } from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import Table, { TableProps } from "@cloudscape-design/components/table";
import Header from "@cloudscape-design/components/header";
import getLeagues from "api/getLeagues";
import { useQuery } from "@tanstack/react-query";
import useTable from "hooks/useTable";
import Pagination from "@cloudscape-design/components/pagination";
import TextFilter from "@cloudscape-design/components/text-filter";
import CollectionPreferences from "@cloudscape-design/components/collection-preferences";
import League from "model/League";
import JoinLeagueButton from "pages/leagues/components/JoinLeagueButton";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import { useAuth } from "hooks/useAuth";
import Button from "@cloudscape-design/components/button";
import JoinLeagueModal from "pages/leagues/components/JoinLeagueModal";
import User from "model/User";
import Box from "@cloudscape-design/components/box";


const belongsToLeague = (user: User | undefined, league: League) => {
    return user?.leagues?.some(userLeague => userLeague.leagueId === league.leagueId) || false;
};

const columnDefinitions = (t: TFunction, tCommon: TFunction,
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>,
    setLeagueToJoin: Dispatch<SetStateAction<League | undefined>>, setShowJoinLeagueModal: Dispatch<SetStateAction<boolean>>,
    user: User | undefined, isCompact: boolean): TableProps.ColumnDefinition<League>[] => [
        {
            id: "name",
            header: t("columns.name"),
            cell: (league: League) => isCompact ? (
                <>
                    {league.name}
                    <Box color="text-body-secondary" fontSize="body-s">
                        {t("columns.members")}: {league.members} · {t(`newLeagueModal.${league.isPrivate ? "private" : "public"}`)}
                    </Box>
                </>
            ) : league.name,
            sortingField: "name"
        },
        {
            id: "members",
            header: t("columns.members"),
            cell: (league: League) => league.members,
            sortingField: "members"
        },
        {
            id: "isPrivate",
            header: t("columns.private"),
            cell: (league: League) => league.isPrivate ? tCommon("yes") : tCommon("no"),
            sortingField: "isPrivate"
        },
        {
            id: "join",
            header: t("columns.join"),
            cell: (league: League) => belongsToLeague(user, league) ? (
                <Box variant="span">{t("alreadyMember")}</Box>
            ) : (
                league.isPrivate ? (
                    <Button
                        iconAlign="left"
                        variant="normal"
                        onClick={() => {
                            setLeagueToJoin(league);
                            setShowJoinLeagueModal(true);
                        }}
                    >
                        {t("joinButton")}
                    </Button>
                ) : (
                    <JoinLeagueButton
                        league={league}
                        setSubmitMessage={setSubmitMessage}
                        buttonEnabled={true}
                    />
                )
            ),
            sortingField: "join"
        }
    ];

interface LeaguesTableProps {
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    showNewLeagueModal: boolean;
    setShowNewLeagueModal: Dispatch<SetStateAction<boolean>>;
}

const LeaguesTable: React.FC<LeaguesTableProps> = (props) => {

    const {t} = useTranslation("leagues");
    const {t: tCommon} = useTranslation("common");
    const [{ user }] = useAuth();
    const [leagueToJoin, setLeagueToJoin] = useState<League>();
    const [showJoinLeagueModal, setShowJoinLeagueModal] = useState(false);

    const {
        isLoading: leaguesIsLoading,
        data: leagues,
        error: getLeaguesError
    } = useQuery<League[], Error>({
        queryKey: ["getLeagues"],
        queryFn: () => getLeagues(user?.token)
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
    } = useTable(leagues || [], {
        phoneColumns: ["name", "join"],
        emptyStateSubtitle: getLeaguesError as Error,
        emptyStateTitle: t("empty"),
        pageSize: 10
    });

    return (
        <Table
            {...collectionProps}
            {...columnProps}
            loadingText={t("loading")}
            columnDefinitions={columnDefinitions(t, tCommon, props.setSubmitMessage, setLeagueToJoin, setShowJoinLeagueModal, user, isCompact)}
            items={items}
            loading={leaguesIsLoading}
            header={<Header>{t("allLeaguesTitle")}</Header>}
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
                    filteringPlaceholder={tCommon("table.filterByNamePlaceholder")}
                />
            }
            preferences={
                <CollectionPreferences
                    {...collectionPreferencesProps}
                    preferences={preferences}
                    onConfirm={({ detail }) => setPreferences(detail)}
                />
            }
            footer={
                <>
                    <Button
                        variant={"normal"}
                        iconName={"add-plus"}
                        onClick={() => props.setShowNewLeagueModal(!props.showNewLeagueModal)}
                    >
                        {t("newLeagueButton")}
                    </Button>
                    <JoinLeagueModal
                        league={leagueToJoin}
                        setLeague={setLeagueToJoin}
                        showModal={showJoinLeagueModal}
                        setShowModal={setShowJoinLeagueModal}
                    />
                </>
            }
        />
    );
};

export default LeaguesTable;
