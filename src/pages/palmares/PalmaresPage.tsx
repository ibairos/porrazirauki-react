import React from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "react-query";
import SpaceBetween from "@awsui/components-react/space-between";
import NavigationBar from "components/NavigationBar";
import PalmaresTable from "./components/PalmaresTable";
import WinnersTable from "./components/WinnersTable";
import Header from "@awsui/components-react/header";
import Container from "@awsui/components-react/container";
import getPalmares from "api/getPalmares";
import {useAuth} from "hooks/useAuth";
import PalmaresItem from "model/PalmaresItem";


const PalmaresPage: React.FC = () => {
    const {t} = useTranslation("palmares");
    const [{league, user}] = useAuth();

    // <LeagueRoute> wraps /palmares in App.tsx, so league is always defined here.
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const leagueForApi = league!;

    const {isLoading, data: palmares, error} = useQuery<PalmaresItem[], Error>(
        `getPalmares-${leagueForApi.leagueId}`,
        () => getPalmares(leagueForApi, user?.token)
    );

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
                    <PalmaresTable palmares={palmares} isLoading={isLoading} error={error}/>
                    <WinnersTable palmares={palmares}/>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default PalmaresPage;
