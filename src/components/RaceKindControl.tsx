import React from "react";
import {useTranslation} from "react-i18next";
import SegmentedControl from "@cloudscape-design/components/segmented-control";
import {RaceKind} from "model/RaceKind";


export const RACE_KINDS = Object.values(RaceKind);

interface RaceKindControlProps<Kind extends RaceKind | "ALL"> {
    kinds: Kind[];
    selected: Kind;
    onChange: (kind: Kind) => void;
}

/** Chooses a kind of race, or all of them. On a phone Cloudscape makes it a list. */
const RaceKindControl = <Kind extends RaceKind | "ALL">({kinds, selected, onChange}: RaceKindControlProps<Kind>): React.ReactNode => {
    const {t} = useTranslation("common");
    return (
        <SegmentedControl
            label={t("kinds.label")}
            options={kinds.map((kind: RaceKind | "ALL") => ({id: kind, text: t(`kinds.${kind}`)}))}
            selectedId={selected}
            onChange={({detail}) => onChange(detail.selectedId as Kind)}
        />
    );
};

export default RaceKindControl;
