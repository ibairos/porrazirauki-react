import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Rider from "model/Rider";
import {formatNumber} from "common/formatNumber";
import {BUDGET_ROUNDING} from "common/const";


interface LineupsValueProps {
    selectedRiders: Rider[];
    /** In millions. */
    budget: number;
}

const LineupsValue: React.FC<LineupsValueProps> = (props) => {

    const {t} = useTranslation("lineup");
    const ridersValue: number = props.selectedRiders.length
        ? props.selectedRiders
            .map((item: { value: number; }) => item.value)
            .reduce((previousValue: number, currentValue: number) => previousValue + currentValue)
        : 0;
    const moneyLeft: number = formatNumber(props.budget - ridersValue, 1);

    return (
        <Box
            textAlign={"left"}
            variant="span"
            fontSize="heading-xs"
            color={ridersValue > props.budget + BUDGET_ROUNDING ? "text-status-error" : "text-body-secondary"}
            fontWeight="bold"
        >
            {t("budget", {
                used: formatNumber(ridersValue, 1),
                budget: props.budget,
                remaining: Math.abs(moneyLeft),
                verb: moneyLeft >= 0 ? t("budgetVerbLeft") : t("budgetVerbOver")
            })}
        </Box>
    );
};

export default LineupsValue;
