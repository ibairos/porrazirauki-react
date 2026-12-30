import SpaceBetween from "@cloudscape-design/components/space-between";
import React, { useState } from "react";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import Competition from "model/Competition";
import CompetitionsSelect from "components/CompetitionsSelect";
import { Feature, hasFeature } from "model/Feature";
import SelectAnswersForm from "pages/admin/pages/select_answers/components/SelectAnswersForm";
import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SubmitFlashbar from "components/SubmitFlashbar";


const EditCompetitionPage: React.FC = () => {

    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                header={
                    <Box variant={"span"}>
                        <Header variant="h1">Select answers</Header>
                        <Link variant={"info"} href={"/admin"}>Back</Link>
                    </Box>
                }
            >
                <SpaceBetween size={"m"}>
                    <CompetitionsSelect
                        selectedCompetition={competition}
                        setSelectedCompetition={setCompetition}
                        disabledStates={[]}
                        isListed={listed => hasFeature(listed, Feature.QUESTIONS)}
                    />
                    {submitMessage && (
                        <SubmitFlashbar
                            submitMessage={submitMessage}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                    {competition && (
                        <SelectAnswersForm competition={competition} />
                    )}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default EditCompetitionPage;
