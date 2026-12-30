import React, { useCallback, useState } from "react";
import {useTranslation} from "react-i18next";
import AppLayout from "@cloudscape-design/components/app-layout";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import LineupsTable from "pages/lineup/components/LineupsTable";
import QuestionsReminder from "pages/lineup/components/QuestionsReminder";
import TeamPanel from "pages/lineup/components/TeamPanel";
import { isSameTeam, Team } from "pages/lineup/util/team";
import useUnsavedChanges from "hooks/useUnsavedChanges";
import Competition from "model/Competition";
import Rider from "model/Rider";
import CompetitionsSelect from "components/CompetitionsSelect";
import NoOpenCompetitionsFlashbar from "components/NoOpenCompetitionsFlashbar";
import { CompetitionState } from "model/CompetitionState";
import SubmitFlashbar from "components/SubmitFlashbar";
import TimeToClose from "components/TimeToClose";
import { FlashbarProps } from "@cloudscape-design/components";


const NO_RIDERS: Rider[] = [];

const LineupPage: React.FC = () => {

    const {t} = useTranslation("lineup");
    const [selectedCompetition, setSelectedCompetition] = useState<Competition>();
    // It can close while it's on screen.
    const isOpen = selectedCompetition?.state === CompetitionState.NOT_STARTED;
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    // The competition whose lineup has just been saved, until it's changed again:
    // leaving for the questions must never lose riders picked after saving.
    const [savedCompetition, setSavedCompetition] = useState<Competition>();
    const forgetSaved = useCallback(() => setSavedCompetition(undefined), []);
    // Kept with their competition, so they are never shown or saved for another one.
    const [picks, setPicks] = useState<Team>();
    const {riders: team, captain} = picks && picks.competition.code === selectedCompetition?.code
        ? picks
        : {riders: NO_RIDERS, captain: undefined};
    // What the API has, as far as this page knows. Always of the same competition as the picks.
    const [savedTeam, setSavedTeam] = useState<Team>();
    const isUnsaved = isOpen && !!picks && !!savedTeam
        && picks.competition.code === selectedCompetition.code
        && !isSameTeam(picks, savedTeam);
    const {askFirst, unsavedModal} = useUnsavedChanges(isUnsaved);
    const [teamIsOpen, setTeamIsOpen] = useState(true);
    // As tall as its riders need, until it's dragged to another height.
    const [teamHeight, setTeamHeight] = useState(0);
    const [draggedHeight, setDraggedHeight] = useState<number>();

    const changeTeam = (competition: Competition, riders: Rider[], newCaptain?: Rider) => {
        // A captain who leaves the team isn't its captain any more.
        setPicks({competition, riders, captain: riders.find(rider => rider === newCaptain)});
        forgetSaved();
    };

    const loadTeam = (loaded: Team) => {
        setPicks(loaded);
        setSavedTeam(loaded);
        forgetSaved();
    };

    const rememberSaved = (saved: Team, isOnScreen: boolean) => {
        // It can arrive when another competition is on screen, with its own team loaded.
        setSavedTeam(previous => previous?.competition.code === saved.competition.code ? saved : previous);
        isOnScreen && setSavedCompetition(saved.competition);
    };

    const changeCompetition = (competition: Competition) => {
        if (competition.code === selectedCompetition?.code) {
            setSelectedCompetition(competition);
        } else {
            // Only the riders of one competition are kept.
            askFirst(() => setSelectedCompetition(competition));
        }
    };

    return (
        <SpaceBetween size={"l"}>
            <NavigationBar />
            {unsavedModal}
            <AppLayout
                navigationHide
                toolsHide
                disableContentPaddings
                splitPanelOpen={teamIsOpen}
                onSplitPanelToggle={({detail}) => setTeamIsOpen(detail.open)}
                splitPanelPreferences={{position: "bottom"}}
                splitPanelSize={draggedHeight ?? teamHeight}
                onSplitPanelResize={({detail}) => setDraggedHeight(detail.size)}
                splitPanel={selectedCompetition && isOpen && (
                    <TeamPanel
                        competition={selectedCompetition}
                        riders={team}
                        captain={captain}
                        onHeightChange={setTeamHeight}
                        onRemove={removed => changeTeam(selectedCompetition, team.filter(rider => rider !== removed), captain)}
                        onCaptainChange={newCaptain => changeTeam(selectedCompetition, team, newCaptain)}
                    />
                )}
                content={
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
                                setSelectedCompetition={changeCompetition}
                                disabledStates={[CompetitionState.STARTED, CompetitionState.FINISHED]}
                            />
                            {selectedCompetition && isOpen ? (
                                <SpaceBetween direction="vertical" size="l">
                                    {selectedCompetition.closesAt !== undefined && (
                                        <TimeToClose closesAt={selectedCompetition.closesAt} />
                                    )}
                                    {submitMessage && (
                                        <SubmitFlashbar
                                            submitMessage={submitMessage}
                                            setSubmitMessage={setSubmitMessage}
                                        />
                                    )}
                                    {savedCompetition?.hasQuestions && savedCompetition.code === selectedCompetition.code && (
                                        <QuestionsReminder
                                            competition={savedCompetition}
                                            onClose={forgetSaved}
                                        />
                                    )}
                                    <LineupsTable
                                        competition={selectedCompetition}
                                        team={team}
                                        captain={captain}
                                        onTeamLoad={(riders, savedCaptain) => loadTeam({
                                            competition: selectedCompetition, riders, captain: savedCaptain
                                        })}
                                        onTeamChange={(riders, newCaptain) => changeTeam(selectedCompetition, riders, newCaptain)}
                                        setSubmitMessage={setSubmitMessage}
                                        onSaved={rememberSaved}
                                    />
                                </SpaceBetween>
                            ) : (
                                <NoOpenCompetitionsFlashbar closed={selectedCompetition} />
                            )}
                        </SpaceBetween>
                    </Container>
                }
            />
        </SpaceBetween>
    );
};

export default LineupPage;
