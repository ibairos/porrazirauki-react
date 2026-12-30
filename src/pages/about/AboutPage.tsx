import React, {ReactNode, useState} from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import Tabs, {TabsProps} from "@cloudscape-design/components/tabs";
import getCompetitions from "api/getCompetitions";
import RaceKindControl, {RACE_KINDS} from "components/RaceKindControl";
import {useAuth} from "hooks/useAuth";
import useRules from "hooks/useRules";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import {Feature, hasFeature} from "model/Feature";
import {RaceKind} from "model/RaceKind";
import Rules from "model/Rules";
import AwardsTable from "pages/about/components/AwardsTable";
import CaptainTable from "pages/about/components/CaptainTable";
import JerseysExplained from "pages/about/components/JerseysExplained";
import PointsTable from "pages/about/components/PointsTable";
import UnusualFeatures from "pages/about/components/UnusualFeatures";


const AboutPage: React.FC = () => {
    const {t} = useTranslation(["about", "common"]);
    const [kind, setKind] = useState(RaceKind.GRAND_TOUR);
    const [activeTab, setActiveTab] = useState<string>();
    const [{isSignedIn, user}] = useAuth();
    const {data: allRules, error} = useRules();
    const rules = allRules?.[kind];
    // The rules need no account, but the competitions do.
    const {data: competitions = []} = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token),
        enabled: isSignedIn
    });
    const currentOnes = competitions.filter(competition => (
        competition.kind === kind && competition.state !== CompetitionState.FINISHED
    ));
    const hasQuestions = rules?.usualFeatures.includes(Feature.QUESTIONS)
        || currentOnes.some(competition => hasFeature(competition, Feature.QUESTIONS));

    const tables = (...content: ReactNode[]) => (
        <SpaceBetween size="m" direction="horizontal">{React.Children.toArray(content)}</SpaceBetween>
    );
    const classification = (title: string, points: number[]) => points.length > 0 && (
        <PointsTable title={title} points={points} />
    );

    const getRaceTabs = (rules: Rules): TabsProps.Tab[] => [
        {
            label: t("tabs.pointsPerRace"),
            id: "pointsPerRaceTab",
            content: tables(
                classification(t("tables.race"), rules.stage),
                <AwardsTable
                    awards={[
                        {name: t("tables.firstBasque"), points: rules.firstBasque},
                        {name: t("tables.question"), points: hasQuestions ? rules.question : 0}
                    ]}
                />
            )
        }
    ];
    const getStageRaceTabs = (rules: Rules): TabsProps.Tab[] => [
        {
            label: t("tabs.pointsPerStage"),
            id: "pointsPerStageTab",
            content: tables(
                classification(t("tables.stagePosition"), rules.stage),
                classification(t("tables.stageGc"), rules.overall),
                classification(t("tables.stageTtt"), rules.teamTimeTrial),
                <AwardsTable awards={[{name: t("tables.combative"), points: rules.combative}]} />
            )
        },
        {
            label: t("tabs.pointsPerGc"),
            id: "pointsPerGCTab",
            content: tables(
                classification(t("tables.finalGc"), rules.finalOverall),
                <AwardsTable
                    awards={[
                        {name: t("tables.mountain"), points: rules.finalMountains},
                        {name: t("tables.regularity"), points: rules.finalPoints},
                        {name: t("tables.young"), points: rules.finalYouth},
                        {name: t("tables.firstBasque"), points: rules.firstBasque},
                        {name: t("tables.lastRider"), points: rules.lastRider},
                        {name: t("tables.teamClassification"), points: rules.finalTeam},
                        {name: t("tables.question"), points: rules.question}
                    ]}
                />
            )
        }
    ];

    const getTabs = (rules: Rules): TabsProps.Tab[] => {
        const captain = {label: t("captain.title"), id: "captainTab", content: <CaptainTable />};
        return kind === RaceKind.ONE_DAY
            ? [...getRaceTabs(rules), captain]
            : [...getStageRaceTabs(rules), captain, {label: t("tabs.jerseys"), id: "jerseysTab", content: <JerseysExplained />}];
    };
    const tabs = rules ? getTabs(rules) : [];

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
                    <RaceKindControl kinds={RACE_KINDS} selected={kind} onChange={setKind} />
                    {error && <Alert type="error">{t("common:errors.tryReload")}</Alert>}
                    {!rules && !error && <Spinner size="large" />}
                    {rules && (
                        <>
                            <Box variant="p">
                                {t("team", {size: rules.teamSize, budget: rules.budget})}
                                {!hasQuestions && ` ${t("noQuestions")}`}
                            </Box>
                            <UnusualFeatures competitions={currentOnes} usualFeatures={rules.usualFeatures} />
                            <Tabs
                                // The one that was open, if this kind of race has it too.
                                activeTabId={tabs.find(({id}) => id === activeTab)?.id ?? tabs[0].id}
                                onChange={({detail}) => setActiveTab(detail.activeTabId)}
                                tabs={tabs}
                            />
                        </>
                    )}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default AboutPage;
