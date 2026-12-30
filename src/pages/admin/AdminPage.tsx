import React from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import PendingTasks from "pages/admin/components/PendingTasks";


/** The pages of each section, by the name of their text and of their address. */
const SECTIONS = [
    {name: "riders", pages: [["addRiders", "add_riders"], ["addRider", "add_rider"], ["setBasqueness", "set_basqueness"]]},
    {name: "points", pages: [
        ["addPoints", "add_points"], ["setCombative", "set_combative"], ["recalculatePoints", "recalculate_points"], ["deletePoints", "delete_points"]
    ]},
    {name: "competitions", pages: [["addCompetition", "add_competition"], ["editCompetition", "edit_competition"]]},
    {name: "questions", pages: [["addQuestion", "add_question"], ["selectAnswers", "select_answers"]]},
    {name: "synonyms", pages: [
        ["addRiderSynonyms", "add_rider_synonyms"], ["addRiderSynonym", "add_rider_synonym"], ["addTeamSynonyms", "add_team_synonyms"]
    ]},
    {name: "penalties", pages: [["addPenalty", "add_penalty"], ["removePenalty", "remove_penalty"]]}
];

const AdminPage: React.FC = () => {

    const {t} = useTranslation("admin");

    return (
        <SpaceBetween size="l">
            <NavigationBar/>
            <Box padding={{horizontal: "l"}}>
                <Header variant="h1">{t("adminPage")}</Header>
            </Box>
            <PendingTasks/>
            <Container header={<Header variant="h2">{t("everything")}</Header>}>
                <ColumnLayout columns={3} borders="horizontal">
                    {SECTIONS.map(({name, pages}) => (
                        <SpaceBetween key={name} size="xs">
                            <Header variant="h3">{t(`sections.${name}`)}</Header>
                            {pages.map(([text, path]) => (
                                <Link key={path} variant="primary" href={`/admin/${path}`}>{t(`links.${text}`)}</Link>
                            ))}
                        </SpaceBetween>
                    ))}
                </ColumnLayout>
            </Container>
        </SpaceBetween>
    );
};

export default AdminPage;
