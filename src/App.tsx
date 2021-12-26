import React from 'react';
import './App.css';
import { Divider, Flex, Text } from '@aws-amplify/ui-react';

const App: React.FC = () => (
    <Flex direction="column">
        <Text>Before</Text>
        <Divider
            orientation="horizontal" />
        <Text>After</Text>
    </Flex>
);

export default App;
