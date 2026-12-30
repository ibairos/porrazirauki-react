import React, {ReactNode} from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";


interface ConfirmModalProps {
    title: string;
    /** What will be done, on the button that does it. */
    action: string;
    isLoading: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    /** What it will be done to. */
    children: ReactNode;
}

/** Asks before something that can't be undone. Shown while it's on the page. */
const ConfirmModal: React.FC<ConfirmModalProps> = ({title, action, isLoading, onConfirm, onCancel, children}) => {

    const {t} = useTranslation("common");
    // Once it has been sent, it's too late.
    const cancel = () => isLoading || onCancel();

    return (
        <Modal
            visible
            onDismiss={cancel}
            closeAriaLabel={t("buttons.close")}
            header={title}
            footer={
                <Box float="right">
                    <SpaceBetween direction="horizontal" size="xs">
                        <Button variant="link" onClick={cancel}>{t("buttons.cancel")}</Button>
                        <Button variant="primary" loading={isLoading} onClick={onConfirm}>{action}</Button>
                    </SpaceBetween>
                </Box>
            }
        >
            {children}
        </Modal>
    );
};

export default ConfirmModal;
