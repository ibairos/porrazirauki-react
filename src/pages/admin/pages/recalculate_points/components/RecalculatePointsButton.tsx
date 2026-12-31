import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import recalculatePoints from "api/recalculatePoints";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";


interface RecalculatePointsButtonProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const RecalculatePointsButton: React.FC<RecalculatePointsButtonProps> = ({competition, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();

    const {mutate: recalculate, isPending} = useMutation({
        mutationFn: (chosen: Competition) => recalculatePoints(chosen, user?.token),
        onMutate: () => setSubmitMessage(undefined),
        onSuccess: (_response, {name, year}) => setSubmitMessage({
            type: "success",
            header: t("pages.recalculatePoints.success"),
            content: `${name} ${year}`
        }),
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.recalculatePoints.error"),
            content: t("common:errors.tryAgain")
        })
    });

    return (
        <Box float="right">
            <Button variant="primary" loading={isPending} onClick={() => recalculate(competition)}>
                {t("pages.recalculatePoints.title")}
            </Button>
        </Box>
    );
};

export default RecalculatePointsButton;
