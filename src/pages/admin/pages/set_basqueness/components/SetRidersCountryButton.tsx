import React, {Dispatch, SetStateAction} from "react";
import Button from "@cloudscape-design/components/button";
import {useMutation} from "@tanstack/react-query";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import {useAuth} from "hooks/useAuth";
import EditedRider from "model/admin/EditedRider";
import setRidersCountry from "api/setRidersCountry";


interface SetRidersCountryButtonProps {
    /** Only the riders to save. */
    editedRiders: EditedRider[];
    onSaved: (riders: EditedRider[]) => void;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const SetRidersCountryButton: React.FC<SetRidersCountryButtonProps> = (props) => {

    const [{user}] = useAuth();

    const {
        mutate: callSetRiderCountry,
        isPending: setRidersCountryIsLoading
    } = useMutation({
        mutationFn: (riders: EditedRider[]) => setRidersCountry(riders, user?.token),
        onSuccess: (_, riders) => {
            props.onSaved(riders);
            props.setSubmitMessage({
                header: "Rider countries selected correctly",
                type: "success",
                content: "",
            })
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error when setting riders' country",
                type: "error",
                content: "Your changes are still here. Try again.",
            })
        }
    });

    return (
        <Button
            disabled={props.editedRiders.length === 0}
            iconAlign="left"
            loading={setRidersCountryIsLoading}
            variant="normal"
            onClick={() => callSetRiderCountry(props.editedRiders)}
        >
            Submit
        </Button>
    );
};

export default SetRidersCountryButton;
