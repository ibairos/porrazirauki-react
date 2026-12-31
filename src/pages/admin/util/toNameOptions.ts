import {SelectProps} from "@cloudscape-design/components/select";
import RiderSynonym from "model/RiderSynonym";


/**
 * Whom a name may be: the closest spelling of each rider or team, closest first.
 * By their id, because two of them can have the same spelling.
 */
export const toNameOptions = (suggestions: RiderSynonym[]): SelectProps.Option[] => (
    suggestions
        .filter(({preferredNameId}, index) => suggestions.findIndex(other => other.preferredNameId === preferredNameId) === index)
        .map(({preferredNameId, synonym}) => ({value: `${preferredNameId}`, label: synonym}))
);
