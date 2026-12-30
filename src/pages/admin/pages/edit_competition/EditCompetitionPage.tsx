import SpaceBetween from "@cloudscape-design/components/space-between";
import React, { useState } from "react";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Competition from "model/Competition";
import Form from "@cloudscape-design/components/form";
import Input from "@cloudscape-design/components/input";
import Multiselect from "@cloudscape-design/components/multiselect";
import Button from "@cloudscape-design/components/button";
import EditCompetitionButton from "pages/admin/pages/edit_competition/components/EditCompetitionButton";
import CompetitionsSelect from "components/CompetitionsSelect";
import Select from "@cloudscape-design/components/select";
import { CompetitionState } from "model/CompetitionState";
import { RaceKind } from "model/RaceKind";
import Icon from "@cloudscape-design/components/icon";
import Grid from "@cloudscape-design/components/grid";
import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SubmitFlashbar from "components/SubmitFlashbar";
import useRules from "hooks/useRules";
import RaceFeaturesField from "pages/admin/components/RaceFeaturesField";
import RaceKindField from "pages/admin/components/RaceKindField";
import StartTimeField from "pages/admin/components/StartTimeField";
import { isToCome } from "pages/admin/util/startTime";


const EditCompetitionPage: React.FC = () => {

    const [competition, setCompetition] = useState<Competition>();
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const {data: rules} = useRules();

    const changeCompetition = (competition: Competition): void => {
        setCompetition(competition);
        setButtonEnabled(true);
    }

    const changeStart = (startsAt: string | null): void => changeCompetition({
        ...competition,
        startsAt,
        // Putting back a start that had already closed the competition opens it
        // again. It's done here so that the form shows it before it's saved.
        state: competition?.state === CompetitionState.STARTED && isToCome(startsAt)
            ? CompetitionState.NOT_STARTED
            : competition?.state
    });

    const stageOptions = [...Array(competition?.numberOfStages || 0).keys()].map(index => ({
        value: `${index + 1}`,
        label: `Stage ${index + 1}`
    }));

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                header={
                    <Box variant={"span"}>
                        <Header variant="h1">Edit competition</Header>
                        <Link variant={"info"} href={"/admin"}>Back</Link>
                    </Box>
                }
            >
                <SpaceBetween size={"m"}>
                    <CompetitionsSelect
                        selectedCompetition={competition}
                        setSelectedCompetition={setCompetition}
                        disabledStates={[]}
                    />
                    {submitMessage && (
                        <SubmitFlashbar
                            submitMessage={submitMessage}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                    <form onSubmit={e => e.preventDefault()}>
                        <Form
                            actions={
                                <SpaceBetween direction="horizontal" size="xs">
                                    <Button formAction="none" variant="link" href="/">
                                        Cancelar
                                    </Button>
                                    <EditCompetitionButton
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
                                        inputMode="text"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            name: detail.value
                                        })}
                                        value={competition?.name || ""}
                                    />
                                </FormField>
                                <FormField key={"year"} label={<Header variant="h2">Year</Header>}>
                                    <Input
                                        inputMode="numeric"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            year: parseInt(detail.value, 10) || undefined
                                        })}
                                        value={competition?.year?.toString() || ""}
                                    />
                                </FormField>
                                <FormField key={"code"} label={<Header variant="h2">Code</Header>}>
                                    <Input
                                        inputMode="text"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            code: detail.value
                                        })}
                                        value={competition?.code || ""}
                                    />
                                </FormField>
                                <FormField key={"logoUrl"} label={<Header variant="h2">Logo URL</Header>}>
                                    <Grid
                                        gridDefinition={[{ colspan: 11 }, { colspan: 1 }]}
                                    >
                                        <Input
                                            inputMode="url"
                                            onChange={({ detail }) => changeCompetition({
                                                ...competition,
                                                logoUrl: detail.value
                                            })}
                                            value={competition?.logoUrl || ""}
                                        />
                                        <Icon url={competition?.logoUrl} />
                                    </Grid>
                                </FormField>
                                <StartTimeField
                                    startsAt={competition?.startsAt}
                                    onChange={changeStart}
                                    isOpen={competition?.state === CompetitionState.NOT_STARTED}
                                />
                                <FormField key={"state"} label={<Header variant="h2">State</Header>}>
                                    <Select
                                        selectedOption={{
                                            label: competition?.state,
                                            value: competition?.state
                                        }}
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            state: CompetitionState[detail.selectedOption.value as keyof typeof CompetitionState]
                                        })}
                                        options={[CompetitionState.NOT_STARTED, CompetitionState.STARTED, CompetitionState.FINISHED].map(state => ({
                                            label: state,
                                            value: state
                                        }))}
                                        selectedAriaLabel="Selected"
                                    />
                                </FormField>
                                <RaceKindField
                                    kind={competition?.kind}
                                    // Another kind has other features: back to its usual ones.
                                    onChange={kind => changeCompetition({...competition, kind, features: rules?.[kind].usualFeatures})}
                                />
                                <RaceFeaturesField
                                    kind={competition?.kind}
                                    features={competition?.features}
                                    onChange={features => changeCompetition({...competition, features})}
                                />
                                {competition?.kind !== RaceKind.ONE_DAY && (
                                    <SpaceBetween direction="vertical" size="l">
                                        <FormField key={"numberOfStages"} label={<Header variant="h2">Number of stages</Header>}>
                                            <Input
                                                inputMode="numeric"
                                                onChange={({ detail }) => changeCompetition({
                                                    ...competition,
                                                    numberOfStages: parseInt(detail.value, 10) || undefined
                                                })}
                                                value={competition?.numberOfStages?.toString() || ""}
                                            />
                                        </FormField>
                                        <FormField
                                            key={"mountainStages"}
                                            label={<Header variant="h2">Mountain stages</Header>}
                                            description="They only decide the mountain jersey. While there are none, they are read from Wikipedia when a stage is scored."
                                        >
                                            <Multiselect
                                                options={stageOptions}
                                                selectedOptions={stageOptions.filter(({ value }) => (
                                                    competition?.mountainStages?.includes(Number(value))
                                                ))}
                                                placeholder="Choose the stages"
                                                onChange={({ detail }) => changeCompetition({
                                                    ...competition,
                                                    mountainStages: detail.selectedOptions.length
                                                        ? detail.selectedOptions.map(({ value }) => Number(value)).sort((a, b) => a - b)
                                                        : null
                                                })}
                                            />
                                        </FormField>
                                    </SpaceBetween>
                                )}
                                <FormField key={"shortName"} label={<Header variant="h2">Short name</Header>}>
                                    <Input
                                        inputMode="text"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            shortName: detail.value
                                        })}
                                        value={competition?.shortName || ""}
                                    />
                                </FormField>
                                <FormField key={"lastStage"} label={<Header variant="h2">Last stage</Header>}>
                                    <Input
                                        inputMode="numeric"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            lastStage: parseInt(detail.value, 10)
                                        })}
                                        value={`${competition?.lastStage}`}
                                    />
                                </FormField>
                                <FormField key={"updating"} label={<Header variant="h2">Updating</Header>}>
                                    <Input
                                        inputMode="text"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            updating: JSON.parse(detail.value)
                                        })}
                                        value={Boolean(competition?.updating).toString()}
                                    />
                                </FormField>
                            </SpaceBetween>
                        </Form>
                    </form>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default EditCompetitionPage;
