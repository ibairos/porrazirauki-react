import SpaceBetween from "@awsui/components-react/space-between";
import React, { ReactNode, useState } from "react";
import NavigationBar from "components/NavigationBar";
import Container from "@awsui/components-react/container";
import Header from "@awsui/components-react/header";
import { FlashbarProps } from "@awsui/components-react/flashbar/interfaces";
import Flashbar from "@awsui/components-react/flashbar";
import Competition from "model/Competition";
import CompetitionsSelect from "components/CompetitionsSelect";
import SelectAnswersForm from "pages/admin/pages/select_answers/components/SelectAnswersForm";


const EditCompetitionPage: React.FC = () => {

    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const getSubmitFlashbar = (): ReactNode => (
        <Flashbar
            items={[{
                ...submitMessage,
                dismissible: true,
                dismissLabel: "Cerrar mensaje",
                onDismiss: () => setSubmitMessage(undefined)
            }]}
        />
    );

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                header={<Header variant="h1">Edit competition</Header>}
            >
                <SpaceBetween size={"m"}>
                    <CompetitionsSelect
                        selectedCompetition={competition}
                        setSelectedCompetition={setCompetition}
                        disabledStates={[]}
                    />
                    {submitMessage && getSubmitFlashbar()}
                    {competition && (
                        <SelectAnswersForm competition={competition} />
                    )}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default EditCompetitionPage;
