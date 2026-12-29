import Box from "@cloudscape-design/components/box";
import Popover from "@cloudscape-design/components/popover";
import React from "react";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Answer from "model/Answer";
import {StatusIndicator} from "@cloudscape-design/components";


interface PossibleAnswersPopoverProps {
    answers: Answer[];
    userAnswerId: number;
    userAnswerText: string;
    correctAnswerId: number | undefined;
}

const PossibleAnswersPopover: React.FC<PossibleAnswersPopoverProps> = (props) => {

    const answers = props.answers;
    const userAnswerId = props.userAnswerId;
    const userAnswerText = props.userAnswerText;
    const correctAnswerId = props.correctAnswerId;

    return (
        <Popover
            position="top"
            size="medium"
            triggerType="text"
            content={
                <SpaceBetween direction={"vertical"} size={"s"}>
                    {answers.map(answer => {
                        if (correctAnswerId) {
                            if (answer.answerId === correctAnswerId) {
                                return <StatusIndicator key={answer.answerId} type="success">{answer.text}</StatusIndicator>
                            } else if (answer.answerId === userAnswerId) {
                                return <StatusIndicator key={answer.answerId} type="error">{answer.text}</StatusIndicator>
                            } else {
                                return <Box key={answer.answerId} variant="span">{answer.text}</Box>;
                            }
                        } else {
                            const variant = answer.answerId === userAnswerId ? "strong" : "span";
                            return <Box key={answer.answerId} variant={variant}>{answer.text}</Box>;
                        }
                    })}
                </SpaceBetween>
            }
        >
            <Box variant="span">{userAnswerText}</Box>
        </Popover>
    );
};

export default PossibleAnswersPopover;
