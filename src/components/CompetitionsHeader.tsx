import React, { ReactNode } from "react";
import {useTranslation} from "react-i18next";
import Competition from "model/Competition";
import Icon from "@cloudscape-design/components/icon";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Header from "@cloudscape-design/components/header";


interface CompetitionsHeaderProps {
    competition: Competition | undefined;
}

const CompetitionsHeader: React.FC<CompetitionsHeaderProps> = (props) => {

    const {t} = useTranslation("standings");
    const selectedCompetition = props.competition;
    // The key takes the previous logo away at once, instead of when the new one has loaded.
    const competitionIcon: ReactNode = selectedCompetition?.logoUrl && (
        <Icon key={selectedCompetition.logoUrl} size={"big"} url={selectedCompetition.logoUrl} />
    );

    return (
        <SpaceBetween direction="horizontal" size="s" >
            {competitionIcon}
            <Header variant={"h2"}>
                {selectedCompetition
                    ? `${selectedCompetition.name} ${selectedCompetition.year}`
                    : t("selectCompetition")
                }
            </Header>
        </SpaceBetween>
    );
};

export default CompetitionsHeader;
