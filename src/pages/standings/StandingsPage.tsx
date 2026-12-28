import React, { useState } from "react";
import AppLayout from "@awsui/components-react/app-layout";
import SpaceBetween from "@awsui/components-react/space-between";
import NavigationBar from "components/NavigationBar";
import Container from "@awsui/components-react/container";
import StandingsTable from "pages/standings/components/StandingsTable";
import Competition from "model/Competition";
import { CompetitionState } from "model/CompetitionState";
import StandingsItem from "model/StandingsItem";
import CompetitionsSelect from "components/CompetitionsSelect";
import AllResultsComponent from "pages/standings/components/AllResultsComponent";
import PlayerPanel from "pages/standings/components/PlayerPanel";
import CompetitionsHeader from "components/CompetitionsHeader";


// At the side, wide enough for the names; at the bottom of a phone, half of it.
const PANEL_SIZE = 460;

const StandingsPage: React.FC = () => {

    const [selectedCompetition, setSelectedCompetition] = useState<Competition>();
    // Kept with its competition: in another one, the same player has another team.
    const [opened, setOpened] = useState<{competition: Competition, player: StandingsItem}>();
    const player = opened && opened.competition.code === selectedCompetition?.code ? opened.player : undefined;
    const [panelSize, setPanelSize] = useState(PANEL_SIZE);

    return (
        <SpaceBetween size={"l"}>
            <div id="navigation"><NavigationBar /></div>
            <AppLayout
                headerSelector="#navigation"
                navigationHide
                toolsHide
                disableContentPaddings
                splitPanelOpen={!!player}
                onSplitPanelToggle={() => setOpened(undefined)}
                // On a phone AWS UI moves it to the bottom by itself.
                splitPanelPreferences={{position: "side"}}
                splitPanelSize={panelSize}
                onSplitPanelResize={({detail}) => setPanelSize(detail.size)}
                splitPanel={selectedCompetition && player && (
                    <PlayerPanel competition={selectedCompetition} player={player} />
                )}
                content={
                    <Container
                        variant={"default"}
                        header={<CompetitionsHeader competition={selectedCompetition} />}
                    >
                        <SpaceBetween size={"l"}>
                            <CompetitionsSelect
                                selectedCompetition={selectedCompetition}
                                setSelectedCompetition={setSelectedCompetition}
                                disabledStates={[]}
                            />
                            {selectedCompetition && (
                                <StandingsTable
                                    competition={selectedCompetition}
                                    // Teams are secret until the race starts.
                                    onPlayerClick={selectedCompetition.state !== CompetitionState.NOT_STARTED
                                        ? clicked => setOpened({competition: selectedCompetition, player: clicked})
                                        : undefined}
                                />
                            )}
                            {selectedCompetition && (
                                <AllResultsComponent competition={selectedCompetition} />
                            )}
                        </SpaceBetween>
                    </Container>
                }
            />
        </SpaceBetween>
    )
};

export default StandingsPage;
