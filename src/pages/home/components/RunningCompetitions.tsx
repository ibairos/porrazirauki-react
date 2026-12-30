import React from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import SpaceBetween from "@cloudscape-design/components/space-between";
import {getCompetitionUrl} from "common/competitionUrl";
import PointsUpTo from "components/PointsUpTo";
import Competition from "model/Competition";
import CompetitionCards from "pages/home/components/CompetitionCards";


/** The races that are on: up to where they are scored, and the way to their standings. */
const RunningCompetitions: React.FC<{competitions: Competition[]}> = ({competitions}) => {

    const {t} = useTranslation("home");

    return (
        <CompetitionCards title={t("runningCompetitionsTitle")} competitions={competitions}>
            {competition => (
                <SpaceBetween size="s">
                    <PointsUpTo competition={competition}/>
                    <Button
                        href={getCompetitionUrl("/standings", competition.code)}
                        ariaLabel={`${t("seeStandings")}: ${competition.name} ${competition.year}`}
                    >
                        {t("seeStandings")}
                    </Button>
                </SpaceBetween>
            )}
        </CompetitionCards>
    );
};

export default RunningCompetitions;
