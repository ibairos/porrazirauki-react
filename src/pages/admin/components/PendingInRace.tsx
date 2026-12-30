import React from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import getCombative from "api/getCombative";
import getQuestions from "api/getQuestions";
import getRiders from "api/getRiders";
import {getCompetitionUrl} from "common/competitionUrl";
import {FINAL_STAGE, formatStages, getNextStage, isScoredToTheEnd} from "common/stages";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {Feature, hasFeature} from "model/Feature";
import {QuestionState} from "model/QuestionState";
import {RaceKind} from "model/RaceKind";


interface Task {
    text: string;
    note?: string;
    /** The page where it's done. */
    path: string;
}

/** What the admin has left to do in one race, each thing with the way to its page. */
const PendingInRace: React.FC<{competition: Competition}> = ({competition}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{league, user}] = useAuth();
    const isOn = competition.state === CompetitionState.STARTED;
    const isOneDay = competition.kind === RaceKind.ONE_DAY;

    const scored = useQuery({
        queryKey: ["getCombative", competition.code],
        queryFn: () => getCombative(competition, user?.token),
        enabled: isOn
    });
    const questions = useQuery({
        queryKey: ["getQuestions", competition.code],
        queryFn: () => getQuestions(competition, league!, user?.token),
        enabled: isOn && !!league && !!competition.hasQuestions
    });
    const riders = useQuery({
        queryKey: ["getRiders", competition.code],
        queryFn: () => getRiders(competition, league!, user?.token),
        enabled: !isOn && !!league
    });

    if ([scored, questions, riders].some(({isLoading}) => isLoading)) {
        return <Spinner/>;
    }

    const listStages = (stages: number[]) => ({count: stages.length, stages: formatStages(stages)});

    const getNextPoints = (): string => {
        const stage = getNextStage(competition);
        if (isOneDay) {
            return t("pending.race");
        }
        return stage === FINAL_STAGE ? t("pending.final") : t("pending.stage", {stage});
    };

    const getTasksWhileOn = (): Task[] => {
        const isOver = isScoredToTheEnd(competition);
        const {lastStage = -1, numberOfStages = 21} = competition;
        const stagesUpToNow = [...Array(isOver ? numberOfStages : Math.max(lastStage, 0)).keys()].map(index => index + 1);
        // Without knowing which ones have points, it can't be said that one lacks them.
        const skipped = scored.data ? stagesUpToNow.filter(number => !scored.data.some(({stage}) => stage === number)) : [];
        const withoutCombative = hasFeature(competition, Feature.COMBATIVE)
            ? (scored.data ?? []).filter(({riderId}) => riderId === null).map(({stage}) => stage)
            : [];
        const unanswered = (questions.data ?? []).filter(({state}) => state !== QuestionState.ANSWERED).length;

        return [
            ...isOver ? [] : [{text: getNextPoints(), path: "/admin/add_points"}],
            ...skipped.length ? [{text: t("pending.skipped", listStages(skipped)), path: "/admin/add_points"}] : [],
            ...withoutCombative.length ? [{
                text: isOneDay ? t("pending.combativeRace") : t("pending.combative", listStages(withoutCombative)),
                note: isOneDay ? undefined : t("pending.timeTrials"),
                path: "/admin/set_combative"
            }] : [],
            ...unanswered ? [{text: t("pending.questions", {count: unanswered}), path: "/admin/select_answers"}] : [],
            // The rest may never come: a stage that was cancelled, or a time trial.
            ...isOver && !unanswered ? [{text: t("pending.finish"), path: "/admin/edit_competition"}] : []
        ];
    };

    const getTasksBefore = (): Task[] => [
        ...riders.data?.length === 0 ? [{text: t("links.addRiders"), path: "/admin/add_riders"}] : [],
        ...hasFeature(competition, Feature.QUESTIONS) && !competition.hasQuestions
            ? [{text: t("links.addQuestion"), path: "/admin/add_question"}]
            : []
    ];

    const tasks = isOn ? getTasksWhileOn() : getTasksBefore();
    const couldNotCheck = !league || [scored, questions, riders].some(({isError}) => isError);

    return (
        <SpaceBetween size="xs">
            {tasks.map(({text, note, path}) => (
                <div key={text}>
                    <Link variant="primary" href={getCompetitionUrl(path, competition.code)}>{text}</Link>
                    {note && <Box color="text-body-secondary" fontSize="body-s">{note}</Box>}
                </div>
            ))}
            {couldNotCheck && <StatusIndicator type="warning">{t("pending.couldNotCheck")}</StatusIndicator>}
            {!tasks.length && !couldNotCheck && <StatusIndicator type="success">{t("pending.nothing")}</StatusIndicator>}
        </SpaceBetween>
    );
};

export default PendingInRace;
