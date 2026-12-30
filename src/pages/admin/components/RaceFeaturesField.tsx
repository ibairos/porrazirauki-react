import React from "react";
import Checkbox from "@cloudscape-design/components/checkbox";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import useRules from "hooks/useRules";
import {Feature} from "model/Feature";
import {RaceKind} from "model/RaceKind";


const TEXTS: Record<Feature, {label: string, description: string}> = {
    [Feature.QUESTIONS]: {
        label: "Questions",
        description: "Their page, their place in the menu and their reminders show up when you add the first one."
    },
    [Feature.CAPTAIN]: {
        label: "Captain",
        description: "Every lineup needs one, whose points are multiplied."
    },
    [Feature.COMBATIVE]: {
        label: "Most combative rider",
        description: "Points for the one of each stage."
    },
    [Feature.LAST_RIDER]: {
        label: "Last rider",
        description: "Points for the last one of the final general classification."
    },
    [Feature.FIRST_BASQUE]: {
        label: "First Basque",
        description: "Points for the best one of the final classification."
    },
    [Feature.JERSEYS]: {
        label: "Jerseys",
        description: "The players' ones, and the winner of each stage. They give no points."
    }
};

interface RaceFeaturesFieldProps {
    kind: RaceKind | undefined;
    /** Without them, the usual ones of its kind. */
    features: Feature[] | undefined;
    onChange: (features: Feature[]) => void;
}

/** What a race has, among what its kind can have. */
const RaceFeaturesField: React.FC<RaceFeaturesFieldProps> = ({kind, features, onChange}) => {

    const {data: allRules, error} = useRules();
    const rules = kind && allRules?.[kind];
    const chosen = features ?? rules?.usualFeatures ?? [];

    if (!kind) {
        return null;
    }

    return (
        <FormField
            label={<Header variant="h2">Features</Header>}
            description="Questions, captain and jerseys change at once, for everybody. The others are points of the riders: if a stage already has them, score it again."
            errorText={error && "They couldn't be loaded, so they will stay as they are."}
        >
            <SpaceBetween size="xs">
                {rules?.features.map(feature => (
                    <Checkbox
                        key={feature}
                        checked={chosen.includes(feature)}
                        description={TEXTS[feature].description}
                        onChange={({detail}) => onChange(rules.features.filter(other => (
                            other === feature ? detail.checked : chosen.includes(other)
                        )))}
                    >
                        {TEXTS[feature].label}
                    </Checkbox>
                ))}
            </SpaceBetween>
        </FormField>
    );
};

export default RaceFeaturesField;
