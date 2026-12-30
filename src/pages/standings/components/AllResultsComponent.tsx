import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import Competition from "model/Competition";
import Tabs from "@cloudscape-design/components/tabs";
import AllLineupsComponent from "pages/standings/components/AllLineupsComponent";
import AllAnswersComponent from "pages/standings/components/AllAnswersComponent";
import {CompetitionState} from "model/CompetitionState";
import {RaceKind} from "model/RaceKind";


interface AllResultsProps {
    competition: Competition;
}

const AllResults: React.FC<AllResultsProps> = (props) => {

    const {t} = useTranslation("standings");
    const [expanded, setExpanded] = useState(false);
    // The key forgets the stage chosen for another competition, which this one may not have.
    const lineups = <AllLineupsComponent key={props.competition.code} competition={props.competition} />;

    return props.competition.state !== CompetitionState.NOT_STARTED ? (
        <ExpandableSection
            variant="container"
            headerText={t("allResultsTitle")}
            expanded={expanded}
            onChange={({detail}) => setExpanded(detail.expanded)}
        >
            {/* A table per player: they are only worth loading for who opens them. */}
            {expanded && (props.competition.kind === RaceKind.ONE_DAY ? lineups : (
                <Tabs
                    tabs={[
                        {
                            label: t("tabs.lineups"),
                            id: "allLineupsTab",
                            content: lineups
                        },
                        {
                            label: t("tabs.questions"),
                            id: "allQuestionsTab",
                            content:
                                <AllAnswersComponent competition={props.competition} />
                        }
                    ]}
                />
            ))}
        </ExpandableSection>
    ) : null;
};

export default AllResults;
