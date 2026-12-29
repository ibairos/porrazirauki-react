import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import Competition from "model/Competition";
import Tabs from "@cloudscape-design/components/tabs";
import AllLineupsComponent from "pages/standings/components/AllLineupsComponent";
import AllAnswersComponent from "pages/standings/components/AllAnswersComponent";
import {CompetitionState} from "model/CompetitionState";


interface AllResultsProps {
    competition: Competition;
}

const AllResults: React.FC<AllResultsProps> = (props) => {

    const {t} = useTranslation("standings");
    const [expanded, setExpanded] = useState(false);

    return props.competition.state !== CompetitionState.NOT_STARTED ? (
        <ExpandableSection
            variant="container"
            headerText={t("allResultsTitle")}
            expanded={expanded}
            onChange={({detail}) => setExpanded(detail.expanded)}
        >
            {/* A table per player: they are only worth loading for who opens them. */}
            {expanded && (
                <Tabs
                    tabs={[
                        {
                            label: t("tabs.lineups"),
                            id: "allLineupsTab",
                            content:
                                <AllLineupsComponent competition={props.competition} />
                        },
                        {
                            label: t("tabs.questions"),
                            id: "allQuestionsTab",
                            content:
                                <AllAnswersComponent competition={props.competition} />
                        }
                    ]}
                />
            )}
        </ExpandableSection>
    ) : null;
};

export default AllResults;
