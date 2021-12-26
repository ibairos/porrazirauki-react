import React from "react";
import { Flex, Text } from "@aws-amplify/ui-react";
import { Link } from "react-router-dom";

const NoSuchPageComponent: React.FC = () => (
    <Flex direction="column">
        <Text>Page not found.</Text>
        <Link to="/">Return home</Link>
    </Flex>
);

export default NoSuchPageComponent;
