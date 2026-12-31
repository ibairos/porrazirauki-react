import React from "react";
import {useTranslation} from "react-i18next";
import Checkbox from "@cloudscape-design/components/checkbox";
import FormField from "@cloudscape-design/components/form-field";
import SpaceBetween from "@cloudscape-design/components/space-between";
import useRules from "hooks/useRules";
import {Feature} from "model/Feature";
import {RaceKind} from "model/RaceKind";


interface RaceFeaturesFieldProps {
    kind: RaceKind | undefined;
    /** Without them, the usual ones of its kind. */
    features: Feature[] | undefined;
    onChange: (features: Feature[]) => void;
}

/** What a race has, among what its kind can have. */
const RaceFeaturesField: React.FC<RaceFeaturesFieldProps> = ({kind, features, onChange}) => {

    const {t} = useTranslation("admin");
    const {data: allRules, error} = useRules();
    const rules = kind && allRules?.[kind];
    const chosen = features ?? rules?.usualFeatures ?? [];

    if (!kind) {
        return null;
    }

    return (
        <FormField
            label={t("race.features")}
            description={t("race.featuresHint")}
            errorText={error && t("race.featuresError")}
        >
            <SpaceBetween size="xs">
                {rules?.features.map(feature => (
                    <Checkbox
                        key={feature}
                        checked={chosen.includes(feature)}
                        description={t(`race.featureHint.${feature}`)}
                        onChange={({detail}) => onChange(rules.features.filter(other => (
                            other === feature ? detail.checked : chosen.includes(other)
                        )))}
                    >
                        {t(`race.feature.${feature}`)}
                    </Checkbox>
                ))}
            </SpaceBetween>
        </FormField>
    );
};

export default RaceFeaturesField;
