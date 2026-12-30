import React, {SetStateAction, Dispatch, useRef} from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import saveLineups from "api/saveLineups";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import {FlashbarProps, IconProps} from "@cloudscape-design/components";
import League from "model/League";
import {useAuth} from "hooks/useAuth";
import {Team} from "pages/lineup/util/team";


interface SubmitLineupsButtonProps {
    team: Team;
    /** What keeps the team from being saved, in words. */
    missing: string[];
    league: League;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    buttonIconName: IconProps.Name | undefined;
    setButtonIconName: Dispatch<SetStateAction<IconProps.Name | undefined>>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    /** `isOnScreen` is false if the team has been changed since it was sent. */
    onSaved: (team: Team, isOnScreen: boolean) => void;
}

const SubmitLineupsButton: React.FC<SubmitLineupsButtonProps> = (props) => {

    const {t} = useTranslation(["lineup", "common", "errors"]);
    const {team, missing, league} = props;

    const [{user}] = useAuth();
    const queryClient = useQueryClient();

    // The team on screen when a save ends can differ from the one it sent.
    const onScreen = useRef(team);
    onScreen.current = team;

    const {
        isPending: saveLineupsIsLoading,
        mutate: callSaveLineups
    } = useMutation({
        mutationFn: ({competition, riders, captain}: Team) => saveLineups(competition, league, riders, captain, user?.token),
        onSuccess: (_response, saved) => {
            props.setSubmitMessage({
                header: t("lineup:saveSuccess"),
                type: "success",
                content: "",
            });
            const isOnScreen = onScreen.current.riders === saved.riders && onScreen.current.captain === saved.captain;
            if (isOnScreen) {
                props.setButtonIconName("status-positive");
                props.setButtonEnabled(false);
            }
            props.onSaved(saved, isOnScreen);
            // One thing less to do.
            queryClient.invalidateQueries({queryKey: ["getNotifications"]});
        },
        onError: (error) => {
            const hasStarted = error instanceof CompetitionStartedError;
            props.setSubmitMessage({
                header: t("errors:saveLineup"),
                type: "error",
                content: hasStarted ? t("errors:competitionStarted") : t("common:errors.tryAgain"),
            });
            props.setButtonIconName("status-negative");
            props.setButtonEnabled(!hasStarted);
        }
    });

    // After a save, until something changes. Or for good, if the race has started.
    const whyNotAgain = props.buttonIconName === "status-positive" ? t("common:unsaved.nothing") : t("errors:competitionStarted");

    return (
        <Button
            disabled={!props.buttonEnabled || missing.length > 0}
            disabledReason={missing.join(" · ") || whyNotAgain}
            iconAlign="left"
            iconName={props.buttonIconName}
            loading={saveLineupsIsLoading}
            variant="primary"
            onClick={() => callSaveLineups(team)}
        >
            {t("common:buttons.save")}
        </Button>
    );
};

export default SubmitLineupsButton;
