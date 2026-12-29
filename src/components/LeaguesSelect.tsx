import React, { Dispatch, SetStateAction, useState } from "react";
import {useTranslation} from "react-i18next";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import League from "model/League";
import { useQuery } from "@tanstack/react-query";
import getLeagues from "api/getLeagues";
import Flashbar from "@cloudscape-design/components/flashbar";
import Spinner from "@cloudscape-design/components/spinner";
import {useAuth} from "hooks/useAuth";


interface LeaguesSelectProps {
    selectedLeague: League | undefined;
    setSelectedLeague: Dispatch<SetStateAction<League | undefined>>;
}

const LeaguesSelect: React.FC<LeaguesSelectProps> = (props) => {

    const {t} = useTranslation(["common", "errors"]);
    const [{user}] = useAuth();
    const [selectedOption, setSelectedOption] = useState({});

    const {
        isLoading: leaguesIsLoading,
        data: leagues,
        error: getLeaguesError
    } = useQuery<League[], Error>({
        queryKey: ["getLeagues"],
        queryFn: () => getLeagues(user?.token)
    });

    const changeLeague = (selected: SelectProps.Option, leagues: League[]) => {
        setSelectedOption(selected);
        const selectedLeague: League = leagues?.filter(league => (
            league.leagueId === parseInt(selected.value || "", 10)
        ))[0];
        props.setSelectedLeague(selectedLeague);
    };

    if (getLeaguesError) {
        return (
            <Flashbar
                items={[{
                    header: t("errors:leaguesLoad"),
                    type: "error",
                    content: t("common:errors.tryReload"),
                    dismissible: false,
                }]}
            />
        );
    }

    if (leaguesIsLoading || selectedOption === undefined) {
        return (
            <Spinner size="big" />
        );
    }

    return (
        <Select
            selectedOption={selectedOption}
            onChange={({ detail }) => (
                changeLeague(detail.selectedOption, leagues || [])
            )}
            options={leagues?.map(league => ({
                label: league.name,
                value: `${league.leagueId}`
            }))}
            selectedAriaLabel={t("common:common.selected")}
        />
    );
};

export default LeaguesSelect;
