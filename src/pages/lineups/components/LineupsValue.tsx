import React from "react";
import Box from "@awsui/components-react/box";
import Rider from "model/Rider";


interface LineupsValueProps {
    selectedRiders: Rider[];
}

const LineupsValue: React.FC<LineupsValueProps> = (props) => {

    const ridersValue: number = props.selectedRiders.length
        ? props.selectedRiders
            .map((item: { value: number; }) => item.value)
            .reduce((previousValue: number, currentValue: number) => previousValue + currentValue)
        : 0;

    return (
        <Box
            textAlign={"left"}
            variant="span"
            fontSize="heading-xs"
            color={ridersValue > 150 ? "text-status-error" : "text-body-secondary"}
            fontWeight="bold"
        >
            {ridersValue}/150 mls. (te quedan {Math.round((150 - ridersValue) * 10) / 10} mls.)
        </Box>
    );
};

export default LineupsValue;
