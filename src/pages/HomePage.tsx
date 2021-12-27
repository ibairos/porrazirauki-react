import Container from "@awsui/components-react/container";
import Header from "@awsui/components-react/header";
import SpaceBetween from "@awsui/components-react/space-between";
import React from "react";
import NavigationBar from "src/components/NavigationBar";


interface HomePageProps {
    colorMode?: string;
}
  

const HomePage: React.FC<HomePageProps> = () => (
    <SpaceBetween size="l">
        <NavigationBar />
        <Container
            variant="default"
            header={
                <Header variant="h2">Bienvenido!</Header>
            }
        >
            Bienvenido a la porra de Zirauki!
        </Container>
    </SpaceBetween>
);

export default HomePage;
