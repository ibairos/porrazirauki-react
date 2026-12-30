import React, {Dispatch, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Select from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import deletePoints from "api/deletePoints";
import getCombative from "api/getCombative";
import {FINAL_STAGE} from "common/stages";
import ConfirmModal from "components/ConfirmModal";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {RaceKind} from "model/RaceKind";


interface DeletePointsFormProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** The points of one stage. It's never chosen by itself, and it's asked again before they go. */
const DeletePointsForm: React.FC<DeletePointsFormProps> = ({competition, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const queryClient = useQueryClient();
    const [chosenStage, setChosenStage] = useState<number>();
    const [isAsking, setIsAsking] = useState(false);
    const isOneDay = competition.kind === RaceKind.ONE_DAY;
    const race = `${competition.name} ${competition.year}`;

    // It has every stage with points, whether they have a most combative rider or not.
    const {data: combative, error} = useQuery({
        queryKey: ["getCombative", competition.code],
        queryFn: () => getCombative(competition, user?.token)
    });

    const getName = (stage: number): string => (
        stage === FINAL_STAGE ? t("common:stages.overall") : t("common:stages.stageN", {n: stage})
    );
    /** A race of one day has only one. */
    const describe = (stage: number): string => isOneDay ? race : `${race}: ${getName(stage)}`;

    const {mutate: callDeletePoints, isPending} = useMutation({
        mutationFn: (stage: number) => deletePoints(competition, stage, user?.token),
        onSuccess: (_response, stage) => {
            setSubmitMessage({type: "success", header: t("pages.deletePoints.success"), content: describe(stage)});
            setChosenStage(undefined);
            queryClient.invalidateQueries({queryKey: ["getCombative", competition.code]});
            // The last stage with points may be another one now.
            queryClient.invalidateQueries({queryKey: ["getCompetitions"]});
        },
        onError: (_error, stage) => setSubmitMessage({
            type: "error",
            header: t("pages.deletePoints.error"),
            content: `${describe(stage)}. ${t("common:errors.tryAgain")}`
        }),
        onSettled: () => setIsAsking(false)
    });

    if (error) {
        return <Alert type="error">{t("common:errors.tryReload")}</Alert>;
    }
    if (!combative) {
        return <Spinner size="big"/>;
    }

    const stages = [...combative.map(({stage}) => stage), ...competition.lastStage === FINAL_STAGE ? [FINAL_STAGE] : []];
    if (!stages.length) {
        return <Alert>{t("pages.deletePoints.nothing")}</Alert>;
    }
    const options = stages.map(stage => ({value: `${stage}`, label: getName(stage)}));
    // Not one that is no longer there.
    const stage = isOneDay ? stages[0] : stages.find(other => other === chosenStage);

    return (
        <SpaceBetween size="m">
            {!isOneDay && (
                <FormField label={t("fields.stage")} description={t("pages.deletePoints.onlyWithPoints")}>
                    <Select
                        options={options}
                        selectedOption={options.find(({value}) => value === `${stage}`) ?? null}
                        placeholder={t("pages.deletePoints.choose")}
                        onChange={({detail}) => setChosenStage(Number(detail.selectedOption.value))}
                        selectedAriaLabel={t("common:common.selected")}
                    />
                </FormField>
            )}
            <Box float="right">
                <Button
                    variant="primary"
                    disabled={stage === undefined}
                    disabledReason={t("pages.deletePoints.choose")}
                    onClick={() => setIsAsking(true)}
                >
                    {t("pages.deletePoints.title")}
                </Button>
            </Box>
            {isAsking && stage !== undefined && (
                <ConfirmModal
                    title={t("pages.deletePoints.confirm")}
                    action={t("pages.deletePoints.title")}
                    isLoading={isPending}
                    onConfirm={() => callDeletePoints(stage)}
                    onCancel={() => setIsAsking(false)}
                >
                    <SpaceBetween size="s">
                        <Box variant="strong">{describe(stage)}</Box>
                        <Box>{t("pages.deletePoints.consequence")}</Box>
                    </SpaceBetween>
                </ConfirmModal>
            )}
        </SpaceBetween>
    );
};

export default DeletePointsForm;
