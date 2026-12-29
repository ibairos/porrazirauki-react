import React, {useMemo, useState} from "react";
import {TFunction} from "i18next";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Box from "@cloudscape-design/components/box";
import FormField from "@cloudscape-design/components/form-field";
import LineChart, {LineChartProps} from "@cloudscape-design/components/line-chart";
import Multiselect from "@cloudscape-design/components/multiselect";
import SpaceBetween from "@cloudscape-design/components/space-between";
import getStageStandings from "api/getStageStandings";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";
import StageStandings, {PlayerProgress} from "model/StageStandings";


/** How many of the first ones are drawn at the beginning, besides the player. */
const FIRST_ONES = 5;
/** The number of the last point: final classifications and questions. */
const FINAL = 0;

interface StageStandingsChartProps {
    competition: Competition;
}

/** Two players with the same name need something else to be told apart. */
const getName = (player: PlayerProgress, players: PlayerProgress[], t: TFunction): string => {
    if (player.mine) {
        return `${player.user} (${t("you")})`;
    }
    const isUnique = players.every(other => other === player || other.mine || other.user !== player.user);
    return isUnique ? player.user : `${player.user} (${players.indexOf(player) + 1})`;
};

/**
 * The total after a stage and what it added, like "452 puntos (+57)", in one line: a long name
 * leaves it little room on a phone. Penalties can make the last one negative.
 */
const getPoints = ({points}: PlayerProgress, stage: number, unit: string): string => {
    const added = points[stage] - (points[stage - 1] ?? 0);
    return `${points[stage]}\u00a0${unit}\u00a0(${added < 0 ? "−" : "+"}${Math.abs(added)})`;
};

const StageStandingsChart: React.FC<StageStandingsChartProps> = ({competition}) => {

    const {t} = useTranslation("standings");
    const {t: tCommon} = useTranslation("common");
    const [{league, user}] = useAuth();
    const [chosen, setChosen] = useState<string[]>();

    // <LeagueRoute> wraps /standings in App.tsx, so league is always defined here.
    const leagueForApi = league!;

    const {isLoading, data, error} = useQuery<StageStandings, Error>({
        queryKey: ["getStageStandings", competition.code],
        queryFn: () => getStageStandings(competition, leagueForApi, user?.token)
    });

    // Every player is in the chart, shown or not, so that they keep their
    // colour when others come and go. Whoever is looking always has the first.
    const {stages, options, series} = useMemo(() => {
        const stages = (data?.stages ?? []).map(stage => stage === FINAL ? t("byStage.final") : `${stage}`);
        const players = data?.players ?? [];
        const options = players.map(player => ({value: `${player.membershipId}`, label: getName(player, players, t)}));
        const series = players
            .map((player, index) => ({
                id: options[index].value,
                isShownFirst: player.mine || index < FIRST_ONES,
                player,
                line: {
                    type: "line",
                    title: options[index].label,
                    // The chart grows upwards, and the first one goes at the top.
                    data: player.positions.map((position, stage) => ({x: stages[stage], y: -position}))
                } as LineChartProps<string>["series"][number]
            }))
            .sort((a, b) => Number(b.player.mine) - Number(a.player.mine));
        return {stages, options, series};
    }, [data, t]);

    const shown = series.filter(({id, isShownFirst}) => chosen ? chosen.includes(id) : isShownFirst);

    return (
        <SpaceBetween size="m">
            <Box variant="p" color="text-body-secondary">{t("byStage.description")}</Box>
            <LineChart
                // For the rule about its box in index.css.
                data-chart="stages"
                series={series.map(({line}) => line)}
                visibleSeries={shown.map(({line}) => line)}
                detailPopoverSeriesContent={({series: line, x, y}) => ({
                    key: `${-y}. ${line.title}`,
                    value: getPoints(series.find(item => item.line === line)!.player, stages.indexOf(x), tCommon("common.points"))
                })}
                hideFilter
                additionalFilters={
                    <FormField label={t("byStage.players")}>
                        <Multiselect
                            options={options}
                            selectedOptions={options.filter(({value}) => shown.some(({id}) => id === value))}
                            onChange={({detail}) => setChosen(detail.selectedOptions.map(({value}) => `${value}`))}
                            placeholder={t("byStage.choosePlayers")}
                            filteringType="auto"
                            filteringPlaceholder={tCommon("table.filterByNamePlaceholder")}
                            filteringAriaLabel={tCommon("table.filterByNamePlaceholder")}
                            empty={t("empty")}
                            noMatch={tCommon("table.noMatch")}
                            selectedAriaLabel={tCommon("common.selected")}
                            // The legend already names them.
                            hideTokens
                            keepOpen
                        />
                    </FormField>
                }
                xScaleType="categorical"
                xDomain={stages}
                yDomain={[-series.length - 0.5, -0.5]}
                yTickFormatter={position => Number.isInteger(position) ? `${-position}` : ""}
                // It would draw a line at position 0.
                emphasizeBaselineAxis={false}
                xTitle={t("byStage.stage")}
                yTitle={t("columns.position")}
                height={400}
                ariaLabel={t("byStage.title")}
                i18nStrings={{
                    legendAriaLabel: t("byStage.players"),
                    detailPopoverDismissAriaLabel: tCommon("buttons.close"),
                    chartAriaRoleDescription: t("byStage.chart"),
                    xAxisAriaRoleDescription: t("byStage.stage"),
                    yAxisAriaRoleDescription: t("columns.position")
                }}
                statusType={isLoading ? "loading" : error ? "error" : "finished"}
                loadingText={t("loading")}
                errorText={error?.message}
                empty={<Box textAlign="center" color="inherit">{t("byStage.empty")}</Box>}
                noMatch={<Box textAlign="center" color="inherit">{t("byStage.noPlayers")}</Box>}
            />
        </SpaceBetween>
    );
};

export default StageStandingsChart;
