import React from "react";
import {useTranslation} from "react-i18next";
import SplitPanel from "@cloudscape-design/components/split-panel";
import useLineups from "hooks/useLineups";
import Competition from "model/Competition";
import StandingsItem from "model/StandingsItem";
import AllLineupsTable from "pages/standings/components/AllLineupsTable";


interface PlayerPanelProps {
    competition: Competition;
    player: StandingsItem;
}

/** The team of one player of the standings. For the splitPanel of an AppLayout. */
const PlayerPanel: React.FC<PlayerPanelProps> = ({competition, player}) => {

    const {t} = useTranslation("standings");
    const {isLoading, data: lineups, error} = useLineups(competition);
    const lineup = lineups?.find(({membershipId}) => membershipId === player.membershipId);

    return (
        <SplitPanel
            header={player.user}
            closeBehavior="hide"
            hidePreferencesButton
            i18nStrings={{
                closeButtonAriaLabel: t("playerPanel.close"),
                openButtonAriaLabel: t("playerPanel.open", {user: player.user}),
                resizeHandleAriaLabel: t("playerPanel.resize")
            }}
        >
            <AllLineupsTable
                embedded
                username={player.user}
                riders={lineup?.riders ?? []}
                points={lineup?.points ?? 0}
                loading={isLoading}
                error={error}
            />
        </SplitPanel>
    );
};

export default PlayerPanel;
