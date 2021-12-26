import React from "react";
import { Divider, Flex, Text } from "@aws-amplify/ui-react";

const HomePage: React.FC = () => (
    <Flex direction="column">
        <Text>Before</Text>
        <Divider
            orientation="horizontal" />
        <Text>After</Text>
    </Flex>
);

export default HomePage;
