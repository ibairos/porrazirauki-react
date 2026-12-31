import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import setRidersCountry from "api/setRidersCountry";
import {useAuth} from "hooks/useAuth";
import EditedRider from "model/admin/EditedRider";


interface SetRidersCountryButtonProps {
    /** Only the riders to save. */
    editedRiders: EditedRider[];
    onSaved: (riders: EditedRider[]) => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const SetRidersCountryButton: React.FC<SetRidersCountryButtonProps> = ({editedRiders, onSaved, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();

    const {mutate: save, isPending} = useMutation({
        mutationFn: (riders: EditedRider[]) => setRidersCountry(riders, user?.token),
        onSuccess: (_response, riders) => {
            onSaved(riders);
            setSubmitMessage({type: "success", header: t("pages.setBasqueness.success")});
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.setBasqueness.error"),
            content: t("pages.setBasqueness.kept")
        })
    });

    return (
        <Button
            variant="primary"
            disabled={!editedRiders.length}
            disabledReason={t("common:unsaved.nothing")}
            loading={isPending}
            onClick={() => save(editedRiders)}
        >
            {t("common:buttons.save")}
        </Button>
    );
};

export default SetRidersCountryButton;
