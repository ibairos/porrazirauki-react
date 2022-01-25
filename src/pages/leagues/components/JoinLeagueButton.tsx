import React, { SetStateAction, Dispatch, useState } from "react";
import Button from "@awsui/components-react/button";
import { useMutation } from "react-query";
import addMembership from "api/addMembership";
import { FlashbarProps } from "@awsui/components-react/flashbar/interfaces";
import { useAuth } from "hooks/useAuth";
import League from "model/League";
import { Box } from "@awsui/components-react";


interface JoinLeagueButtonProps {
    league: League;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const JoinLeagueButton: React.FC<JoinLeagueButtonProps> = (props) => {

    const league = props.league;

    const [{ user, isSignedIn, isAdmin }, dispatch] = useAuth();

    const [buttonEnabled, setButtonEnabled] = useState(true);

    const {
        isLoading: addMembershipIsLoading,
        mutate: callAddMembership
    } = useMutation(() => addMembership(league, user?.token), {
        onSuccess: () => {
            props.setSubmitMessage({
                header: `¡Ahora perteneces a ${league.name}!`,
                type: "success",
                content: "",
            });
            user?.leagues && dispatch({
                isSignedIn: isSignedIn,
                isAdmin: isAdmin,
                user: {
                    ...user,
                    leagues: [
                        ...user?.leagues,
                        {
                            ...league,
                            members: league.members + 1
                        }
                    ]
                }
            });
        },
        onError: () => {
            props.setSubmitMessage({
                header: `Error al unirte a ${league.name}`,
                type: "error",
                content: "Prueba a intentarlo de nuevo.",
            })
        },
        onSettled: () => {
            setButtonEnabled(false);
        }
    });

    const joinLeague = () => {
        callAddMembership();
    }

    const belongsToLeague = user?.leagues?.some(userLeague => userLeague.leagueId === league.leagueId) || false;

    return belongsToLeague
        ? (
            <Box variant="span">Ya perteneces a esta liga!</Box>
        ) : (
            <Button
                disabled={!buttonEnabled}
                iconAlign="left"
                loading={addMembershipIsLoading}
                variant="normal"
                onClick={joinLeague}
            >
                Unirse
            </Button>
        );
};

export default JoinLeagueButton;
