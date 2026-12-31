import React, {Dispatch, ReactNode, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import addRiders from "api/addRiders";
import {NO_BREAK_SPACE} from "common/const";
import ConfirmModal from "components/ConfirmModal";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import RidersPreview, {ListedRider} from "model/admin/RidersPreview";
import Rider from "model/Rider";
import useExplainError from "pages/admin/hooks/useExplainError";


interface RiderListChangesProps {
    competition: Competition;
    riders: Rider[];
    preview: RidersPreview;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    onSaved: () => void;
}

/** What the list would change in the race, and the button that does it. */
const RiderListChanges: React.FC<RiderListChangesProps> = ({competition, riders, preview, setSubmitMessage, onSaved}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const explain = useExplainError();
    const [isAsking, setIsAsking] = useState(false);
    const {newRiders, keptRiders, removedRiders} = preview;
    const race = `${competition.name} ${competition.year}`;
    const otherValue = keptRiders.filter(({value, listedValue}) => value !== listedValue);

    const summary = [
        newRiders.length > 0 && t("pages.addRiders.new", {count: newRiders.length}),
        removedRiders.length > 0 && t("pages.addRiders.removed", {count: removedRiders.length})
    ].filter(Boolean).join(", ");

    const {mutate: save, isPending} = useMutation({
        mutationFn: () => addRiders(competition, riders, user?.token),
        onSuccess: () => {
            setSubmitMessage({type: "success", header: t("pages.addRiders.success"), content: `${race}: ${summary}`});
            onSaved();
        },
        onError: error => {
            setIsAsking(false);
            setSubmitMessage({type: "error", header: t("pages.addRiders.error"), content: explain(error)});
        }
    });

    const inMillions = (value: number) => `${value}${NO_BREAK_SPACE}${t("common:common.million")}`;

    const renderRiders = <T extends ListedRider>(listed: T[], describe: (rider: T) => ReactNode) => (
        <SpaceBetween size="xxs">
            {listed.map(rider => (
                <div key={rider.name}>
                    {rider.name} <Box variant="span" color="text-body-secondary">{describe(rider)}</Box>
                </div>
            ))}
        </SpaceBetween>
    );

    const removedList = renderRiders(removedRiders, ({team, lineups}) => (
        lineups ? `${team} · ${t("pages.addRiders.inLineups", {count: lineups})}` : team
    ));

    return (
        <SpaceBetween size="m">
            <Header variant="h2">{t("pages.addRiders.changes", {race})}</Header>
            {newRiders.length > 0 && (
                <ExpandableSection headerText={t("pages.addRiders.new", {count: newRiders.length})}>
                    {renderRiders(newRiders, ({team, value}) => `${team} · ${inMillions(value)}`)}
                </ExpandableSection>
            )}
            {keptRiders.length > 0 && (
                <ExpandableSection
                    headerText={t("pages.addRiders.kept", {count: keptRiders.length})}
                    headerDescription={t("pages.addRiders.keptHint")}
                    // A new price on the list may be the reason to add it again.
                    defaultExpanded={otherValue.length > 0}
                >
                    {otherValue.length > 0 ? (
                        <SpaceBetween size="xs">
                            <span>{t("pages.addRiders.otherValue", {count: otherValue.length})}</span>
                            {renderRiders(otherValue, ({value, listedValue}) => (
                                t("pages.addRiders.bothValues", {value: inMillions(value), listed: inMillions(listedValue)})
                            ))}
                        </SpaceBetween>
                    ) : renderRiders(keptRiders, ({team, value}) => `${team} · ${inMillions(value)}`)}
                </ExpandableSection>
            )}
            {removedRiders.length > 0 && (
                <Alert type="warning" header={t("pages.addRiders.removed", {count: removedRiders.length})}>
                    <SpaceBetween size="xs">
                        <span>{t("pages.addRiders.removedHint")}</span>
                        {removedList}
                    </SpaceBetween>
                </Alert>
            )}
            <Box float="right">
                <Button
                    variant="primary"
                    disabled={!summary}
                    disabledReason={t("pages.addRiders.nothingChanges")}
                    loading={isPending}
                    onClick={() => removedRiders.length ? setIsAsking(true) : save()}
                >
                    {t("pages.addRiders.save")}
                </Button>
            </Box>
            {isAsking && (
                <ConfirmModal
                    title={t("pages.addRiders.confirm", {count: removedRiders.length})}
                    action={t("pages.addRiders.save")}
                    isLoading={isPending}
                    onConfirm={save}
                    onCancel={() => setIsAsking(false)}
                >
                    <SpaceBetween size="s">
                        <Box variant="strong">{race}</Box>
                        <Box>{t("pages.addRiders.removedHint")}</Box>
                        {removedList}
                    </SpaceBetween>
                </ConfirmModal>
            )}
        </SpaceBetween>
    );
};

export default RiderListChanges;
