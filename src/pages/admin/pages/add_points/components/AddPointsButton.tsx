import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import {AxiosError} from "axios";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import addPoints from "api/addPoints";
import {getCompetitionUrl} from "common/competitionUrl";
import {FINAL_STAGE} from "common/stages";
import {useAuth} from "hooks/useAuth";
import PointsReport from "model/admin/PointsReport";
import Competition from "model/Competition";
import {RaceKind} from "model/RaceKind";
import {describeReport} from "pages/admin/util/describeReport";


interface AddPointsButtonProps {
    competition: Competition;
    stage: number;
    isTTT: boolean;
    useAlternateSource: boolean;
    /** Whether it has just been done, with all of that. */
    isDone: boolean;
    onDone: () => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddPointsButton: React.FC<AddPointsButtonProps> = (props) => {

    const {competition, stage, isTTT, useAlternateSource, isDone, onDone, setSubmitMessage} = props;
    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();

    const race = `${competition.name} ${competition.year}`;
    const stageName = stage === FINAL_STAGE ? t("common:stages.overall") : t("common:stages.stageN", {n: stage});

    /** What to do about it. */
    const explain = (code: string | undefined): string => {
        switch (code) {
            case "INCOMPLETE_RESULTS":
                return t("pages.addPoints.incomplete");
            case "RIDER_NOT_FOUND":
                return t("pages.addPoints.unknownRider");
            default:
                return t("common:errors.tryAgain");
        }
    };

    const {mutate: add, isPending} = useMutation<PointsReport, AxiosError<{code?: string, description?: string}>>({
        mutationFn: () => addPoints(competition, stage, isTTT, useAlternateSource, user?.token),
        onMutate: () => setSubmitMessage(undefined),
        onSuccess: report => {
            setSubmitMessage({
                type: "success",
                header: t("pages.addPoints.success"),
                content: [
                    competition.kind === RaceKind.ONE_DAY ? race : `${race}: ${stageName}`,
                    ...describeReport(report, t)
                ].map(sentence => <div key={sentence}>{sentence}</div>),
                action: report.withoutCombative.length > 0 && (
                    <Button href={getCompetitionUrl("/admin/set_combative", competition.code)}>
                        {t("pages.addPoints.setByHand")}
                    </Button>
                )
            });
            onDone();
        },
        // It can be pressed again: most of the time the stage isn't over yet
        // or a rider needs a synonym, and the way out is to try again.
        onError: error => {
            const {code, description} = error.response?.data ?? {};
            setSubmitMessage({
                type: "error",
                header: t("pages.addPoints.error"),
                content: (
                    <>
                        {explain(code)}
                        {/* In the words of the API, which say how many riders are left, or whose name it is. */}
                        {description && <Box variant="small" color="inherit" display="block">{description}</Box>}
                    </>
                ),
                action: code === "RIDER_NOT_FOUND" && (
                    <Button href="/admin/add_rider_synonym">{t("pages.addRiderSynonym.title")}</Button>
                )
            });
        }
    });

    return (
        <Box float="right">
            <Button
                variant="primary"
                disabled={isDone}
                disabledReason={t("pages.addPoints.again")}
                loading={isPending}
                onClick={() => add()}
            >
                {t("pages.addPoints.title")}
            </Button>
        </Box>
    );
};

export default AddPointsButton;
