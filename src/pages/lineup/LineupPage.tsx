import React, { useCallback, useState } from "react";
import {useTranslation} from "react-i18next";
import SpaceBetween from "@awsui/components-react/space-between";
import NavigationBar from "components/NavigationBar";
import Container from "@awsui/components-react/container";
import Header from "@awsui/components-react/header";
import LineupsTable from "pages/lineup/components/LineupsTable";
import QuestionsReminder from "pages/lineup/components/QuestionsReminder";
import Competition from "model/Competition";
import CompetitionsSelect from "components/CompetitionsSelect";
import NoOpenCompetitionsFlashbar from "components/NoOpenCompetitionsFlashbar";
import { CompetitionState } from "model/CompetitionState";
import SubmitFlashbar from "components/SubmitFlashbar";
import { FlashbarProps } from "@awsui/components-react";


const LineupPage: React.FC = () => {

    const {t} = useTranslation("lineup");
    const [selectedCompetition, setSelectedCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    // The competition whose lineup has just been saved, until it's changed again:
    // leaving for the questions must never lose riders picked after saving.
    const [savedCompetition, setSavedCompetition] = useState<Competition>();
    const forgetSaved = useCallback(() => setSavedCompetition(undefined), []);

    return (
        <SpaceBetween size={"l"}>
            <NavigationBar />
            <Container
                variant={"default"}
                header={
                    <Header variant={"h2"}>
                        {t("title")}
                    </Header>
                }
            >
                <SpaceBetween size={"l"}>
                    <CompetitionsSelect
                        selectedCompetition={selectedCompetition}
                        setSelectedCompetition={setSelectedCompetition}
                        disabledStates={[CompetitionState.STARTED, CompetitionState.FINISHED]}
                    />
                    {!!selectedCompetition ? (
                        <SpaceBetween direction="vertical" size="l">
                            {submitMessage && (
                                <SubmitFlashbar
                                    submitMessage={submitMessage}
                                    setSubmitMessage={setSubmitMessage}
                                />
                            )}
                            {savedCompetition && savedCompetition.code === selectedCompetition.code && (
                                <QuestionsReminder
                                    competition={savedCompetition}
                                    onClose={forgetSaved}
                                />
                            )}
                            <LineupsTable
                                competition={selectedCompetition}
                                setSubmitMessage={setSubmitMessage}
                                onSaved={setSavedCompetition}
                                onChange={forgetSaved}
                            />
                        </SpaceBetween>
                    ) : (
                        <NoOpenCompetitionsFlashbar />
                    )}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default LineupPage;
