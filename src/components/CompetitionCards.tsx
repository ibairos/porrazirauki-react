import React, {ReactNode} from "react";
import Box from "@cloudscape-design/components/box";
import Cards from "@cloudscape-design/components/cards";
import Header from "@cloudscape-design/components/header";
import Icon from "@cloudscape-design/components/icon";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Competition from "model/Competition";


interface CompetitionCardsProps {
    title: string;
    competitions: Competition[];
    children: (competition: Competition) => ReactNode;
}

/** A card for each race, as many side by side as fit. */
const CompetitionCards: React.FC<CompetitionCardsProps> = ({title, competitions, children}) => (
    <SpaceBetween size="xs">
        {/* In its own slot, the header would be one more box. */}
        <Box padding={{horizontal: "l"}}>
            <Header variant="h2">{title}</Header>
        </Box>
        <Cards<Competition>
            items={competitions}
            trackBy={({code}) => code as string}
            ariaLabels={{cardsLabel: title, itemSelectionLabel: () => "", selectionGroupLabel: ""}}
            cardsPerRow={[
                {cards: 1},
                // Without leaving room for ones that aren't there.
                {minWidth: 700, cards: Math.min(competitions.length, 2)},
                {minWidth: 1100, cards: Math.min(competitions.length, 3)}
            ]}
            cardDefinition={{
                header: ({name, year, logoUrl}) => (
                    <SpaceBetween direction="horizontal" size="s" alignItems="center">
                        {logoUrl && <Icon size="medium" url={logoUrl}/>}
                        <span>{name} {year}</span>
                    </SpaceBetween>
                ),
                sections: [{id: "content", content: children}]
            }}
        />
    </SpaceBetween>
);

export default CompetitionCards;
