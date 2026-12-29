import React, {Dispatch, SetStateAction, useState} from "react";
import {useTranslation} from "react-i18next";
import {Modal} from "@cloudscape-design/components";
import Header from "@cloudscape-design/components/header";
import Box from "@cloudscape-design/components/box";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import SubmitFlashbar from "components/SubmitFlashbar";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Form from "@cloudscape-design/components/form";
import Button from "@cloudscape-design/components/button";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import League from "model/League";
import JoinLeagueButton from "./JoinLeagueButton";


interface JoinLeagueModalProps {
    showModal: boolean;
    setShowModal: Dispatch<SetStateAction<boolean>>;
    league: League | undefined;
    setLeague: Dispatch<SetStateAction<League | undefined>>;
}

const JoinLeagueModal: React.FC<JoinLeagueModalProps> = (props) => {

    const {t} = useTranslation(["leagues", "common"]);
    const league = props.league;

    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const [joinButtonEnabled, setJoinButtonEnabled] = useState(true);

    const dismissModal = () => {
        props.setShowModal(false);
        setSubmitMessage(undefined);
    };

    const changePassword = (newPassword: string): void => {
        league && props.setLeague({
            ...league,
            password: newPassword
        });
        setJoinButtonEnabled(true);
    };

    return !!league ? (
        <Modal
            visible={props.showModal}
            onDismiss={dismissModal}
            header={<Header variant={"h2"}>{t("leagues:joinModal.title", {name: league.name})}</Header>}
        >
            <SpaceBetween size={"s"}>
                <SpaceBetween size={"m"}>
                    {submitMessage && (
                        <SubmitFlashbar
                            submitMessage={submitMessage}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                    <form onSubmit={e => e.preventDefault()}>
                        <Form
                            actions={
                                <Box textAlign={"right"}>
                                    <SpaceBetween direction="horizontal" size="xs">
                                        <Button formAction="none" variant="normal" onClick={dismissModal}>
                                            {t("common:buttons.close")}
                                        </Button>
                                        <JoinLeagueButton
                                            league={league}
                                            setSubmitMessage={setSubmitMessage}
                                            buttonEnabled={joinButtonEnabled}
                                            setButtonEnabled={setJoinButtonEnabled}
                                        />
                                    </SpaceBetween>
                                </Box>
                            }
                        >
                            <FormField key={"password"} label={<Header variant="h2">{t("leagues:joinModal.passwordLabel")}</Header>}>
                                <Input
                                    inputMode={"text"}
                                    type={"password"}
                                    onChange={({detail}) => changePassword(detail.value)}
                                    value={league?.password || ""}
                                    disableBrowserAutocorrect
                                />
                            </FormField>
                        </Form>
                    </form>
                </SpaceBetween>
            </SpaceBetween>
        </Modal>
    ) : null;
};

export default JoinLeagueModal;
