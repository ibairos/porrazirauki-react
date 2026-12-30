import React from "react";
import {useTranslation} from "react-i18next";
import Table from "@cloudscape-design/components/table";
import Box from "@cloudscape-design/components/box";
import Header from "@cloudscape-design/components/header";
import UserAnswer from "model/UserAnswer";
import Question from "model/Question";
import PossibleAnswersPopover from "components/PossibleAnswersPopover";


interface AllAnswersTableProps {
    username: string;
    questions: Question[];
    answers: UserAnswer[];
    points: number;
}

const AllAnswersTable: React.FC<AllAnswersTableProps> = (props) => {

    const {t} = useTranslation(["standings", "common"]);

    const findQuestion = ({questionId}: UserAnswer) => props.questions.find(question => question.questionId === questionId);

    return (
        <Table
            columnDefinitions={[
                {
                    id: "question",
                    header: t("standings:answersTable.columns.question"),
                    cell: (answer: UserAnswer) => <Box variant="span">{findQuestion(answer)?.text}</Box>
                },
                {
                    id: "answer",
                    header: t("standings:answersTable.columns.answer"),
                    // Enough for a surname and its mark on a phone.
                    minWidth: 125,
                    cell: (answer: UserAnswer) => {
                        const question = findQuestion(answer);
                        const chosen = question?.answers.find(({answerId}) => answerId === answer.answerId);
                        return question && chosen && <PossibleAnswersPopover question={question} chosen={chosen} />;
                    }
                }
            ]}
            items={props.answers}
            // So that the answers are in view on a phone too.
            wrapLines
            loadingText={t("standings:answersTable.loading")}
            sortingDisabled
            empty={
                <Box textAlign="center" color="inherit">
                    <Box
                        padding={{bottom: "s"}}
                        variant="p"
                        color="inherit"
                    >
                        {t("standings:answersTable.empty")}
                    </Box>
                </Box>
            }
            header={<Header variant="h2">{props.username}</Header>}
            footer={<Box variant="h4" textAlign="right" color="text-status-info">{props.points} {t("common:common.points")}</Box>}
        />
    );
};

export default AllAnswersTable;
