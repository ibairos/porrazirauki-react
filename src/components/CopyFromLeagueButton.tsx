import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import ButtonDropdown from "@cloudscape-design/components/button-dropdown";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import {useAuth} from "hooks/useAuth";
import League from "model/League";


interface CopyFromLeagueButtonProps<Pick> {
    /** Loads what the user has saved in the given league. */
    load: (source: League) => Promise<Pick[]>;
    /** Puts those picks on screen. Saving them is left to the user. */
    apply: (picks: Pick[]) => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    disabled?: boolean;
}

/**
 * Give it the competition as `key`: a copy still loading when the user switches
 * to another one is then dropped instead of landing there.
 */
const CopyFromLeagueButton = <Pick, >(props: CopyFromLeagueButtonProps<Pick>): React.ReactElement | null => {

    const {t} = useTranslation("common");
    const [{user, league}] = useAuth();
    const otherLeagues = (user?.leagues || []).filter(other => other.leagueId !== league?.leagueId);

    // throwOnError is off because a 403 can also mean the user isn't in that
    // league any more, which is no reason to sign them out.
    const {mutate, isPending} = useMutation<Pick[], Error, League>({mutationFn: props.load, throwOnError: false});

    const copyFrom = (source: League) => mutate(source, {
        onSuccess: (picks) => {
            if (picks.length === 0) {
                props.setSubmitMessage({
                    type: "warning",
                    header: t("copyFromLeague.nothing", {league: source.name})
                });
                return;
            }
            props.apply(picks);
            props.setSubmitMessage({
                type: "info",
                header: t("copyFromLeague.copied", {league: source.name}),
                content: t("copyFromLeague.review")
            });
        },
        onError: () => props.setSubmitMessage({
            type: "error",
            header: t("copyFromLeague.error", {league: source.name}),
            content: t("errors.tryAgain")
        })
    });

    return otherLeagues.length > 0 ? (
        <ButtonDropdown
            disabled={props.disabled}
            loading={isPending}
            items={otherLeagues.map(other => ({id: `${other.leagueId}`, text: other.name}))}
            onItemClick={({detail}) => {
                const source = otherLeagues.find(other => `${other.leagueId}` === detail.id);
                source && copyFrom(source);
            }}
        >
            {t("copyFromLeague.button")}
        </ButtonDropdown>
    ) : null;
};

export default CopyFromLeagueButton;
