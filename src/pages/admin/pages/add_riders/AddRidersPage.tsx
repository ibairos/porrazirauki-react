import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Textarea from "@cloudscape-design/components/textarea";
import CompetitionsSelect from "components/CompetitionsSelect";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import AdminLayout from "pages/admin/components/AdminLayout";
import ReviewRiders from "pages/admin/pages/add_riders/components/ReviewRiders";
import parseRiderList from "pages/admin/util/parseRiderList";


const AddRidersPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [competition, setCompetition] = useState<Competition>();
    const [text, setText] = useState("");
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const {riders, unreadable} = parseRiderList(text);

    return (
        <AdminLayout title={t("pages.addRiders.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[CompetitionState.STARTED, CompetitionState.FINISHED]}
                empty={<Alert>{t("noneOpen")}</Alert>}
            />
            {competition && (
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
                            onChange={({detail}) => setText(detail.value)}
                            disableBrowserAutocorrect
                            disableBrowserSpellcheck
                            rows={12}
                        />
                    </FormField>
                    {riders.length > 0 && unreadable.length > 0 && (
                        <Alert type="warning" header={t("pages.addRiders.unreadable", {count: unreadable.length})}>
                            <SpaceBetween size="xs">
                                <span>{t("pages.addRiders.unreadableHint")}</span>
                                {unreadable.map((row, index) => <Box key={index} variant="code" display="block">{row}</Box>)}
                            </SpaceBetween>
                        </Alert>
                    )}
                    <ReviewRiders
                        // What was reviewed was this list, in this race.
                        key={`${competition.code}\n${text}`}
                        competition={competition}
                        riders={riders}
                        setSubmitMessage={setSubmitMessage}
                        // Another list may have been pasted while this one was being saved.
                        onSaved={() => setText(current => current === text ? "" : current)}
                    />
                </SpaceBetween>
            )}
        </AdminLayout>
    );
};

export default AddRidersPage;
