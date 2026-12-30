import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import CompetitionsSelect from "components/CompetitionsSelect";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import AdminLayout from "pages/admin/components/AdminLayout";
import DeletePointsForm from "pages/admin/pages/delete_points/components/DeletePointsForm";


const DeletePointsPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <AdminLayout title={t("pages.deletePoints.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[CompetitionState.NOT_STARTED, CompetitionState.FINISHED]}
                empty={<Alert>{t("noneUnderWay")}</Alert>}
            />
            {competition && (
                // Another race has other stages, and none of them is chosen.
                <DeletePointsForm key={competition.code} competition={competition} setSubmitMessage={setSubmitMessage}/>
            )}
        </AdminLayout>
    );
};

export default DeletePointsPage;
