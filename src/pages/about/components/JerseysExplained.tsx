import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import KeyValuePairs from "@cloudscape-design/components/key-value-pairs";
import SpaceBetween from "@cloudscape-design/components/space-between";
import JerseyIcon, {JERSEYS} from "components/icons/JerseyIcon";


const JerseysExplained: React.FC = () => {
    const {t} = useTranslation(["about", "standings"]);
    return (
        <SpaceBetween size="m">
            <Box variant="p">{t("about:jerseys.rule")}</Box>
            <KeyValuePairs
                items={JERSEYS.map(jersey => ({
                    label: <span><JerseyIcon jersey={jersey} /> {t(`standings:jerseys.${jersey}`)}</span>,
                    value: t(`about:jerseys.${jersey}`)
                }))}
            />
        </SpaceBetween>
    );
};

export default JerseysExplained;
