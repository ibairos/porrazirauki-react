import SpaceBetween from "@cloudscape-design/components/space-between";
import React, { useCallback, useState } from "react";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Competition from "model/Competition";
import CompetitionsSelect from "components/CompetitionsSelect";
import CompetitionsHeader from "components/CompetitionsHeader";
import { CompetitionState } from "model/CompetitionState";
import { RaceKind } from "model/RaceKind";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import StageSelect from "components/StageSelect";
import AddPointsButton from "pages/admin/pages/add_points/components/AddPointsButton";
import CombativeForm from "pages/admin/pages/add_points/components/CombativeForm";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Checkbox from "@cloudscape-design/components/checkbox";
import Link from "@cloudscape-design/components/link";
import SubmitFlashbar from "components/SubmitFlashbar";


const AddPointsPage: React.FC = () => {

    const [selectedCompetition, setSelectedCompetition] = useState<Competition>();
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [stage, setStage] = useState(1);
    const [isTTT, setIsTTT] = useState(false);
    const [useAlternateSource, setUseAlternateSource] = useState(false);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const isOneDay = selectedCompetition?.kind === RaceKind.ONE_DAY;

    // The stage before may have been a team time trial, and have its points already.
    const changeStage = useCallback((newStage: number) => {
        setStage(newStage);
        setIsTTT(false);
        setButtonEnabled(true);
    }, []);

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                header={
                    <Box variant={"span"}>
                        <Header variant="h1">Add points</Header>
                        <Link variant={"info"} href={"/admin"}>Back</Link>
                    </Box>
                }
            >
                <SpaceBetween size={"m"}>
                    <CompetitionsSelect
                        selectedCompetition={selectedCompetition}
                        setSelectedCompetition={setSelectedCompetition}
                        disabledStates={[CompetitionState.NOT_STARTED, CompetitionState.FINISHED]}
                    />
                    {selectedCompetition &&
                        <Container
                            variant={"default"}
                            header={<CompetitionsHeader competition={selectedCompetition} />}
                        >
                            <SpaceBetween size={"m"}>
                                {submitMessage && (
                                    <SubmitFlashbar
                                        submitMessage={submitMessage}
                                        setSubmitMessage={setSubmitMessage}
                                    />
                                )}
                                <Alert>
                                    A stage can be scored when its last rider finishes: a few minutes after the
                                    winner on the flat, up to 45 in the mountains. Scoring it again replaces its
                                    points, so do it if the jury changes something.
                                </Alert>
                                <StageSelect
                                    competition={selectedCompetition}
                                    stage={stage}
                                    setStage={changeStage}
                                    startsWithNext
                                />
                                {!isOneDay && (
                                    <Checkbox
                                        checked={isTTT}
                                        onChange={({ detail }) => setIsTTT(detail.checked)}
                                        description="Team time trial. Only the Tour and the Vuelta, and not with the alternate source."
                                    >
                                        TTT
                                    </Checkbox>
                                )}
                                <Checkbox
                                    checked={useAlternateSource}
                                    onChange={({ detail }) => setUseAlternateSource(detail.checked)}
                                    description="CQ Ranking and Wikipedia instead of the race's own site. Ready later the same evening."
                                >
                                    Alternate Source
                                </Checkbox>
                                <AddPointsButton
                                    competition={selectedCompetition}
                                    stage={stage}
                                    isTTT={isTTT}
                                    useAlternateSource={useAlternateSource}
                                    buttonEnabled={buttonEnabled}
                                    setButtonEnabled={setButtonEnabled}
                                    setSubmitMessage={setSubmitMessage}
                                />
                                {!isOneDay && (
                                    <CombativeForm
                                        key={selectedCompetition.code}
                                        competition={selectedCompetition}
                                        setSubmitMessage={setSubmitMessage}
                                    />
                                )}
                            </SpaceBetween>
                        </Container>
                    }
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default AddPointsPage;
