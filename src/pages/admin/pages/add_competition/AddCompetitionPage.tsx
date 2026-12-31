import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Autosuggest from "@cloudscape-design/components/autosuggest";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import SpaceBetween from "@cloudscape-design/components/space-between";
import {KNOWN_RACES, KnownRace} from "common/races";
import NewCompetition from "model/admin/NewCompetition";
import {RaceKind} from "model/RaceKind";
import AdminLayout from "pages/admin/components/AdminLayout";
import RaceFeaturesField from "pages/admin/components/RaceFeaturesField";
import RaceKindField from "pages/admin/components/RaceKindField";
import StartTimeField from "pages/admin/components/StartTimeField";
import AddCompetitionButton from "pages/admin/pages/add_competition/components/AddCompetitionButton";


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

    const {t} = useTranslation(["admin", "common"]);
    const [competition, setCompetition] = useState<NewCompetition>({});
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const change = (changes: NewCompetition): void => setCompetition({...competition, ...changes});

    return (
        <AdminLayout title={t("pages.addCompetition.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <form onSubmit={e => e.preventDefault()}>
                <Form
                    actions={
                        <SpaceBetween direction="horizontal" size="xs">
                            <Button formAction="none" variant="link" href="/admin">{t("common:buttons.cancel")}</Button>
                            <AddCompetitionButton
                                competition={competition}
                                onAdded={() => setCompetition({})}
                                setSubmitMessage={setSubmitMessage}
                            />
                        </SpaceBetween>
                    }
                >
                    <SpaceBetween size="l">
                        <FormField label={t("fields.year")}>
                            <Input
                                inputMode="numeric"
                                value={competition.year?.toString() ?? ""}
                                onChange={({detail}) => setCompetition(
                                    withYear(competition, parseInt(detail.value, 10) || undefined)
                                )}
                            />
                        </FormField>
                        <FormField
                            label={t("fields.code")}
                            description={t("race.codeHint")}
                            warningText={competition.code && !findRace(competition) && t("race.unknownCode")}
                        >
                            <Autosuggest
                                options={competition.year ? KNOWN_RACES.map(race => ({
                                    value: getCode(race, competition.year),
                                    description: race.name
                                })) : []}
                                empty={t("race.yearFirst")}
                                enteredTextLabel={code => t("race.useCode", {code})}
                                value={competition.code ?? ""}
                                onChange={({detail}) => setCompetition(withCode(competition, detail.value))}
                            />
                        </FormField>
                        <FormField label={t("fields.name")}>
                            <Input value={competition.name ?? ""} onChange={({detail}) => change({name: detail.value})}/>
                        </FormField>
                        <RaceKindField
                            kind={competition.kind}
                            onChange={kind => setCompetition(withKind(competition, kind))}
                        />
                        <RaceFeaturesField
                            kind={competition.kind}
                            features={competition.features}
                            onChange={features => change({features})}
                        />
                        <FormField label={t("fields.logoUrl")}>
                            <Input
                                inputMode="url"
                                value={competition.logoUrl ?? ""}
                                onChange={({detail}) => change({logoUrl: detail.value})}
                            />
                        </FormField>
                        <StartTimeField
                            startsAt={competition.startsAt}
                            onChange={startsAt => change({startsAt})}
                            isOpen
                        />
                        {competition.kind !== RaceKind.ONE_DAY && (
                            <FormField label={t("fields.numberOfStages")}>
                                <Input
                                    inputMode="numeric"
                                    value={competition.numberOfStages?.toString() ?? ""}
                                    onChange={({detail}) => change({numberOfStages: parseInt(detail.value, 10) || undefined})}
                                />
                            </FormField>
                        )}
                        <FormField label={t("fields.shortName")}>
                            <Input
                                value={competition.shortName ?? ""}
                                onChange={({detail}) => change({shortName: detail.value})}
                            />
                        </FormField>
                    </SpaceBetween>
                </Form>
            </form>
        </AdminLayout>
    );
};

export default AddCompetitionPage;
