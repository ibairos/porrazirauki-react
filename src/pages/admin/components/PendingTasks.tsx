import React from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Spinner from "@cloudscape-design/components/spinner";
import getCompetitions from "api/getCompetitions";
import CompetitionCards from "components/CompetitionCards";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {CompetitionState} from "model/CompetitionState";
import PendingInRace from "pages/admin/components/PendingInRace";


/** What each race that isn't over is waiting for: first the ones that are on, then the ones that close first. */
const PendingTasks: React.FC = () => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();

    const {data: competitions, isLoadingError} = useQuery<Competition[], Error>({
        queryKey: ["getCompetitions"],
        queryFn: () => getCompetitions(user?.token)
    });

    if (isLoadingError) {
        return <Alert type="error">{t("common:errors.tryReload")}</Alert>;
    }
    if (!competitions) {
        return <Spinner size="big"/>;
    }

    const isOn = ({state}: Competition) => state === CompetitionState.STARTED;
    const unfinished = competitions
        .filter(({state}) => state !== CompetitionState.FINISHED)
        .sort((a, b) => Number(isOn(b)) - Number(isOn(a)) || (a.closesAt ?? Infinity) - (b.closesAt ?? Infinity) || 0);

    return unfinished.length > 0 && (
        <CompetitionCards title={t("pending.title")} competitions={unfinished}>
            {competition => <PendingInRace competition={competition}/>}
        </CompetitionCards>
    );
};

export default PendingTasks;
