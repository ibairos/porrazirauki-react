import React from "react";
import {useTranslation} from "react-i18next";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Button from "@cloudscape-design/components/button";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";

const NotFoundPage: React.FC = () => {
    const {t} = useTranslation("notFound");
    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                variant="default"
                header={
                    <Header variant="h2">{t("title")}</Header>
                }
            >
                <Button
                    variant={"primary"}
                    href={"/"}
                >
                    {t("backToHome")}
                </Button>
            </Container>
        </SpaceBetween>
    );
};

export default NotFoundPage;
