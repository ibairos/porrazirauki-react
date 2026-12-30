import {useQuery} from "@tanstack/react-query";
import getRules from "api/getRules";
import {RaceKind} from "model/RaceKind";
import Rules from "model/Rules";


/** The rules of each kind of race. */
const useRules = () => useQuery<Record<RaceKind, Rules>, Error>({
    queryKey: ["getRules"],
    queryFn: getRules
});

export default useRules;
