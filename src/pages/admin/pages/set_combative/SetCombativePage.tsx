import React, {useState} from "react";
import {useSearchParams} from "react-router-dom";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Container from "@cloudscape-design/components/container";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import CompetitionsSelect from "components/CompetitionsSelect";
import NavigationBar from "components/NavigationBar";
import SubmitFlashbar from "components/SubmitFlashbar";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {Feature, hasFeature} from "model/Feature";
import CombativeForm from "pages/admin/pages/set_combative/components/CombativeForm";


const SetCombativePage: React.FC = () => {

    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const [searchParams] = useSearchParams();

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                header={
                    <Box variant="span">
                        <Header
                            variant="h1"
                            description="For when the sources take too long, or have someone else. Scoring the stage again keeps who you set here, unless the sources have somebody by then."
                        >
                            Set the most combative rider
                        </Header>
                        <Link variant="info" href="/admin">Back</Link>
                    </Box>
                }
            >
                <SpaceBetween size="m">
                    <CompetitionsSelect
                        selectedCompetition={competition}
                        setSelectedCompetition={setCompetition}
                        disabledStates={[CompetitionState.NOT_STARTED]}
                        initialCode={searchParams.get("competition") || undefined}
                        isListed={listed => hasFeature(listed, Feature.COMBATIVE)}
                        empty={
                            <Alert>
                                No race with a most combative rider has started yet. Which races have one is chosen
                                in <Link href="/admin/edit_competition">Edit competition</Link>.
                            </Alert>
                        }
                    />
                    {submitMessage && (
                        <SubmitFlashbar
                            submitMessage={submitMessage}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                    {competition && (
                        <CombativeForm
                            // Another competition has other stages and other riders.
                            key={competition.code}
                            competition={competition}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default SetCombativePage;
