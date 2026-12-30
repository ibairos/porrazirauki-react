import React from "react";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import Competition from "model/Competition";
import {Feature} from "model/Feature";


interface UnusualFeaturesProps {
    /** All of the same kind. */
    competitions: Competition[];
    /** The ones of that kind. */
    usualFeatures: Feature[];
}

/** The competitions that don't have all of what is usual in their kind, or have something else. */
const UnusualFeatures: React.FC<UnusualFeaturesProps> = ({competitions, usualFeatures}) => {
    const {t} = useTranslation("about");
    const sentences = competitions.flatMap(({name, year, features = usualFeatures}) => {
        const describe = (key: string, described: Feature[]) => described.length ? [t(key, {
            race: `${name} ${year}`,
            features: described.map(feature => t(`features.${feature}`)).join(", ")
        })] : [];
        return [
            ...describe("raceWithout", usualFeatures.filter(feature => !features.includes(feature))),
            ...describe("raceWith", features.filter(feature => !usualFeatures.includes(feature)))
        ];
    });
    return sentences.length > 0 && (
        <Alert>{sentences.map(sentence => <div key={sentence}>{sentence}</div>)}</Alert>
    );
};

export default UnusualFeatures;
