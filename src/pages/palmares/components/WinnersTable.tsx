import React from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Header from "@cloudscape-design/components/header";
import Table from "@cloudscape-design/components/table";
import getCompetitions from "api/getCompetitions";
import {FIT_TO_TEXT} from "common/const";
import {useAuth} from "hooks/useAuth";
import useIsPhone from "hooks/useIsPhone";
import Competition from "model/Competition";
import PalmaresItem from "model/PalmaresItem";


interface WinnersTableProps {
    palmares: PalmaresItem[] | undefined;
}

interface Winner {
    competition: string;
    /** More than one name if they tied. */
    names: string;
    points: number;
}

/** In the order of the competitions: the API sends the latest first. */
const getWinners = (competitions: Competition[], palmares: PalmaresItem[]): Winner[] => (
    competitions.flatMap(({code, name, year}) => {
        const wins = palmares.flatMap(({user, results}) => results
            .filter(result => result.competitionCode === code && result.position === 1)
            .map(({points}) => ({user, points}))
        );
        return wins.length
            ? [{competition: `${name} ${year}`, names: wins.map(({user}) => user).join(", "), points: wins[0].points}]
            : [];
    })
);

const WinnersTable: React.FC<WinnersTableProps> = ({palmares}) => {

    const {t} = useTranslation("palmares");
    const [{user}] = useAuth();
    const isPhone = useIsPhone();
    const {data: competitions} = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token)
    });

    const winners = getWinners(competitions || [], palmares || []);
    if (!winners.length) {
        return null;
    }

    return (
        <Table
            items={winners}
            wrapLines={isPhone}
            variant={isPhone ? "borderless" : "container"}
            header={<Header>{t("winners")}</Header>}
            columnDefinitions={[
                {id: "competition", header: t("columns.competition"), cell: (item: Winner) => item.competition},
                {id: "winner", header: t("columns.winner"), cell: (item: Winner) => item.names},
                {id: "points", header: t("columns.points"), width: isPhone ? FIT_TO_TEXT : undefined, cell: (item: Winner) => item.points}
            ]}
        />
    );
};

export default WinnersTable;
