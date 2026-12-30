import React, {Dispatch, SetStateAction, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import Pagination from "@cloudscape-design/components/pagination";
import Select from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Spinner from "@cloudscape-design/components/spinner";
import Table from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import getCombative from "api/getCombative";
import getRiders from "api/getRiders";
import setCombative from "api/setCombative";
import {useAuth} from "hooks/useAuth";
import useTable from "hooks/useTable";
import Competition from "model/Competition";
import Rider from "model/Rider";
import removeSpecialChars from "pages/admin/util/removeSpecialChars";


interface CombativeFormProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** By name or by team, in any order and with or without accents: "pogacar tadej" finds "Tadej POGAČAR". */
const isFound = ({name, team}: Rider, text: string): boolean => {
    const searchable = removeSpecialChars(`${name} ${team}`);
    return removeSpecialChars(text).split(" ").every(word => searchable.includes(word));
};

/** The most combative rider of each scored stage. */
const CombativeForm: React.FC<CombativeFormProps> = ({competition, setSubmitMessage}) => {

    const {t: tCommon} = useTranslation("common");
    const [{league, user}] = useAuth();
    const queryClient = useQueryClient();
    const [chosenStage, setChosenStage] = useState<number>();
    // Kept with its stage: another one has another rider.
    const [choice, setChoice] = useState<{stage: number, rider: Rider}>();

    const {data: combative, error: combativeError} = useQuery({
        queryKey: ["getCombative", competition.code],
        queryFn: () => getCombative(competition, user?.token)
    });
    const {isLoading: ridersIsLoading, data: riders, error: ridersError} = useQuery<Rider[], Error>({
        queryKey: ["getRiders", competition.code],
        // <LeagueRoute> wraps /admin/set_combative in App.tsx, so league is always defined here.
        queryFn: () => getRiders(competition, league!, user?.token)
    });
    const sortedRiders = useMemo(() => [...riders ?? []].sort((a, b) => a.name.localeCompare(b.name)), [riders]);

    const {items, actions, collectionProps, filterProps, paginationProps} = useTable(sortedRiders, {
        emptyStateSubtitle: ridersError as Error,
        emptyStateTitle: "No riders",
        // Few enough to keep the search and the button in view.
        pageSize: 10,
        filteringFunction: isFound
    });

    const {mutate: save, isPending} = useMutation({
        mutationFn: ({stage, rider}: {stage: number, rider?: Rider}) => (
            setCombative(competition, stage, rider?.riderId ?? null, user?.token)
        ),
        onSuccess: (_response, {stage, rider}) => {
            setSubmitMessage({header: `Most combative of stage ${stage}: ${rider?.name ?? "nobody"}`, type: "success", content: ""});
            // Without this, it would move on to another stage that lacks one.
            setChosenStage(stage);
            setChoice(undefined);
            actions.setFiltering("");
            return queryClient.invalidateQueries({queryKey: ["getCombative", competition.code]});
        },
        onError: () => setSubmitMessage({
            header: "Error when setting the most combative rider",
            type: "error",
            content: "Try to refresh the page."
        })
    });

    if (combativeError) {
        return <Alert type="error">{tCommon("errors.tryReload")}</Alert>;
    }
    if (!combative) {
        return <Spinner size="big" />;
    }
    if (!combative.length) {
        return <Alert>This race has no stage with points yet. Once a stage is scored, you can set its most combative rider here.</Alert>;
    }

    const getRider = (riderId: number | null) => riders?.find(rider => rider.riderId === riderId);
    const stageOptions = combative.map(({stage, riderId}) => ({
        value: `${stage}`,
        label: `Stage ${stage}`,
        labelTag: riderId === null ? "Nobody yet" : getRider(riderId)?.name
    }));
    // The last one that lacks it is almost always the one to set.
    const {stage, riderId} = combative.find(({stage}) => stage === chosenStage)
        ?? combative.findLast(({riderId}) => riderId === null)
        ?? combative[combative.length - 1];
    const chosen = choice?.stage === stage ? choice.rider : getRider(riderId);

    return (
        <SpaceBetween size="m">
            <FormField label="Stage" description="Only the ones with points. Time trials have no most combative rider.">
                <Select
                    options={stageOptions}
                    selectedOption={stageOptions.find(({value}) => value === `${stage}`) ?? null}
                    triggerVariant="option"
                    onChange={({detail}) => setChosenStage(Number(detail.selectedOption.value))}
                />
            </FormField>
            <Table
                {...collectionProps}
                loading={ridersIsLoading}
                loadingText="Loading riders"
                items={items}
                trackBy="riderId"
                selectionType="single"
                selectedItems={chosen ? [chosen] : []}
                onSelectionChange={({detail}) => setChoice({stage, rider: detail.selectedItems[0] as Rider})}
                // The whole row, which is easier to press on a phone than its circle.
                onRowClick={({detail}) => setChoice({stage, rider: detail.item as Rider})}
                ariaLabels={{
                    selectionGroupLabel: "Riders",
                    itemSelectionLabel: (_, rider: Rider) => rider.name
                }}
                columnDefinitions={[
                    {id: "name", header: "Rider", cell: (rider: Rider) => rider.name, sortingField: "name"},
                    {id: "team", header: "Team", cell: (rider: Rider) => rider.team, sortingField: "team"}
                ]}
                header={
                    <Header
                        counter={`(${sortedRiders.length})`}
                        description={`Stage ${stage}: ${chosen?.name ?? "nobody chosen"}`}
                        actions={
                            <SpaceBetween direction="horizontal" size="xs">
                                {riderId !== null && (
                                    <Button disabled={isPending} onClick={() => save({stage})}>Set nobody</Button>
                                )}
                                <Button
                                    variant="primary"
                                    loading={isPending}
                                    disabled={!chosen || chosen.riderId === riderId}
                                    onClick={() => save({stage, rider: chosen})}
                                >
                                    Save
                                </Button>
                            </SpaceBetween>
                        }
                    >
                        Riders
                    </Header>
                }
                filter={
                    <TextFilter
                        {...filterProps}
                        filteringPlaceholder="Search by name or team"
                        filteringAriaLabel="Search by name or team"
                    />
                }
                pagination={
                    <Pagination
                        {...paginationProps}
                        ariaLabels={{
                            nextPageLabel: tCommon("table.nextPage"),
                            previousPageLabel: tCommon("table.previousPage"),
                            pageLabel: pageNumber => tCommon("table.page", {page: pageNumber})
                        }}
                    />
                }
            />
        </SpaceBetween>
    );
};

export default CombativeForm;
