import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Grid from "@cloudscape-design/components/grid";
import Icon from "@cloudscape-design/components/icon";
import Input from "@cloudscape-design/components/input";
import Multiselect from "@cloudscape-design/components/multiselect";
import Select from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import CompetitionsSelect from "components/CompetitionsSelect";
import useRules from "hooks/useRules";
import useUnsavedChanges from "hooks/useUnsavedChanges";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {RaceKind} from "model/RaceKind";
import AdminLayout from "pages/admin/components/AdminLayout";
import RaceFeaturesField from "pages/admin/components/RaceFeaturesField";
import RaceKindField from "pages/admin/components/RaceKindField";
import StartTimeField from "pages/admin/components/StartTimeField";
import EditCompetitionButton from "pages/admin/pages/edit_competition/components/EditCompetitionButton";
import {isToCome} from "pages/admin/util/startTime";


const EditCompetitionPage: React.FC = () => {

    const {t} = useTranslation(["admin", "common"]);
    const [competition, setCompetition] = useState<Competition>();
    const [savedCompetition, setSavedCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const {data: rules} = useRules();
    const isChanged = competition !== savedCompetition;
    const {askFirst, unsavedModal} = useUnsavedChanges(isChanged);

    const choose = (chosen: Competition): void => {
        // The same one again is the list being loaded again, which can't undo what isn't saved yet.
        if (!isChanged || chosen.code !== competition?.code) {
            askFirst(() => {
                setCompetition(chosen);
                setSavedCompetition(chosen);
            });
        }
    };

    const change = (changes: Partial<Competition>): void => setCompetition({...competition, ...changes});

    const changeStart = (startsAt: string | null): void => change({
        startsAt,
        // Putting back a start that had already closed the competition opens it
        // again. It's done here so that the form shows it before it's saved.
        state: competition?.state === CompetitionState.STARTED && isToCome(startsAt)
            ? CompetitionState.NOT_STARTED
            : competition?.state
    });

    const states = [CompetitionState.NOT_STARTED, CompetitionState.STARTED, CompetitionState.FINISHED].map(value => ({
        value,
        label: t(`race.states.${value}`)
    }));
    const stages = [...Array(competition?.numberOfStages ?? 0).keys()].map(index => ({
        value: `${index + 1}`,
        label: t("common:stages.stageN", {n: index + 1})
    }));

    return (
        <AdminLayout title={t("pages.editCompetition.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={choose}
                disabledStates={[]}
            />
            {competition && (
                <form onSubmit={e => e.preventDefault()}>
                    <Form
                        actions={
                            <SpaceBetween direction="horizontal" size="xs">
                                <Button formAction="none" variant="link" href="/admin">{t("common:buttons.cancel")}</Button>
                                <EditCompetitionButton
                                    competition={competition}
                                    isChanged={isChanged}
                                    onSaved={setSavedCompetition}
                                    setSubmitMessage={setSubmitMessage}
                                />
                            </SpaceBetween>
                        }
                    >
                        <SpaceBetween size="l">
                            <FormField label={t("fields.name")}>
                                <Input value={competition.name ?? ""} onChange={({detail}) => change({name: detail.value})}/>
                            </FormField>
                            <FormField label={t("fields.year")}>
                                <Input
                                    inputMode="numeric"
                                    value={competition.year?.toString() ?? ""}
                                    onChange={({detail}) => change({year: parseInt(detail.value, 10) || undefined})}
                                />
                            </FormField>
                            <FormField label={t("fields.code")} description={t("race.codeFixed")}>
                                {/* It says which one is saved: with the code of another one, that one would be overwritten. */}
                                <Input readOnly value={competition.code ?? ""}/>
                            </FormField>
                            <FormField label={t("fields.logoUrl")}>
                                <Grid gridDefinition={[{colspan: 11}, {colspan: 1}]}>
                                    <Input
                                        inputMode="url"
                                        value={competition.logoUrl ?? ""}
                                        onChange={({detail}) => change({logoUrl: detail.value})}
                                    />
                                    <Icon url={competition.logoUrl}/>
                                </Grid>
                            </FormField>
                            <StartTimeField
                                startsAt={competition.startsAt}
                                onChange={changeStart}
                                isOpen={competition.state === CompetitionState.NOT_STARTED}
                            />
                            <FormField label={t("race.state")}>
                                <Select
                                    options={states}
                                    selectedOption={states.find(({value}) => value === competition.state) ?? null}
                                    onChange={({detail}) => change({state: detail.selectedOption.value as CompetitionState})}
                                    selectedAriaLabel={t("common:common.selected")}
                                />
                            </FormField>
                            <RaceKindField
                                kind={competition.kind}
                                // Another kind has other features: back to its usual ones.
                                onChange={kind => change({kind, features: rules?.[kind].usualFeatures})}
                            />
                            <RaceFeaturesField
                                kind={competition.kind}
                                features={competition.features}
                                onChange={features => change({features})}
                            />
                            {competition.kind !== RaceKind.ONE_DAY && (
                                <SpaceBetween size="l">
                                    <FormField label={t("fields.numberOfStages")}>
                                        <Input
                                            inputMode="numeric"
                                            value={competition.numberOfStages?.toString() ?? ""}
                                            onChange={({detail}) => change({numberOfStages: parseInt(detail.value, 10) || undefined})}
                                        />
                                    </FormField>
                                    <FormField label={t("race.mountainStages")} description={t("race.mountainStagesHint")}>
                                        <Multiselect
                                            options={stages}
                                            selectedOptions={stages.filter(({value}) => (
                                                competition.mountainStages?.includes(Number(value))
                                            ))}
                                            placeholder={t("race.chooseStages")}
                                            onChange={({detail}) => change({
                                                mountainStages: detail.selectedOptions.length
                                                    ? detail.selectedOptions.map(({value}) => Number(value)).sort((a, b) => a - b)
                                                    : null
                                            })}
                                            selectedAriaLabel={t("common:common.selected")}
                                        />
                                    </FormField>
                                </SpaceBetween>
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
            )}
            {unsavedModal}
        </AdminLayout>
    );
};

export default EditCompetitionPage;
