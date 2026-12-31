import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import CompetitionsSelect from "components/CompetitionsSelect";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import AdminLayout from "pages/admin/components/AdminLayout";
import RecalculatePointsButton from "pages/admin/pages/recalculate_points/components/RecalculatePointsButton";


const RecalculatePointsPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <AdminLayout
            title={t("pages.recalculatePoints.title")}
            description={t("pages.recalculatePoints.hint")}
            message={submitMessage}
            setMessage={setSubmitMessage}
        >
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[CompetitionState.NOT_STARTED]}
                empty={<Alert>{t("noneUnderWay")}</Alert>}
            />
            {competition && <RecalculatePointsButton competition={competition} setSubmitMessage={setSubmitMessage}/>}
        </AdminLayout>
    );
};

export default RecalculatePointsPage;
