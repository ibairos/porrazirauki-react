import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import {SelectProps} from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import addRiderSynonyms from "api/addRiderSynonyms";
import getRiderSynonyms from "api/getRiderSynonyms";
import {useAuth} from "hooks/useAuth";
import AdminLayout from "pages/admin/components/AdminLayout";
import SearchableSelect from "pages/admin/components/SearchableSelect";
import {toNameOptions} from "pages/admin/util/toNameOptions";


/** Another spelling of the name of a rider, found in some results. */
const AddRiderSynonymPage: React.FC = () => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const [typedName, setTypedName] = useState("");
    // Whom it may be, with the name that was searched: another one may be somebody else.
    const [found, setFound] = useState<{name: string, options: SelectProps.Option[]}>();
    const [chosenId, setChosenId] = useState<string>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const name = typedName.trim();
    const options = found?.name === name ? found.options : [];
    const chosen = options.find(({value}) => value === chosenId);

    const changeName = (newName: string): void => {
        setTypedName(newName);
        setFound(undefined);
        setChosenId(undefined);
        // It was about the other name.
        setSubmitMessage(undefined);
    };

    const {mutate: search, isPending: isSearching} = useMutation({
        mutationFn: (searched: string) => getRiderSynonyms([{name: searched}], user?.token),
        onMutate: () => setSubmitMessage(undefined),
        onSuccess: ([unknown], searched) => {
            // The API leaves out the names that it knows.
            if (!unknown) {
                setSubmitMessage({
                    type: "info",
                    header: t("pages.addRiderSynonym.known"),
                    content: t("pages.addRiderSynonym.knownHint", {name: searched})
                });
            } else if (!unknown.synonyms.length) {
                setSubmitMessage({
                    type: "info",
                    header: t("pages.addRiderSynonym.none"),
                    content: t("pages.addRiderSynonym.noneHint", {name: searched}),
                    action: <Button href="/admin/add_rider">{t("pages.addRider.title")}</Button>
                });
            } else {
                setFound({name: searched, options: toNameOptions(unknown.synonyms)});
            }
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.addRiderSynonym.searchError"),
            content: t("common:errors.tryAgain")
        })
    });

    const {mutate: save, isPending: isSaving} = useMutation({
        mutationFn: ({synonym, rider}: {synonym: string, rider: SelectProps.Option}) => (
            addRiderSynonyms([{preferredNameId: Number(rider.value), synonym}], user?.token)
        ),
        onSuccess: (_response, {synonym, rider}) => {
            changeName("");
            setSubmitMessage({
                type: "success",
                header: t("pages.addRiderSynonym.success"),
                content: `${synonym} → ${rider.label}`
            });
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.addRiderSynonym.error"),
            content: t("common:errors.tryAgain")
        })
    });

    return (
        <AdminLayout title={t("pages.addRiderSynonym.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <form onSubmit={e => e.preventDefault()}>
                <SpaceBetween size="m">
                    <FormField label={t("pages.addRiderSynonym.name")} description={t("pages.addRiderSynonym.nameHint")}>
                        <Input
                            value={typedName}
                            onChange={({detail}) => changeName(detail.value)}
                            disableBrowserAutocorrect
                        />
                    </FormField>
                    <Box float="right">
                        <Button
                            variant={options.length ? "normal" : "primary"}
                            disabled={!name}
                            disabledReason={t("fields.writeName")}
                            loading={isSearching}
                            onClick={() => search(name)}
                        >
                            {t("pages.addRiderSynonym.search")}
                        </Button>
                    </Box>
                </SpaceBetween>
            </form>
            {options.length > 0 && (
                <SpaceBetween size="m">
                    <FormField label={t("pages.addRiderSynonym.rider", {name})}>
                        <SearchableSelect
                            options={options}
                            value={chosenId}
                            onChange={setChosenId}
                            placeholder={t("pages.addRiders.chooseRider")}
                        />
                    </FormField>
                    <Box float="right">
                        <Button
                            variant="primary"
                            disabled={!chosen}
                            disabledReason={t("pages.addRiders.chooseRider")}
                            loading={isSaving}
                            onClick={() => chosen && save({synonym: name, rider: chosen})}
                        >
                            {t("pages.addRiderSynonym.save")}
                        </Button>
                    </Box>
                </SpaceBetween>
            )}
        </AdminLayout>
    );
};

export default AddRiderSynonymPage;
