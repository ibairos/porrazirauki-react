import React, { useState } from "react";
import {useTranslation} from "react-i18next";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import StatsTable from "pages/stats/components/StatsTable";
import Competition from "model/Competition";
import CompetitionsSelect from "components/CompetitionsSelect";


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
