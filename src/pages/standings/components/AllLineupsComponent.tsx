import React, {ReactNode, useState} from "react";
import {useTranslation} from "react-i18next";
import SpaceBetween from "@cloudscape-design/components/space-between";
import AllLineupsTable from "pages/standings/components/AllLineupsTable";
import Competition from "model/Competition";
import {Flashbar, Spinner} from "@cloudscape-design/components";
import StageSelect from "components/StageSelect";
import useLineups from "hooks/useLineups";


interface AllLineupsComponentProps {
    competition: Competition;
}

const AllLineupsComponent: React.FC<AllLineupsComponentProps> = (props) => {

    const {t} = useTranslation(["common", "errors"]);
    const competition = props.competition;

    const [stage, setStage] = useState(-1);

    const {
        isLoading: lineupsIsLoading,
        data: lineups,
        error: getLineupsError
    } = useLineups(competition, stage);

    const renderLineupTables = (): ReactNode => {
        if (lineupsIsLoading) {
            return (
                <Spinner size="big" variant="normal"/>
            );
        }
        if (getLineupsError) {
            return (
                <Flashbar
                    items={[{
                        header: t("errors:lineupsLoad"),
                        type: "error",
                        content: t("common:errors.tryReload"),
                        dismissible: false,
                    }]}
                />
            );
        }
        return lineups?.map(lineup => {
            return (
                <AllLineupsTable
                    key={lineup.membershipId ?? lineup.username}
                    username={lineup.username || ""}
                    riders={lineup.riders}
                    points={lineup.points}
                />
            );
        });
    };

    return (
        <SpaceBetween size={"l"}>
            <StageSelect competition={competition} stage={stage} setStage={setStage} />
            <SpaceBetween size="m" direction="horizontal">
                {renderLineupTables()}
            </SpaceBetween>
        </SpaceBetween>
    );
};

export default AllLineupsComponent;
