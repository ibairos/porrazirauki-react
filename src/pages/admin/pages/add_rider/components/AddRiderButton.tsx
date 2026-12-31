import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import createRiders from "api/createRiders";
import {useAuth} from "hooks/useAuth";
import NewRider from "model/admin/NewRider";


interface AddRiderButtonProps {
    rider: NewRider;
    onAdded: () => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const AddRiderButton: React.FC<AddRiderButtonProps> = ({rider, onAdded, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();

    const {mutate: add, isPending} = useMutation({
        mutationFn: (added: NewRider) => createRiders([added], user?.token),
        onSuccess: ([riderId], {name}) => {
            // The API answers the same for a rider who was already there, whom
            // it leaves as they were. Their number tells whether they are new.
            setSubmitMessage({
                type: "success",
                header: t("pages.addRider.success"),
                content: t("pages.addRider.added", {name, id: riderId})
            });
            onAdded();
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.addRider.error"),
            content: t("common:errors.tryAgain")
        })
    });

    return (
        <Button
            variant="primary"
            disabled={!rider.name?.trim()}
            disabledReason={t("fields.writeName")}
            loading={isPending}
            onClick={() => add({...rider, name: rider.name?.trim()})}
        >
            {t("pages.addRider.title")}
        </Button>
    );
};

export default AddRiderButton;
