import React, {Dispatch, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import addRiderSynonyms from "api/addRiderSynonyms";
import addTeamSynonyms from "api/addTeamSynonyms";
import createRiders from "api/createRiders";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import RidersPreview from "model/admin/RidersPreview";
import RiderSynonym from "model/RiderSynonym";
import {COUNTRY_OPTIONS} from "pages/admin/util/countryOptions";


/** Instead of a known name: nobody has it yet. */
const NEW_RIDER = "new";

/** What was chosen for each name. */
type Choices = Record<string, string | undefined>;

interface UnknownNamesProps {
    competition: Competition;
    preview: RidersPreview;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    /** The names that were chosen have been saved. */
    onSaved: () => void;
}

/** The closest spelling of each one, closest first. */
const toOptions = (suggestions: RiderSynonym[]): SelectProps.Option[] => (
    suggestions
        .filter(({preferredNameId}, index) => suggestions.findIndex(other => other.preferredNameId === preferredNameId) === index)
        .map(({preferredNameId, synonym}) => ({value: `${preferredNameId}`, label: synonym}))
);

/** The names of the list that nobody has: each one is another spelling of a known one, or a new rider. */
const UnknownNames: React.FC<UnknownNamesProps> = ({competition, preview, setSubmitMessage, onSaved}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const [chosenRiders, setChosenRiders] = useState<Choices>({});
    const [chosenTeams, setChosenTeams] = useState<Choices>({});
    const [countries, setCountries] = useState<Choices>({});

    const riderNames = preview.unknownRiders.map(({riderName}) => riderName);
    const teamNames = preview.unknownTeams.map(({teamName}) => teamName);
    const hasTeams = preview.unknownTeams.every(({synonyms}) => synonyms.length);
    const isAnyChosen = riderNames.some(name => chosenRiders[name]) || teamNames.some(name => chosenTeams[name]);

    const getSpellings = (names: string[], choices: Choices): RiderSynonym[] => (
        names
            .filter(name => choices[name] && choices[name] !== NEW_RIDER)
            .map(name => ({preferredNameId: Number(choices[name]), synonym: name}))
    );

    const {mutate: saveNames, isPending} = useMutation({
        mutationFn: async () => {
            const newRiders = riderNames.filter(name => chosenRiders[name] === NEW_RIDER);
            const riderSpellings = getSpellings(riderNames, chosenRiders);
            const teamSpellings = getSpellings(teamNames, chosenTeams);
            newRiders.length && await createRiders(newRiders.map(name => ({name, country: countries[name]})), user?.token);
            riderSpellings.length && await addRiderSynonyms(riderSpellings, user?.token);
            teamSpellings.length && await addTeamSynonyms(teamSpellings, user?.token);
        },
        onSuccess: onSaved,
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.addRiders.saveNamesError"),
            content: t("common:errors.tryAgain")
        })
    });

    const renderSelect = (
        name: string, options: SelectProps.Option[], placeholder: string, choices: Choices, setChoices: (choices: Choices) => void
    ) => (
        <Select
            options={options}
            selectedOption={options.find(({value}) => value === choices[name]) ?? null}
            onChange={({detail}) => setChoices({...choices, [name]: detail.selectedOption.value})}
            placeholder={placeholder}
            filteringType="auto"
            filteringPlaceholder={t("common:table.filterByNamePlaceholder")}
            empty={t("common:table.noMatch")}
            selectedAriaLabel={t("common:common.selected")}
        />
    );

    return (
        <SpaceBetween size="m">
            <Header variant="h2" description={t("pages.addRiders.unknownHint")}>
                {t("pages.addRiders.unknown", {count: riderNames.length + teamNames.length})}
            </Header>
            {preview.unknownRiders.map(({riderName, synonyms}) => (
                <SpaceBetween key={riderName} size="xs">
                    <FormField label={riderName}>
                        {renderSelect(riderName, [
                            {value: NEW_RIDER, label: t("pages.addRiders.newRider")},
                            ...toOptions(synonyms)
                        ], t("pages.addRiders.chooseRider"), chosenRiders, setChosenRiders)}
                    </FormField>
                    {chosenRiders[riderName] === NEW_RIDER && (
                        <FormField label={t("pages.addRiders.country")}>
                            {renderSelect(riderName, COUNTRY_OPTIONS, t("pages.addRiders.chooseCountry"), countries, setCountries)}
                        </FormField>
                    )}
                </SpaceBetween>
            ))}
            {hasTeams ? preview.unknownTeams.map(({teamName, synonyms}) => (
                <FormField key={teamName} label={t("pages.addRiders.team", {team: teamName})}>
                    {renderSelect(teamName, toOptions(synonyms), t("pages.addRiders.chooseTeam"), chosenTeams, setChosenTeams)}
                </FormField>
            )) : (
                <Alert type="warning">{t("pages.addRiders.noTeams", {year: competition.year})}</Alert>
            )}
            <Box float="right">
                <Button
                    variant="primary"
                    disabled={!isAnyChosen}
                    disabledReason={t("pages.addRiders.chooseOne")}
                    loading={isPending}
                    onClick={() => saveNames()}
                >
                    {t("pages.addRiders.saveNames")}
                </Button>
            </Box>
        </SpaceBetween>
    );
};

export default UnknownNames;
