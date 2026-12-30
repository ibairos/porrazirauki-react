import {RaceKind} from "model/RaceKind";


export interface KnownRace {
    /** Of the competition, before the year: "itzulia" in "itzulia_2027". */
    code: string;
    name: string;
    shortName: string;
    kind: RaceKind;
    numberOfStages: number;
}

/**
 * The races whose results the API knows how to read, by their code: OFFICIAL
 * in its app/results/__init__.py. A race that isn't here can't be scored.
 */
export const KNOWN_RACES: KnownRace[] = [
    {code: "giro_d_italia", name: "Giro d'Italia", shortName: "Giro", kind: RaceKind.GRAND_TOUR, numberOfStages: 21},
    {code: "tour_de_france", name: "Tour de France", shortName: "Tour", kind: RaceKind.GRAND_TOUR, numberOfStages: 21},
    {code: "vuelta_a_espana", name: "La Vuelta a España", shortName: "Vuelta", kind: RaceKind.GRAND_TOUR, numberOfStages: 21},
    {code: "itzulia", name: "Itzulia", shortName: "Itzulia", kind: RaceKind.ONE_WEEK, numberOfStages: 6},
    {code: "milano_sanremo", name: "Milano-Sanremo", shortName: "San Remo", kind: RaceKind.ONE_DAY, numberOfStages: 1},
    {code: "ronde_van_vlaanderen", name: "Ronde van Vlaanderen", shortName: "Flanders", kind: RaceKind.ONE_DAY, numberOfStages: 1},
    {code: "paris_roubaix", name: "Paris-Roubaix", shortName: "Roubaix", kind: RaceKind.ONE_DAY, numberOfStages: 1},
    {code: "liege_bastogne_liege", name: "Liège-Bastogne-Liège", shortName: "Liège", kind: RaceKind.ONE_DAY, numberOfStages: 1},
    {code: "il_lombardia", name: "Il Lombardia", shortName: "Lombardia", kind: RaceKind.ONE_DAY, numberOfStages: 1}
];
