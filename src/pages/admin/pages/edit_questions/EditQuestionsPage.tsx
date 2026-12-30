import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Link from "@cloudscape-design/components/link";
import CompetitionsSelect from "components/CompetitionsSelect";
import Competition from "model/Competition";
import {Feature, hasFeature} from "model/Feature";
import AdminLayout from "pages/admin/components/AdminLayout";
import QuestionsOfRace from "pages/admin/pages/edit_questions/components/QuestionsOfRace";


const EditQuestionsPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <AdminLayout title={t("links.questions")} message={submitMessage} setMessage={setSubmitMessage}>
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[]}
                isListed={listed => hasFeature(listed, Feature.QUESTIONS)}
                empty={
                    <Alert action={<Link href="/admin/edit_competition">{t("links.editCompetition")}</Link>}>
                        {t("pages.questions.noRace")}
                    </Alert>
                }
            />
            {competition && (
                <QuestionsOfRace key={competition.code} competition={competition} setSubmitMessage={setSubmitMessage}/>
            )}
        </AdminLayout>
    );
};

export default EditQuestionsPage;
