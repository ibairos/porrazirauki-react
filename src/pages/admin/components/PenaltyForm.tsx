import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import SpaceBetween from "@cloudscape-design/components/space-between";
import addPenalty from "api/addPenalty";
import removePenalty from "api/removePenalty";
import CompetitionsSelect from "components/CompetitionsSelect";
import ConfirmModal from "components/ConfirmModal";
import LeaguesSelect from "components/LeaguesSelect";
import UsersSelect from "components/UsersSelect";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import League from "model/League";
import User from "model/User";
import AdminLayout from "pages/admin/components/AdminLayout";


interface Penalty {
    league: League;
    player: User;
    competition: Competition;
    points: number;
}

interface PenaltyFormProps {
    /** Or removing: then all the ones of the player in that race and league go, so it asks first. */
    isAdding: boolean;
}

/** The penalties of a player, in one race of one league. */
const PenaltyForm: React.FC<PenaltyFormProps> = ({isAdding}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const [league, setLeague] = useState<League>();
    const [player, setPlayer] = useState<User>();
    const [competition, setCompetition] = useState<Competition>();
    const [points, setPoints] = useState("");
    const [toRemove, setToRemove] = useState<Penalty>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const page = isAdding ? "addPenalty" as const : "removePenalty" as const;
    const hasPoints = !isAdding || /^0*[1-9]\d*$/.test(points);
    const getRace = ({name, year}: Competition): string => `${name} ${year}`;

    const {mutate: save, isPending} = useMutation({
        mutationFn: ({league, player, competition, points}: Penalty) => isAdding
            ? addPenalty(player, competition.code!, league.leagueId, points, user?.token)
            : removePenalty(player, competition.code!, league.leagueId, user?.token),
        onMutate: () => setSubmitMessage(undefined),
        onSuccess: (_response, {league, player, competition, points}) => {
            setSubmitMessage({
                type: "success",
                header: t(`pages.${page}.success`),
                content: t(`pages.${page}.done`, {
                    player: player.name,
                    race: getRace(competition),
                    league: league.name,
                    count: points
                })
            });
            // Pressed again, it would add another one.
            setPoints("");
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t(`pages.${page}.error`),
            content: t("common:errors.tryAgain")
        }),
        onSettled: () => setToRemove(undefined)
    });

    const submit = isAdding ? save : setToRemove;

    return (
        <AdminLayout
            title={t(`pages.${page}.title`)}
            description={t(`pages.${page}.hint`)}
            message={submitMessage}
            setMessage={setSubmitMessage}
        >
            <FormField label={t("fields.league")}>
                <LeaguesSelect
                    selectedLeague={league}
                    setSelectedLeague={chosen => {
                        setLeague(chosen);
                        // Another league has other players.
                        setPlayer(undefined);
                    }}
                />
            </FormField>
            {league && (
                <FormField label={t("fields.player")}>
                    <UsersSelect selectedUser={player} setSelectedUser={setPlayer} leagueId={league.leagueId}/>
                </FormField>
            )}
            <FormField label={t("fields.race")}>
                <CompetitionsSelect
                    selectedCompetition={competition}
                    setSelectedCompetition={setCompetition}
                    disabledStates={[]}
                />
            </FormField>
            {isAdding && (
                <FormField
                    label={t("fields.points")}
                    errorText={points && !hasPoints && t("pages.addPenalty.writePoints")}
                >
                    <Input inputMode="numeric" value={points} onChange={({detail}) => setPoints(detail.value.trim())}/>
                </FormField>
            )}
            <Box float="right">
                <Button
                    variant="primary"
                    disabled={!player || !hasPoints || !competition}
                    disabledReason={player && !hasPoints ? t("pages.addPenalty.writePoints") : t("pages.addPenalty.choosePlayer")}
                    loading={isPending}
                    onClick={() => league && player && competition
                        && submit({league, player, competition, points: Number(points)})}
                >
                    {t(`pages.${page}.title`)}
                </Button>
            </Box>
            {toRemove && (
                <ConfirmModal
                    title={t("pages.removePenalty.confirm")}
                    action={t("pages.removePenalty.title")}
                    isLoading={isPending}
                    onConfirm={() => save(toRemove)}
                    onCancel={() => setToRemove(undefined)}
                >
                    <SpaceBetween size="s">
                        <Box variant="strong">
                            {`${toRemove.player.name}: ${getRace(toRemove.competition)} (${toRemove.league.name})`}
                        </Box>
                        <Box>{t("pages.removePenalty.consequence")}</Box>
                    </SpaceBetween>
                </ConfirmModal>
            )}
        </AdminLayout>
    );
};

export default PenaltyForm;
