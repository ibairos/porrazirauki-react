import React from "react";
import {useTranslation} from "react-i18next";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import JerseyIcon, {JERSEYS} from "components/icons/JerseyIcon";
import useStageStandings from "hooks/useStageStandings";
import Competition from "model/Competition";
import {getPlayerName} from "pages/standings/util/getPlayerName";


interface JerseysProps {
    competition: Competition;
}

/** Who wears each jersey and who won the last stage. Nothing until there are stages with points. */
const Jerseys: React.FC<JerseysProps> = ({competition}) => {

    const {t} = useTranslation("standings");
    const {t: tCommon} = useTranslation("common");
    const {data} = useStageStandings(competition);
    if (!data?.jerseys || !data.dayWinner) {
        return null;
    }

    const {jerseys, dayWinner, players} = data;
    const nameOf = (membershipId: number | null): string => {
        const player = players.find(player => player.membershipId === membershipId);
        return player ? getPlayerName(player, players, t) : "-";
    };

    return (
        <KeyValuePairs
            columns={4}
            items={[
                ...JERSEYS.map(jersey => ({
                    // Without the span, Cloudscape would take away the space between them.
                    label: <span><JerseyIcon jersey={jersey} competitionCode={competition.code} /> {t(`jerseys.${jersey}`)}</span>,
                    value: nameOf(jerseys[jersey])
                })),
                {
                    label: t("jerseys.dayWinner", {stage: dayWinner.stage}),
                    value: `${dayWinner.membershipIds.map(nameOf).join(", ")} (${dayWinner.points} ${tCommon("common.points")})`
                }
            ]}
        />
    );
};

export default Jerseys;
