import React, {useState} from "react";
import {Trans, useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Link from "@cloudscape-design/components/link";
import CompetitionsSelect from "components/CompetitionsSelect";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {Feature, hasFeature} from "model/Feature";
import AdminLayout from "pages/admin/components/AdminLayout";
import CombativeForm from "pages/admin/pages/set_combative/components/CombativeForm";


const SetCombativePage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [competition, setCompetition] = useState<Competition>();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    return (
        <AdminLayout
            title={t("pages.setCombative.title")}
            description={t("pages.setCombative.hint")}
            message={submitMessage}
            setMessage={setSubmitMessage}
        >
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[CompetitionState.NOT_STARTED]}
                isListed={listed => hasFeature(listed, Feature.COMBATIVE)}
                empty={
                    <Alert>
                        <Trans
                            t={t}
                            i18nKey="pages.setCombative.noRace"
                            // Their place in the list is their number in the text, from 0.
                            components={[<></>, <Link variant="primary" href="/admin/edit_competition">edit</Link>]}
                        />
                    </Alert>
                }
            />
            {competition && (
                <CombativeForm
                    // Another competition has other stages and other riders.
                    key={competition.code}
                    competition={competition}
                    setSubmitMessage={setSubmitMessage}
                />
            )}
        </AdminLayout>
    );
};

export default SetCombativePage;
