import React, {Dispatch, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import {SelectProps} from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Textarea from "@cloudscape-design/components/textarea";
import Rider from "model/Rider";
import RiderSynonym from "model/RiderSynonym";
import SearchableSelect from "pages/admin/components/SearchableSelect";
import useExplainError from "pages/admin/hooks/useExplainError";
import parseRiderList from "pages/admin/util/parseRiderList";
import {toNameOptions} from "pages/admin/util/toNameOptions";


/** One that nobody has, and whom it may be. */
export interface UnknownName {
    name: string;
    synonyms: RiderSynonym[];
}

interface SynonymsFromListProps {
    placeholder: string;
    findUnknown: (riders: Rider[]) => Promise<UnknownName[]>;
    save: (synonyms: RiderSynonym[]) => Promise<void>;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** The names of a list that nobody has, to say whose spelling each one is. */
const SynonymsFromList: React.FC<SynonymsFromListProps> = ({placeholder, findUnknown, save, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const explain = useExplainError();
    const [text, setText] = useState("");
    const [unknown, setUnknown] = useState<UnknownName[]>([]);
    const [chosenIds, setChosenIds] = useState<Record<string, string | undefined>>({});
    const {riders} = parseRiderList(text);

    const names = unknown.map(({name, synonyms}) => {
        const options = toNameOptions(synonyms);
        return {name, options, chosen: options.find(({value}) => value === chosenIds[name])};
    });
    const chosen = names.flatMap(({name, chosen}) => chosen ? [{name, option: chosen}] : []);

    const changeText = (newText: string): void => {
        setText(newText);
        setUnknown([]);
        setChosenIds({});
    };

    const {mutate: search, isPending: isSearching} = useMutation({
        mutationFn: findUnknown,
        onMutate: () => setSubmitMessage(undefined),
        onSuccess: found => {
            setUnknown(found);
            if (!found.length) {
                setSubmitMessage({type: "success", header: t("pages.addRiderSynonyms.allKnown")});
            }
        },
        onError: error => setSubmitMessage({
            type: "error",
            header: t("pages.addRiderSynonyms.searchError"),
            content: explain(error)
        })
    });

    const {mutate: saveChosen, isPending: isSaving} = useMutation({
        mutationFn: (saved: {name: string, option: SelectProps.Option}[]) => (
            save(saved.map(({name, option}) => ({preferredNameId: Number(option.value), synonym: name})))
        ),
        onSuccess: (_response, saved) => {
            setSubmitMessage({
                type: "success",
                header: t("pages.addRiderSynonyms.success"),
                content: saved.map(({name, option}) => <div key={name}>{name} → {option.label}</div>)
            });
            setUnknown(current => current.filter(({name}) => !saved.some(other => other.name === name)));
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.addRiderSynonyms.error"),
            content: t("common:errors.tryAgain")
        })
    });

    return (
        <SpaceBetween size="m">
            <FormField
                label={t("pages.addRiders.list")}
                description={t("pages.addRiders.listHint")}
                constraintText={riders.length > 0 && t("pages.addRiders.read", {count: riders.length})}
                errorText={text.trim() && !riders.length && t("pages.addRiders.noneRead")}
                stretch
            >
                <Textarea
                    value={text}
                    onChange={({detail}) => changeText(detail.value)}
                    // The names that come back are of this list.
                    readOnly={isSearching}
                    disableBrowserAutocorrect
                    disableBrowserSpellcheck
                    rows={12}
                />
            </FormField>
            <Box float="right">
                <Button
                    variant={names.length ? "normal" : "primary"}
                    disabled={!riders.length}
                    disabledReason={t("pages.addRiders.pasteFirst")}
                    loading={isSearching}
                    onClick={() => search(riders)}
                >
                    {t("pages.addRiderSynonyms.search")}
                </Button>
            </Box>
            {names.length > 0 && (
                <SpaceBetween size="m">
                    <Header variant="h2" description={t("pages.addRiders.unknownHint")}>
                        {t("pages.addRiders.unknown", {count: names.length})}
                    </Header>
                    {names.map(({name, options}) => (
                        <FormField key={name} label={name}>
                            <SearchableSelect
                                options={options}
                                value={chosenIds[name]}
                                onChange={id => setChosenIds({...chosenIds, [name]: id})}
                                placeholder={placeholder}
                            />
                        </FormField>
                    ))}
                    <Box float="right">
                        <Button
                            variant="primary"
                            disabled={!chosen.length}
                            disabledReason={t("pages.addRiders.chooseOne")}
                            loading={isSaving}
                            onClick={() => saveChosen(chosen)}
                        >
                            {t("pages.addRiders.saveNames")}
                        </Button>
                    </Box>
                </SpaceBetween>
            )}
        </SpaceBetween>
    );
};

export default SynonymsFromList;
