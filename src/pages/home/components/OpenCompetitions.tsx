import React from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import {getCompetitionUrl} from "common/competitionUrl";
import TimeToClose from "components/TimeToClose";
import Competition from "model/Competition";
import Notification from "model/Notification";
import {NotificationCode} from "model/NotificationCode";
import CompetitionCards from "pages/home/components/CompetitionCards";


interface OpenCompetitionsProps {
    competitions: Competition[];
    /** What is still to do in them, or undefined if it isn't known. */
    notifications: Notification[] | undefined;
}

interface PickProps {
    competition: Competition;
    /** Their page, and their texts. */
    picks: "lineup" | "questions";
    /** Undefined if it isn't known. */
    isMissing: boolean | undefined;
}

/** Whether the team, or the answers, are in, and the way there. */
const Pick: React.FC<PickProps> = ({competition, picks, isMissing}) => {
    const {t} = useTranslation("home");
    const text = t(isMissing ? `${picks}.fill` : `${picks}.see`);
    return (
        <SpaceBetween direction="horizontal" size="s" alignItems="center">
            {isMissing !== undefined && (
                <StatusIndicator type={isMissing ? "warning" : "success"}>
                    {t(isMissing ? `${picks}.missing` : `${picks}.saved`)}
                </StatusIndicator>
            )}
            <Button
                href={getCompetitionUrl(`/${picks}`, competition.code)}
                variant={isMissing ? "primary" : "normal"}
                // There is one like it for each race.
                ariaLabel={`${text}: ${competition.name} ${competition.year}`}
            >
                {text}
            </Button>
        </SpaceBetween>
    );
};

/** The first to close goes first. The ones that are started by hand, last. */
const byClosing = (one: Competition, other: Competition): number => (
    (one.closesAt ?? Number.MAX_SAFE_INTEGER) - (other.closesAt ?? Number.MAX_SAFE_INTEGER)
);

/** The races that can be filled in: what is left to do in each one, and until when. */
const OpenCompetitions: React.FC<OpenCompetitionsProps> = ({competitions, notifications}) => {

    const {t} = useTranslation("home");

    const isMissing = (wanted: NotificationCode, race: Competition): boolean | undefined => (
        notifications?.some(({code, competition}) => code === wanted && competition?.code === race.code)
    );

    return (
        <CompetitionCards title={t("openCompetitionsTitle")} competitions={[...competitions].sort(byClosing)}>
            {competition => (
                <SpaceBetween size="s">
                    {competition.closesAt !== undefined && <TimeToClose closesAt={competition.closesAt}/>}
                    <Pick
                        competition={competition}
                        picks="lineup"
                        isMissing={isMissing(NotificationCode.LINEUP_NOT_DONE, competition)}
                    />
                    {competition.hasQuestions && (
                        <Pick
                            competition={competition}
                            picks="questions"
                            isMissing={isMissing(NotificationCode.QUESTIONS_NOT_ANSWERED, competition)}
                        />
                    )}
                </SpaceBetween>
            )}
        </CompetitionCards>
    );
};

export default OpenCompetitions;
