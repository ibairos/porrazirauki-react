import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Icon from "@cloudscape-design/components/icon";
import Popover from "@cloudscape-design/components/popover";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Answer from "model/Answer";
import Question from "model/Question";
import {QuestionState} from "model/QuestionState";


interface PossibleAnswersPopoverProps {
    question: Question;
    /** The one that the player chose. */
    chosen: Answer;
}

/** What a player answered: green if it was right and red if it wasn't. Pressing it shows the other possible answers. */
const PossibleAnswersPopover: React.FC<PossibleAnswersPopoverProps> = ({question, chosen}) => {

    const {t} = useTranslation("standings");
    const isDecided = question.state === QuestionState.ANSWERED;

    // Like Cloudscape's StatusIndicator, which splits words at the end of a line.
    const mark = (answer: Answer) => answer.answerId === question.answerId ? (
        <Box variant="span" color="text-status-success">
            <Icon name="status-positive" variant="success" ariaLabel={t("answersTable.right")} /> {answer.text}
        </Box>
    ) : (
        <Box variant="span" color="text-status-error">
            <Icon name="status-negative" variant="error" ariaLabel={t("answersTable.wrong")} /> {answer.text}
        </Box>
    );

    const describe = (answer: Answer) => {
        const isChosen = answer.answerId === chosen.answerId;
        return isDecided && (isChosen || answer.answerId === question.answerId)
            ? mark(answer)
            : <Box variant={isChosen ? "strong" : "span"}>{answer.text}</Box>;
    };

    return (
        <Popover
            position="top"
            size="medium"
            triggerType="text"
            content={
                <SpaceBetween direction="vertical" size="s">
                    {question.answers.map(answer => <div key={answer.answerId}>{describe(answer)}</div>)}
                </SpaceBetween>
            }
        >
            {isDecided ? mark(chosen) : (
                <Box variant="span">
                    <Icon name="status-pending" variant="subtle" ariaLabel={t("answersTable.pending")} /> {chosen.text}
                </Box>
            )}
        </Popover>
    );
};

export default PossibleAnswersPopover;
