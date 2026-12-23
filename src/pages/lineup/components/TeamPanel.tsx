import React, {useEffect} from "react";
import {useTranslation} from "react-i18next";
import {useContainerQuery} from "@awsui/component-toolkit";
import Box from "@awsui/components-react/box";
import SplitPanel from "@awsui/components-react/split-panel";
import TokenGroup from "@awsui/components-react/token-group";
import {TEAM_SIZE} from "common/const";
import {formatNumber} from "common/formatNumber";
import {shortRiderName} from "common/shortRiderName";
import Rider from "model/Rider";


interface TeamPanelProps {
    riders: Rider[];
    onRemove: (rider: Rider) => void;
    /** Tells how tall the panel must be to show every rider. */
    onHeightChange: (height: number) => void;
}

// The title above the riders, and some air below them.
const HEADER_HEIGHT = 78;

/** The riders picked so far, most expensive first. For the splitPanel of an AppLayout, which keeps it in view. */
const TeamPanel: React.FC<TeamPanelProps> = ({riders, onRemove, onHeightChange}) => {

    const {t} = useTranslation("lineup");
    const sortedRiders = [...riders].sort((a, b) => b.value - a.value);
    const [ridersHeight, ridersRef] = useContainerQuery(entry => entry.contentBoxHeight);

    useEffect(() => onHeightChange(HEADER_HEIGHT + (ridersHeight || 0)), [ridersHeight, onHeightChange]);

    return (
        <SplitPanel
            header={t("team.header", {
                picked: riders.length,
                size: TEAM_SIZE,
                used: formatNumber(riders.reduce((total, rider) => total + rider.value, 0), 1)
            })}
            closeBehavior="collapse"
            hidePreferencesButton
            i18nStrings={{
                openButtonAriaLabel: t("team.open"),
                closeButtonAriaLabel: t("team.close"),
                resizeHandleAriaLabel: t("team.resize")
            }}
        >
            <div ref={ridersRef}>
                <Box padding={{horizontal: "l"}} color="text-body-secondary">
                    {riders.length ? (
                        <TokenGroup
                            alignment="horizontal"
                            disableOuterPadding
                            items={sortedRiders.map(rider => ({
                                label: shortRiderName(rider.name),
                                labelTag: String(formatNumber(rider.value, 1)),
                                dismissLabel: t("team.remove", {rider: rider.name})
                            }))}
                            onDismiss={({detail}) => onRemove(sortedRiders[detail.itemIndex])}
                        />
                    ) : t("team.empty")}
                </Box>
            </div>
        </SplitPanel>
    );
};

export default TeamPanel;
