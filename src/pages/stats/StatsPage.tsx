import React, { useState } from "react";
import {useTranslation} from "react-i18next";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import StatsTable from "pages/stats/components/StatsTable";
import Competition from "model/Competition";
import { CompetitionState } from "model/CompetitionState";
import CompetitionsSelect from "components/CompetitionsSelect";
import PointsUpTo from "components/PointsUpTo";


const StatsPage: React.FC = () => {

    const {t} = useTranslation("stats");
    const [selectedCompetition, setSelectedCompetition] = useState<Competition>();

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
                        disabledStates={[]}
                    />
                    {selectedCompetition?.state === CompetitionState.STARTED && (
                        <PointsUpTo competition={selectedCompetition} />
                    )}
                    {selectedCompetition && (
                        <StatsTable
                            competition={selectedCompetition}
                        />
                    )}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default StatsPage;
