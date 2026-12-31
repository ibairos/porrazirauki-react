import React, {useCallback, useState} from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import Checkbox from "@cloudscape-design/components/checkbox";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import SpaceBetween from "@cloudscape-design/components/space-between";
import CompetitionsSelect from "components/CompetitionsSelect";
import StageSelect from "components/StageSelect";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {RaceKind} from "model/RaceKind";
import AdminLayout from "pages/admin/components/AdminLayout";
import AddPointsButton from "pages/admin/pages/add_points/components/AddPointsButton";


const AddPointsPage: React.FC = () => {

    const {t} = useTranslation("admin");
    const [competition, setCompetition] = useState<Competition>();
    const [stage, setStage] = useState(1);
    const [isTTT, setIsTTT] = useState(false);
    const [useAlternateSource, setUseAlternateSource] = useState(false);
    const [isDone, setIsDone] = useState(false);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    // The stage before may have been a team time trial, and have its points already.
    const changeStage = useCallback((newStage: number) => {
        setStage(newStage);
        setIsTTT(false);
        setIsDone(false);
    }, []);

    return (
        <AdminLayout
            title={t("pages.addPoints.title")}
            description={t("pages.addPoints.hint")}
            message={submitMessage}
            setMessage={setSubmitMessage}
        >
            <CompetitionsSelect
                selectedCompetition={competition}
                setSelectedCompetition={setCompetition}
                disabledStates={[CompetitionState.NOT_STARTED, CompetitionState.FINISHED]}
                empty={<Alert>{t("noneUnderWay")}</Alert>}
            />
            {competition && (
                <SpaceBetween size="m">
                    <StageSelect
                        competition={competition}
                        stage={stage}
                        setStage={changeStage}
                        startsWithNext
                        label={t("fields.stage")}
                    />
                    {competition.kind !== RaceKind.ONE_DAY && (
                        <Checkbox
                            checked={isTTT}
                            onChange={({detail}) => {
                                setIsTTT(detail.checked);
                                setIsDone(false);
                            }}
                            description={t("pages.addPoints.tttHint")}
                        >
                            {t("pages.addPoints.ttt")}
                        </Checkbox>
                    )}
                    <Checkbox
                        checked={useAlternateSource}
                        onChange={({detail}) => {
                            setUseAlternateSource(detail.checked);
                            setIsDone(false);
                        }}
                        description={t("pages.addPoints.alternateSourceHint")}
                    >
                        {t("pages.addPoints.alternateSource")}
                    </Checkbox>
                    <AddPointsButton
                        competition={competition}
                        stage={stage}
                        isTTT={isTTT}
                        useAlternateSource={useAlternateSource}
                        isDone={isDone}
                        onDone={() => setIsDone(true)}
                        setSubmitMessage={setSubmitMessage}
                    />
                </SpaceBetween>
            )}
        </AdminLayout>
    );
};

export default AddPointsPage;
