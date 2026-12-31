import React from "react";
import {Trans, useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import {useQuery} from "@tanstack/react-query";
import getCompetitions from "api/getCompetitions";
import NavigationBar from "components/NavigationBar";
import {useAuth} from "hooks/useAuth";
import useNotifications from "hooks/useNotifications";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import OpenCompetitions from "pages/home/components/OpenCompetitions";
import RunningCompetitions from "pages/home/components/RunningCompetitions";


const HomePage: React.FC = () => {

    const {t} = useTranslation(["home", "common", "errors"]);
    const [{isSignedIn, user}] = useAuth();

    const {
        isLoading: competitionsIsLoading,
        // If they can't be asked for again, the ones on screen stay.
        isLoadingError: competitionsIsMissing,
        data: competitions = []
    } = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token),
        enabled: isSignedIn,
        refetchOnWindowFocus: true
    });
    const {isLoading: notificationsIsLoading, isError: notificationsFailed, data: notifications} = useNotifications({
        // Always: the team may have just been saved on another tab. Only here, as
        // on a page with something to save it could end the session before that.
        refetchOnWindowFocus: "always"
    });

    const inState = (wanted: CompetitionState) => competitions.filter(({state}) => state === wanted);
    const openCompetitions = inState(CompetitionState.NOT_STARTED);
    const runningCompetitions = inState(CompetitionState.STARTED);

    /** What there is to do now, before anything else. */
    const getCompetitionsNow = () => {
        // Both, so that no button changes while somebody is about to press it.
        if (competitionsIsLoading || notificationsIsLoading) {
            return <Box padding={{horizontal: "l"}}><StatusIndicator type="loading">{t("common:loading")}</StatusIndicator></Box>;
        }
        if (competitionsIsMissing) {
            return <Alert type="error" header={t("errors:competitionsLoad")}>{t("common:errors.tryReload")}</Alert>;
        }
        if (!openCompetitions.length && !runningCompetitions.length) {
            return <Container header={<Header variant="h2">{t("openCompetitionsTitle")}</Header>}>{t("noOpenCompetitions")}</Container>;
        }
        return (
            <SpaceBetween size="xl">
                {openCompetitions.length > 0 && (
                    <OpenCompetitions
                        competitions={openCompetitions}
                        // The ones of before could say that a team is saved when it no longer is.
                        notifications={notificationsFailed ? undefined : notifications}
                    />
                )}
                {runningCompetitions.length > 0 && <RunningCompetitions competitions={runningCompetitions}/>}
            </SpaceBetween>
        );
    };

    return (
        <SpaceBetween size="l">
            <NavigationBar/>
            {isSignedIn ? (
                <SpaceBetween size="m">
                    <Box padding={{horizontal: "l"}}>
                        <Header variant="h1">{t("welcomeTitle", {name: `${user?.name}!`})}</Header>
                    </Box>
                    {getCompetitionsNow()}
                </SpaceBetween>
            ) : (
                <Container header={<Header variant="h2">{t("welcomeTitleAnonymous")}</Header>}>
                    {t("welcomeBody")}
                </Container>
            )}
            <Container header={<Header variant="h2">{t("aboutTitle")}</Header>}>
                <Trans
                    t={t}
                    i18nKey="aboutIntro"
                    // Their place in the list is their number in the text, from 0.
                    components={[<></>, <Link variant={"primary"} href={"/about"}>about</Link>]}
                />
                {isSignedIn && (
                    <>
                        {" "}
                        <Trans
                            t={t}
                            // The one without questions doesn't use their link.
                            i18nKey={openCompetitions.some(({hasQuestions}) => hasQuestions)
                                ? "aboutSignedIn" : "aboutSignedInWithoutQuestions"}
                            components={[
                                <></>,
                                <Link variant={"primary"} href={"/standings"}>standings</Link>,
                                <></>,
                                <Link variant={"primary"} href={"/lineup"}>lineup</Link>,
                                <></>,
                                <Link variant={"primary"} href={"/questions"}>questions</Link>,
                                <></>,
                                <Link variant={"primary"} href={"/stats"}>stats</Link>,
                                <></>,
                                <Link variant={"primary"} href={"/leagues"}>leagues</Link>
                            ]}
                        />
                    </>
                )}
            </Container>
        </SpaceBetween>
    );
};

export default HomePage;
