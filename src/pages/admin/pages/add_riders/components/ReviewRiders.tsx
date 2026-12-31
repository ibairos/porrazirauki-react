import React, {Dispatch, SetStateAction} from "react";
import {useTranslation} from "react-i18next";
import {useMutation} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import previewRiders from "api/previewRiders";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import Rider from "model/Rider";
import useExplainError from "pages/admin/hooks/useExplainError";
import RiderListChanges from "pages/admin/pages/add_riders/components/RiderListChanges";
import UnknownNames from "pages/admin/pages/add_riders/components/UnknownNames";


interface ReviewRidersProps {
    competition: Competition;
    riders: Rider[];
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
    onSaved: () => void;
}

/** Nothing is saved before seeing what it would change, with every name recognized. */
const ReviewRiders: React.FC<ReviewRidersProps> = ({competition, riders, setSubmitMessage, onSaved}) => {

    const {t} = useTranslation("admin");
    const [{user}] = useAuth();
    const explain = useExplainError();

    const {mutate: review, data: preview, isPending} = useMutation({
        mutationFn: () => previewRiders(competition, riders, user?.token),
        onSuccess: () => setSubmitMessage(undefined),
        onError: error => setSubmitMessage({
            type: "error",
            header: t("pages.addRiders.reviewError"),
            content: explain(error)
        })
    });

    if (!preview) {
        return (
            <Box float="right">
                <Button
                    variant="primary"
                    disabled={!riders.length}
                    disabledReason={t("pages.addRiders.pasteFirst")}
                    loading={isPending}
                    onClick={() => review()}
                >
                    {t("pages.addRiders.review")}
                </Button>
            </Box>
        );
    }

    return preview.unknownRiders.length || preview.unknownTeams.length ? (
        <UnknownNames
            competition={competition}
            preview={preview}
            setSubmitMessage={setSubmitMessage}
            onSaved={review}
        />
    ) : (
        <RiderListChanges
            competition={competition}
            riders={riders}
            preview={preview}
            setSubmitMessage={setSubmitMessage}
            onSaved={onSaved}
        />
    );
};

export default ReviewRiders;
