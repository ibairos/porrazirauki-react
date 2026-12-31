import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import editCompetition from "api/editCompetition";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import {whyNotSaved} from "pages/admin/util/whyNotSaved";


interface EditCompetitionButtonProps {
    competition: Competition;
    isChanged: boolean;
    onSaved: (saved: Competition) => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const EditCompetitionButton: React.FC<EditCompetitionButtonProps> = ({competition, isChanged, onSaved, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const queryClient = useQueryClient();
    const reason = isChanged ? whyNotSaved(competition, t) : t("common:unsaved.nothing");

    const {mutate: save, isPending} = useMutation({
        mutationFn: (edited: Competition) => editCompetition(edited, user?.token),
        onSuccess: (_response, edited) => {
            setSubmitMessage({
                type: "success",
                header: t("pages.editCompetition.success"),
                content: `${edited.name ?? ""} ${edited.year}`.trim()
            });
            onSaved(edited);
            // Otherwise, coming back to this competition would bring back what
            // it had before, and saving anything else would undo this.
            queryClient.invalidateQueries({queryKey: ["getCompetitions"]});
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.editCompetition.error"),
            content: t("common:errors.tryAgain")
        })
    });

    return (
        <Button
            variant="primary"
            disabled={!!reason}
            disabledReason={reason}
            loading={isPending}
            onClick={() => save(competition)}
        >
            {t("common:buttons.save")}
        </Button>
    );
};

export default EditCompetitionButton;
