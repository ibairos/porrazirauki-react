import React, {ReactNode} from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Container from "@cloudscape-design/components/container";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NavigationBar from "components/NavigationBar";
import SubmitFlashbar from "components/SubmitFlashbar";


interface AdminLayoutProps {
    title: string;
    description?: ReactNode;
    /** How the last thing that was done went. */
    message?: FlashbarProps.MessageDefinition;
    setMessage?: (message: FlashbarProps.MessageDefinition | undefined) => void;
    children: ReactNode;
}

/** What every page of the admin has around it: its title, the way back and the messages. */
const AdminLayout: React.FC<AdminLayoutProps> = ({title, description, message, setMessage, children}) => {

    const {t} = useTranslation("admin");

    return (
        <SpaceBetween size="l">
            <NavigationBar/>
            <Container
                header={
                    <Box variant="span">
                        <Header variant="h1" description={description}>{title}</Header>
                        <Link variant="info" href="/admin">{t("back")}</Link>
                    </Box>
                }
            >
                <SpaceBetween size="m">
                    {message && setMessage && <SubmitFlashbar submitMessage={message} setSubmitMessage={setMessage}/>}
                    {children}
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    );
};

export default AdminLayout;
