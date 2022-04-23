import React, {Dispatch, SetStateAction} from "react";
import Button from "@awsui/components-react/button";
import {useMutation} from "react-query";
import {FlashbarProps} from "@awsui/components-react/flashbar/interfaces";
import {useAuth} from "hooks/useAuth";
import User from "model/User";
import resetToken from "api/resetToken";


interface ResetTokenButtonProps {
    user: User;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

const ResetTokenButton: React.FC<ResetTokenButtonProps> = (props) => {

    const [{user}] = useAuth();

    const {
        mutate: callResetToken,
        isLoading: setRidersCountryIsLoading
    } = useMutation((userToReset: User) => resetToken(userToReset, user?.token), {
        onSuccess: () => {
            props.setSubmitMessage({
                header: "User token reset correctly",
                type: "success",
                content: "",
            })
        },
        onError: () => {
            props.setSubmitMessage({
                header: "Error when resetting user token",
                type: "error",
                content: "Try to refresh the page.",
            })
        }
    });

    return (
        <Button
            iconAlign="left"
            loading={setRidersCountryIsLoading}
            variant="normal"
            onClick={() => callResetToken(props.user)}
        >
            Submit
        </Button>
    );
};

export default ResetTokenButton;
