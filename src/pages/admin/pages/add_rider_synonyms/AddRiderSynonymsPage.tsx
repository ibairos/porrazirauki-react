import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import addRiderSynonyms from "api/addRiderSynonyms";
import getRiderSynonyms from "api/getRiderSynonyms";
import {useAuth} from "hooks/useAuth";
import AdminLayout from "pages/admin/components/AdminLayout";
import SynonymsFromList from "pages/admin/components/SynonymsFromList";


const AddRiderSynonymsPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [{user}] = useAuth();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <AdminLayout title={t("pages.addRiderSynonyms.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <SynonymsFromList
                placeholder={t("pages.addRiders.chooseRider")}
                findUnknown={async riders => (await getRiderSynonyms(riders, user?.token))
                    .map(({riderName, synonyms}) => ({name: riderName, synonyms}))}
                save={synonyms => addRiderSynonyms(synonyms, user?.token)}
                setSubmitMessage={setSubmitMessage}
            />
        </AdminLayout>
    );
};

export default AddRiderSynonymsPage;
