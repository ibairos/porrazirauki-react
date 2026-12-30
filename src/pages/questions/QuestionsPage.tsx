import React, { useState } from "react";
import {useTranslation} from "react-i18next";
import {useSearchParams} from "react-router-dom";
import Alert from "@cloudscape-design/components/alert";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Competition from "model/Competition";
import CompetitionsSelect from "components/CompetitionsSelect";
import { CompetitionState } from "model/CompetitionState";
import { RaceKind } from "model/RaceKind";
import QuestionsForm from "pages/questions/components/QuestionsForm";
import CompetitionsHeader from "components/CompetitionsHeader";
import NoOpenCompetitionsFlashbar from "components/NoOpenCompetitionsFlashbar";
import TimeToClose from "components/TimeToClose";


const hasQuestions = ({kind}: Competition): boolean => kind !== RaceKind.ONE_DAY;

const QuestionsPage: React.FC = () => {

    const {t} = useTranslation("questions");
    const [selectedCompetition, setSelectedCompetition] = useState<Competition>();
    const [searchParams] = useSearchParams();

    return (
        <SpaceBetween size={"l"}>
            <NavigationBar />
            <Container
                variant={"default"}
                header={
                    <Header variant={"h2"}>
                        {t("title")}
                    </Header>
                }
            >
                <SpaceBetween size={"l"}>
                    <CompetitionsSelect
                        selectedCompetition={selectedCompetition}
                        setSelectedCompetition={setSelectedCompetition}
                        disabledStates={[CompetitionState.STARTED, CompetitionState.FINISHED]}
                        initialCode={searchParams.get("competition") || undefined}
                        isPreferred={hasQuestions}
                    />
                    <Container
                        header={<CompetitionsHeader competition={selectedCompetition} />}
                    >
                    {/* It can close while it's on screen. */}
                    {selectedCompetition?.state === CompetitionState.NOT_STARTED ? (
                        <SpaceBetween size={"l"}>
                            {selectedCompetition.closesAt !== undefined && (
                                <TimeToClose closesAt={selectedCompetition.closesAt} />
                            )}
                            {hasQuestions(selectedCompetition)
                                ? <QuestionsForm competition={selectedCompetition} />
                                : <Alert>{t("none")}</Alert>
                            }
                        </SpaceBetween>
                    ) : (
                        <NoOpenCompetitionsFlashbar closed={selectedCompetition} />
                    )}
                    </Container>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default QuestionsPage;
