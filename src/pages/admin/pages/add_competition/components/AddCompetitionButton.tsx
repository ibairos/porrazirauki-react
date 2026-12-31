import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import {AxiosError} from "axios";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import addCompetition from "api/addCompetition";
import {useAuth} from "hooks/useAuth";
import NewCompetition from "model/admin/NewCompetition";
import {whyNotSaved} from "pages/admin/util/whyNotSaved";


interface AddCompetitionButtonProps {
    competition: NewCompetition;
    onAdded: () => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddCompetitionButton: React.FC<AddCompetitionButtonProps> = ({competition, onAdded, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const reason = whyNotSaved(competition, t);

    const {mutate: add, isPending} = useMutation<void, AxiosError, NewCompetition>({
        mutationFn: added => addCompetition(added, user?.token),
        onSuccess: (_response, {name, year}) => {
            setSubmitMessage({
                type: "success",
                header: t("pages.addCompetition.success"),
                content: `${name ?? ""} ${year}`.trim()
            });
            onAdded();
        },
        onError: error => setSubmitMessage({
            type: "error",
            header: t("pages.addCompetition.error"),
            content: error.response?.status === 409 ? t("pages.addCompetition.exists") : t("common:errors.tryAgain")
        })
    });

    return (
        <Button
            variant="primary"
            disabled={!!reason}
            disabledReason={reason}
            loading={isPending}
            onClick={() => add(competition)}
        >
            {t("pages.addCompetition.title")}
        </Button>
    );
};

export default AddCompetitionButton;
