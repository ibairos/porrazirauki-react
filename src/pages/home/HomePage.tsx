import React from "react";
import Container from "@awsui/components-react/container";
import Header from "@awsui/components-react/header";
import Link from "@awsui/components-react/link";
import SpaceBetween from "@awsui/components-react/space-between";
import NavigationBar from "components/NavigationBar";


const HomePage: React.FC = () => {

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            <Container
                variant="default"
                header={
                    <Header variant="h2">Bienvenido</Header>
                }
            >
                Bienvenido a la porra de Zirauki! Disfruta de la nueva experiencia!
            </Container>
            <Container
                variant="default"
                header={
                    <Header variant="h2">Sobre la porra</Header>
                }
            >
                Para saber más sobre la porra, ve a <Link variant={"primary"} href={"/about"}>Sobre la porra</Link>.
            </Container>
        </SpaceBetween>
    )
};

export default HomePage;
