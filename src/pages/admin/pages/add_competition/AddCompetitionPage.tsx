import SpaceBetween from "@cloudscape-design/components/space-between";
import React, { useState } from "react";
import Autosuggest from "@cloudscape-design/components/autosuggest";
import { KNOWN_RACES, KnownRace } from "common/races";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Form from "@cloudscape-design/components/form";
import Input from "@cloudscape-design/components/input";
import Button from "@cloudscape-design/components/button";
import AddCompetitionButton from "pages/admin/pages/add_competition/components/AddCompetitionButton";
import NewCompetition from "model/admin/NewCompetition";
import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SubmitFlashbar from "components/SubmitFlashbar";
import { RaceKind } from "model/RaceKind";
import RaceFeaturesField from "pages/admin/components/RaceFeaturesField";
import RaceKindField from "pages/admin/components/RaceKindField";
import StartTimeField from "pages/admin/components/StartTimeField";


const getCode = (race: KnownRace, year: number | undefined): string => `${race.code}_${year}`;
const findRace = ({code, year}: NewCompetition): KnownRace | undefined => KNOWN_RACES.find(race => getCode(race, year) === code);

/** Another kind has other features: back to its usual ones. */
const withKind = ({features, ...competition}: NewCompetition, kind: RaceKind): NewCompetition => (
    kind === competition.kind && features ? {...competition, features} : {...competition, kind}
);

/** With the code of a known race, the rest is known too. A name that is already there stays. */
const withCode = (competition: NewCompetition, code: string): NewCompetition => {
    const race = findRace({...competition, code});
    return race ? {
        ...withKind(competition, race.kind),
        code,
        name: competition.name || race.name,
        shortName: competition.shortName || race.shortName,
        numberOfStages: race.numberOfStages
    } : {...competition, code};
};

/** The year is also in the code. */
const withYear = (competition: NewCompetition, year: number | undefined): NewCompetition => {
    const race = findRace(competition);
    return {...competition, year, code: race ? getCode(race, year) : competition.code};
};

const AddCompetitionPage: React.FC = () => {

    const [competition, setCompetition] = useState<NewCompetition>({});
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const changeCompetition = (competition: NewCompetition): void => {
        setCompetition(competition);
        setButtonEnabled(true);
    }

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                header={
                    <Box variant={"span"}>
                        <Header variant="h1">Add competition</Header>
                        <Link variant={"info"} href={"/admin"}>Back</Link>
                    </Box>
                }
            >
                <SpaceBetween size={"m"}>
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
                                <FormField key={"year"} label={<Header variant="h2">Year</Header>}>
                                    <Input
                                        inputMode="numeric"
                                        onChange={({ detail }) => changeCompetition(
                                            withYear(competition, parseInt(detail.value, 10) || undefined)
                                        )}
                                        value={competition?.year?.toString() || ""}
                                    />
                                </FormField>
                                <FormField
                                    key={"code"}
                                    label={<Header variant="h2">Code</Header>}
                                    description="Choose the race, and the rest is filled in. Its results are found by this code."
                                    warningText={competition.code && !findRace(competition)
                                        && "There are no results for this code: the race couldn't be scored. Choose one of the list."}
                                >
                                    <Autosuggest
                                        options={competition.year ? KNOWN_RACES.map(race => ({
                                            value: getCode(race, competition.year),
                                            description: race.name
                                        })) : []}
                                        empty="Fill in the year first."
                                        enteredTextLabel={code => `Use: "${code}"`}
                                        onChange={({ detail }) => changeCompetition(withCode(competition, detail.value))}
                                        value={competition?.code || ""}
                                    />
                                </FormField>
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
                                <RaceKindField
                                    kind={competition.kind}
                                    onChange={kind => changeCompetition(withKind(competition, kind))}
                                />
                                <RaceFeaturesField
                                    kind={competition.kind}
                                    features={competition.features}
                                    onChange={features => changeCompetition({...competition, features})}
                                />
                                <FormField key={"logoUrl"} label={<Header variant="h2">Logo URL</Header>}>
                                    <Input
                                        inputMode="url"
                                        onChange={({ detail }) => changeCompetition({
                                            ...competition,
                                            logoUrl: detail.value
                                        })}
                                        value={competition?.logoUrl || ""}
                                    />
                                </FormField>
                                <StartTimeField
                                    startsAt={competition.startsAt}
                                    onChange={startsAt => changeCompetition({...competition, startsAt})}
                                    isOpen
                                />
                                {competition.kind !== RaceKind.ONE_DAY && (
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
                            </SpaceBetween>
                        </Form>
                    </form>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default AddCompetitionPage;
