import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import {NO_BREAK_SPACE} from "common/const";
import RiderPopover from "components/RiderPopover";
import Rider from "model/Rider";


interface RiderAndTeamProps {
    rider: Rider;
    /** If it has no column of its own either. */
    showValue?: boolean;
}

/** For the tables where the team has no column of its own. */
const RiderAndTeam: React.FC<RiderAndTeamProps> = ({rider, showValue}) => {
    const {t} = useTranslation("common");
    const value = showValue && `${rider.value}${NO_BREAK_SPACE}${t("common.million")}`;
    return (
        <>
            <RiderPopover rider={rider}/>
            <Box color="text-body-secondary" fontSize="body-s">{[rider.team, value].filter(Boolean).join(" · ")}</Box>
        </>
    );
};

export default RiderAndTeam;
