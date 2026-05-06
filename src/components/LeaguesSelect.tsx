import React, { Dispatch, SetStateAction, useState } from "react";
import Select from "@awsui/components-react/select";
import League from "model/League";
import { useQuery } from "react-query";
import getLeagues from "api/getLeagues";
import Flashbar from "@awsui/components-react/flashbar";
import Spinner from "@awsui/components-react/spinner";
import { OptionDefinition } from "@awsui/components-react/internal/components/option/interfaces";
import {useAuth} from "hooks/useAuth";


interface LeaguesSelectProps {
    selectedLeague: League | undefined;
    setSelectedLeague: Dispatch<SetStateAction<League | undefined>>;
}

const LeaguesSelect: React.FC<LeaguesSelectProps> = (props) => {

    const [{user}] = useAuth();
    const [selectedOption, setSelectedOption] = useState({});

    const {
        isLoading: leaguesIsLoading,
        data: leagues,
        error: getLeaguesError
    } = useQuery<League[], Error>("getLeagues", () => getLeagues(user?.token));

    const changeLeague = (selected: OptionDefinition, leagues: League[]) => {
        setSelectedOption(selected);
        const selectedLeague: League = leagues?.filter(league => (
            league.leagueId === parseInt(selected.value || "", 10)
        ))[0];
        props.setSelectedLeague(selectedLeague);
    }

    if (getLeaguesError) {
        return (
            <Flashbar
                items={[{
                    header: "Error al cargar las ligas",
                    type: "error",
                    content: "Prueba a recargar la página.",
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
            selectedAriaLabel="Selected"
        />
    );
}

export default LeaguesSelect;
