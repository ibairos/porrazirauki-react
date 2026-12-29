import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import {useAuth} from "hooks/useAuth";
import Box from "@cloudscape-design/components/box";
import LeagueSelector from "components/LeagueSelector";
import LeaguesTable from "pages/leagues/components/LeaguesTable";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import SubmitFlashbar from "components/SubmitFlashbar";
import NewLeaguesModal from "pages/leagues/components/NewLeagueModal";
import League from "model/League";


const LeaguesPage: React.FC = () => {

    const {t} = useTranslation("leagues");
    const [{league}] = useAuth();
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const [showNewLeagueModal, setShowNewLeagueModal] = useState(false);
    const [leagues, setLeagues] = useState<League[]>();

    return (
        <SpaceBetween size="l">
            <NavigationBar/>
            <Container
                variant="default"
                header={
                    <Header variant="h2">{t("title")}</Header>
                }
                footer={
                    <Box fontSize="heading-s">
                        {t("selectedFooter")}
                        <Box variant="span" fontSize="heading-s" fontWeight="heavy">{league?.name}</Box>
                    </Box>
                }
            >
                {league
                    ? (
                        <LeagueSelector/>
                    )
                    : (
                        <Header variant="h3">{t("chooseLeague")}</Header>
                    )
                }
            </Container>
            {submitMessage && (
                <SubmitFlashbar
                    submitMessage={submitMessage}
                    setSubmitMessage={setSubmitMessage}
                />
            )}
            <LeaguesTable
                setSubmitMessage={setSubmitMessage}
                showNewLeagueModal={showNewLeagueModal}
                setShowNewLeagueModal={setShowNewLeagueModal}
                leagues={leagues}
                setLeagues={setLeagues}
            />
            <NewLeaguesModal
                showModal={showNewLeagueModal}
                setShowModal={setShowNewLeagueModal}
                leagues={leagues}
                setLeagues={setLeagues}
            />
        </SpaceBetween>
    );
};

export default LeaguesPage;
