import React from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Flashbar from "@cloudscape-design/components/flashbar";
import Select from "@cloudscape-design/components/select";
import Spinner from "@cloudscape-design/components/spinner";
import getLeagues from "api/getLeagues";
import {useAuth} from "hooks/useAuth";
import League from "model/League";


interface LeaguesSelectProps {
    selectedLeague: League | undefined;
    setSelectedLeague: (league: League | undefined) => void;
}

const LeaguesSelect: React.FC<LeaguesSelectProps> = ({selectedLeague, setSelectedLeague}) => {

    const {t} = useTranslation(["common", "errors"]);
    const [{user}] = useAuth();

    const {data: leagues, error} = useQuery<League[], Error>({
        queryKey: ["getLeagues"],
        queryFn: () => getLeagues(user?.token)
    });

    if (error) {
        return (
            <Flashbar
                items={[{
                    header: t("errors:leaguesLoad"),
                    type: "error",
                    content: t("common:errors.tryReload"),
                    dismissible: false
                }]}
            />
        );
    }

    if (!leagues) {
        return <Spinner size="big"/>;
    }

    const options = leagues.map(({leagueId, name}) => ({value: `${leagueId}`, label: name}));

    return (
        <Select
            options={options}
            selectedOption={options.find(({value}) => value === `${selectedLeague?.leagueId}`) ?? null}
            onChange={({detail}) => (
                setSelectedLeague(leagues.find(({leagueId}) => `${leagueId}` === detail.selectedOption.value))
            )}
            selectedAriaLabel={t("common:common.selected")}
        />
    );
};

export default LeaguesSelect;
