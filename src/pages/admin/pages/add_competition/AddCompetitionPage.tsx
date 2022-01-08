import SpaceBetween from "@awsui/components-react/space-between";
import React, { ReactNode, useState } from "react";
import NavigationBar from "components/NavigationBar";
import Container from "@awsui/components-react/container";
import Header from "@awsui/components-react/header";
import { FlashbarProps } from "@awsui/components-react/flashbar/interfaces";
import Flashbar from "@awsui/components-react/flashbar";
import FormField from "@awsui/components-react/form-field";
import Competition from "model/Competition";
import Form from "@awsui/components-react/form";
import Input from "@awsui/components-react/input";
import Button from "@awsui/components-react/button";
import AddCompetitionButton from "pages/admin/pages/add_competition/components/AddCompetitionButton";


const AddRidersPage: React.FC = () => {

    const [competition, setCompetition] = useState<Competition>({});
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const changeCompetition = (competition: Competition): void => {
        setCompetition(competition);
        setButtonEnabled(true);
    }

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
                header={<Header variant="h1">Add riders</Header>}
            >
                <SpaceBetween size={"m"}>
                    <Container
                        variant={"default"}
                        header={<Header>Add competition</Header>}
                    >
                        <SpaceBetween size={"m"}>
                            {submitMessage && getSubmitFlashbar()}
                            <form onSubmit={e => e.preventDefault()}>
                                <Form
                                    actions={
                                        <SpaceBetween direction="horizontal" size="xs">
                                            <Button formAction="none" variant="link" href="/">
                                                Cancelar
                                            </Button>
                                            <AddCompetitionButton
                                                competition={competition}
                                                setCompetition={setCompetition}
                                                buttonEnabled={buttonEnabled}
                                                setButtonEnabled={setButtonEnabled}
                                                setSubmitMessage={setSubmitMessage}
                                            />
                                        </SpaceBetween>
                                    }
                                >
                                    <SpaceBetween direction="vertical" size="l">
                                        <FormField key={"name"} label={<Header variant="h2">Name</Header>}>
                                            <Input
                                                onChange={({ detail }) => changeCompetition({
                                                    ...competition,
                                                    name: detail.value
                                                })}
                                                value={competition?.name || ""}
                                            />
                                        </FormField>
                                        <FormField key={"year"} label={<Header variant="h2">Year</Header>}>
                                            <Input
                                                onChange={({ detail }) => changeCompetition({
                                                    ...competition,
                                                    year: parseInt(detail.value)
                                                })}
                                                value={competition?.year ? `${competition?.year}` : ""}
                                            />
                                        </FormField>
                                        <FormField key={"code"} label={<Header variant="h2">Code</Header>}>
                                            <Input
                                                onChange={({ detail }) => changeCompetition({
                                                    ...competition,
                                                    code: detail.value
                                                })}
                                                value={competition?.code || ""}
                                            />
                                        </FormField>
                                        <FormField key={"logoUrl"} label={<Header variant="h2">Logo URL</Header>}>
                                            <Input
                                                onChange={({ detail }) => changeCompetition({
                                                    ...competition,
                                                    logoUrl: detail.value
                                                })}
                                                value={competition?.logoUrl || ""}
                                            />
                                        </FormField>
                                    </SpaceBetween>
                                </Form>
                            </form>
                        </SpaceBetween>
                    </Container>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default AddRidersPage;
