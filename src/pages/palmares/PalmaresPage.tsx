import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import RaceKindControl, {RACE_KINDS} from "components/RaceKindControl";
import PalmaresTable from "./components/PalmaresTable";
import WinnersTable from "./components/WinnersTable";
import Header from "@cloudscape-design/components/header";
import Container from "@cloudscape-design/components/container";
import getPalmares from "api/getPalmares";
import {useAuth} from "hooks/useAuth";
import PalmaresItem from "model/PalmaresItem";
import {RaceKind} from "model/RaceKind";


const PalmaresPage: React.FC = () => {
    const {t} = useTranslation("palmares");
    const [{league, user}] = useAuth();
    const [kind, setKind] = useState<RaceKind | "ALL">(RaceKind.GRAND_TOUR);

    // <LeagueRoute> wraps /palmares in App.tsx, so league is always defined here.
    const leagueForApi = league!;

    const {isLoading, data: palmares, error} = useQuery<PalmaresItem[], Error>({
        queryKey: ["getPalmares", leagueForApi.leagueId, kind],
        queryFn: () => getPalmares(leagueForApi, kind === "ALL" ? undefined : kind, user?.token)
    });

    return (
        <SpaceBetween size={"l"}>
            <NavigationBar/>
            <Container
                variant={"default"}
                header={
                    <Header variant={"h2"}>
                        {t("title")}
                    </Header>
                }
            >
                <SpaceBetween size={"l"}>
                    <RaceKindControl kinds={[...RACE_KINDS, "ALL"]} selected={kind} onChange={setKind}/>
                    <PalmaresTable palmares={palmares} isLoading={isLoading} error={error}/>
                    <WinnersTable palmares={palmares}/>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default PalmaresPage;
