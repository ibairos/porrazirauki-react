import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import addTeamSynonyms from "api/addTeamSynonyms";
import getTeamSynonyms from "api/getTeamSynonyms";
import CompetitionsSelect from "components/CompetitionsSelect";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import AdminLayout from "pages/admin/components/AdminLayout";
import SynonymsFromList from "pages/admin/components/SynonymsFromList";


const AddTeamSynonymsPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [{user}] = useAuth();
    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <AdminLayout title={t("pages.addTeamSynonyms.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[CompetitionState.STARTED, CompetitionState.FINISHED]}
                empty={<Alert>{t("noneOpen")}</Alert>}
            />
            {competition && (
                <SynonymsFromList
                    // The teams of another season are others.
                    key={competition.code}
                    placeholder={t("pages.addRiders.chooseTeam")}
                    findUnknown={async riders => (await getTeamSynonyms(riders, competition, user?.token))
                        .map(({teamName, synonyms}) => ({name: teamName, synonyms}))}
                    save={synonyms => addTeamSynonyms(synonyms, user?.token)}
                    setSubmitMessage={setSubmitMessage}
                />
            )}
        </AdminLayout>
    );
};

export default AddTeamSynonymsPage;
