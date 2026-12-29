import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Icon from "@cloudscape-design/components/icon";


interface PositionChangeProps {
    position: number;
    previousPosition: number | null | undefined;
}

/** The places won or lost in the last stage. Nothing if there were none. */
const PositionChange: React.FC<PositionChangeProps> = ({position, previousPosition}) => {

    const {t} = useTranslation("standings");
    const won = previousPosition ? previousPosition - position : 0;
    if (!won) {
        return null;
    }

    const places = Math.abs(won);
    return (
        <>
            {" "}
            <Box variant="span" fontSize="body-s" color={won > 0 ? "text-status-success" : "text-status-error"}>
                <Icon
                    name={won > 0 ? "caret-up-filled" : "caret-down-filled"}
                    size="small"
                    variant={won > 0 ? "success" : "error"}
                    ariaLabel={t(won > 0 ? "placesWon" : "placesLost", {count: places})}
                />
                <span aria-hidden>{places}</span>
            </Box>
        </>
    );
};

export default PositionChange;
