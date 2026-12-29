import React, { SetStateAction, Dispatch } from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import { useAuth } from "hooks/useAuth";
import NewLeague from "model/NewLeague";
import League from "model/League";
import createNewLeague from "api/createNewLeague";
import LeagueAlreadyExistsError from "api/errors/LeagueAlreadyExistsError";


interface CreateNewLeagueButtonProps {
    newLeague: NewLeague;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    buttonEnabled: boolean;
    setButtonEnabled: Dispatch<SetStateAction<boolean>>;
    setShowModal: Dispatch<SetStateAction<boolean>>;
}

const CreateNewLeagueButton: React.FC<CreateNewLeagueButtonProps> = (props) => {

    const {t} = useTranslation(["leagues", "common"]);
    const newLeague = props.newLeague;
    const queryClient = useQueryClient();

    const [{ user, isSignedIn, isAdmin }, dispatch] = useAuth();

    const {
        isPending: createLeagueIsLoading,
        mutate: callCreateLeague
    } = useMutation<League, Error, NewLeague>({
        mutationFn: (newLeague: NewLeague) => createNewLeague(newLeague, user?.token),
        onSuccess: (league: League) => {
            props.setSubmitMessage({
                header: t("leagues:createdSuccessHeader", {name: newLeague.name}),
                type: "success",
                content: "",
            });
            queryClient.setQueryData<League[]>(["getLeagues"], (current = []) => [...current, league]);
            dispatch({
                isSignedIn: isSignedIn,
                isAdmin: isAdmin,
                league: league,
                user: {
                    ...user,
                    leagues: [
                        ...(user?.leagues || []),
                        league
                    ]
                }
            });
        },
        onError: (error: Error) => {
            if (error instanceof LeagueAlreadyExistsError) {
                props.setSubmitMessage({
                    header: t("leagues:createErrorHeader", {name: newLeague.name}),
                    type: "error",
                    content: t("leagues:leagueAlreadyExists"),
                });
            } else {
                props.setSubmitMessage({
                    header: t("leagues:createErrorHeader", {name: newLeague.name}),
                    type: "error",
                    content: t("common:errors.tryAgain"),
                });
            }
        },
        onSettled: () => {
            props.setButtonEnabled(false);
        }
    });

    const createLeague = () => {
        const password = btoa(props.newLeague.password || "");
        callCreateLeague({
            ...props.newLeague,
            password: password
        });
    };

    return (
        <Button
            loading={createLeagueIsLoading}
            variant="primary"
            onClick={createLeague}
            disabled={!props.buttonEnabled}
        >
            {t("leagues:newLeagueModal.createButton")}
        </Button>
    );
};

export default CreateNewLeagueButton;
