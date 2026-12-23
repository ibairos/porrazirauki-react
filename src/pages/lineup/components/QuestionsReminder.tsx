import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "react-query";
import Button from "@awsui/components-react/button";
import Flashbar from "@awsui/components-react/flashbar";
import SpaceBetween from "@awsui/components-react/space-between";
import getQuestions from "api/getQuestions";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import Question from "model/Question";


const SECONDS_BEFORE_LEAVING = 10;

interface QuestionsReminderProps {
    competition: Competition;
    onClose: () => void;
}

/**
 * Takes the user to the questions of the competition, unless they are all
 * answered or the user prefers to stay. Mount it right after a lineup is saved.
 */
const QuestionsReminder: React.FC<QuestionsReminderProps> = ({competition, onClose}) => {

    const {t} = useTranslation("lineup");
    const [{league, user}] = useAuth();
    const [secondsLeft, setSecondsLeft] = useState(SECONDS_BEFORE_LEAVING);

    // <LeagueRoute> wraps /lineup in App.tsx, so league is always defined here.
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const leagueForApi = league!;

    // A key of its own and no cache: QuestionsForm preselects the saved answers
    // only after a fetch, so it must not find these already cached. If the
    // request fails nothing is shown: the lineup is saved all the same.
    const {data: questions} = useQuery<Question[], Error>(
        `getQuestionsToRemind-${competition.code}`,
        () => getQuestions(competition, leagueForApi, user?.token),
        {cacheTime: 0}
    );
    const isPending = !!questions?.some(question => !question.answers.some(answer => answer.selected));
    const questionsUrl = `/questions?competition=${encodeURIComponent(competition.code || "")}`;

    useEffect(() => {
        if (!isPending) {
            return;
        }
        if (secondsLeft === 0) {
            onClose();
            window.location.assign(questionsUrl);
            return;
        }
        const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
        return () => clearTimeout(timer);
    }, [isPending, secondsLeft, questionsUrl, onClose]);

    return isPending ? (
        <Flashbar
            items={[{
                type: "info",
                header: t("questionsReminder.header", {competition: competition.name}),
                // role="timer" keeps screen readers from announcing every second.
                content: <span role="timer">{t("questionsReminder.countdown", {seconds: secondsLeft})}</span>,
                action: (
                    <SpaceBetween direction="horizontal" size="xs">
                        <Button onClick={onClose}>{t("questionsReminder.stay")}</Button>
                        <Button href={questionsUrl}>{t("questionsReminder.goNow")}</Button>
                    </SpaceBetween>
                )
            }]}
        />
    ) : null;
};

export default QuestionsReminder;
