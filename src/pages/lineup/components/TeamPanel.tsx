import React, {useEffect} from "react";
import {useTranslation} from "react-i18next";
import {useContainerQuery} from "@cloudscape-design/component-toolkit";
import Box from "@cloudscape-design/components/box";
import FormField from "@cloudscape-design/components/form-field";
import Select from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import SplitPanel from "@cloudscape-design/components/split-panel";
import TokenGroup from "@cloudscape-design/components/token-group";
import {captainMultiplier} from "common/captainMultiplier";
import {formatNumber} from "common/formatNumber";
import {shortRiderName} from "common/shortRiderName";
import Competition from "model/Competition";
import {Feature, hasFeature} from "model/Feature";
import Rider from "model/Rider";


interface TeamPanelProps {
    competition: Competition;
    riders: Rider[];
    captain?: Rider;
    onRemove: (rider: Rider) => void;
    onCaptainChange: (captain?: Rider) => void;
    /** Tells how tall the panel must be to show every rider. */
    onHeightChange: (height: number) => void;
}

// The title above the riders, and some air below them.
const HEADER_HEIGHT = 100;

/**
 * The riders picked so far, most expensive first, and which of them is the
 * captain if the competition has one. For the splitPanel of an AppLayout, which
 * keeps it in view.
 */
const TeamPanel: React.FC<TeamPanelProps> = (
    {competition, riders, captain, onRemove, onCaptainChange, onHeightChange}
) => {

    const {t} = useTranslation("lineup");
    const {teamSize, budget} = competition;
    const sortedRiders = [...riders].sort((a, b) => b.value - a.value);
    const captainOptions = sortedRiders.map(rider => ({
        value: `${rider.riderId}`,
        label: rider.name,
        labelTag: captainMultiplier(rider.value)
    }));
    const [ridersHeight, ridersRef] = useContainerQuery(entry => entry.contentBoxHeight);

    useEffect(() => onHeightChange(HEADER_HEIGHT + (ridersHeight || 0)), [ridersHeight, onHeightChange]);

    return (
        <SplitPanel
            header={t("team.header", {
                picked: riders.length,
                size: teamSize,
                used: formatNumber(riders.reduce((total, rider) => total + rider.value, 0), 1),
                budget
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
                <Box color="text-body-secondary">
                    {riders.length ? (
                        <SpaceBetween size="s">
                            {hasFeature(competition, Feature.CAPTAIN) && (
                                <FormField
                                    warningText={riders.length === teamSize && !captain ? t("captain.missing") : undefined}
                                >
                                    <Select
                                        inlineLabelText={t("captain.label")}
                                        placeholder={t("captain.placeholder")}
                                        triggerVariant="option"
                                        // Out of the panel, which is too low for the list.
                                        expandToViewport
                                        options={captainOptions}
                                        selectedOption={captainOptions[captain ? sortedRiders.indexOf(captain) : -1] ?? null}
                                        onChange={({detail}) => onCaptainChange(
                                            riders.find(rider => `${rider.riderId}` === detail.selectedOption.value))}
                                    />
                                </FormField>
                            )}
                            <TokenGroup
                                alignment="horizontal"
                                disableOuterPadding
                                items={sortedRiders.map(rider => ({
                                    // One text: as a labelTag, the gap doesn't leave room for two on a phone.
                                    label: `${shortRiderName(rider.name)} ${formatNumber(rider.value, 1)}`,
                                    dismissLabel: t("team.remove", {rider: rider.name})
                                }))}
                                onDismiss={({detail}) => onRemove(sortedRiders[detail.itemIndex])}
                            />
                        </SpaceBetween>
                    ) : t("team.empty")}
                </Box>
            </div>
        </SplitPanel>
    );
};

export default TeamPanel;
