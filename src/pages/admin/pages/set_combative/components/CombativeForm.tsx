import React, {Dispatch, SetStateAction, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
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


interface CombativeFormProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** The most combative rider of each scored stage. */
const CombativeForm: React.FC<CombativeFormProps> = ({competition, setSubmitMessage}) => {

    const {t} = useTranslation(["admin", "common"]);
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

    const {isCompact, columnProps, items, actions, collectionProps, filterProps, paginationProps} = useTable(sortedRiders, {
        emptyStateSubtitle: ridersError as Error,
        emptyStateTitle: t("riders.none"),
        // Few enough to keep the search and the button in view.
        pageSize: 10,
        filteringFields: ["name", "team"],
        phoneColumns: ["name"]
    });

    const {mutate: save, isPending} = useMutation({
        mutationFn: ({stage, rider}: {stage: number, rider?: Rider}) => (
            setCombative(competition, stage, rider?.riderId ?? null, user?.token)
        ),
        onSuccess: (_response, {stage, rider}) => {
            setSubmitMessage({
                type: "success",
                header: t("pages.setCombative.success", {stage, rider: rider?.name ?? t("pages.setCombative.nobody")})
            });
            // Without this, it would move on to another stage that lacks one.
            setChosenStage(stage);
            setChoice(undefined);
            actions.setFiltering("");
            return queryClient.invalidateQueries({queryKey: ["getCombative", competition.code]});
        },
        onError: () => setSubmitMessage({
            type: "error",
            header: t("pages.setCombative.error"),
            content: t("common:errors.tryAgain")
        })
    });

    if (combativeError) {
        return <Alert type="error">{t("common:errors.tryReload")}</Alert>;
    }
    if (!combative) {
        return <Spinner size="big" />;
    }
    if (!combative.length) {
        return <Alert>{t("pages.setCombative.noStage")}</Alert>;
    }

    const getRider = (riderId: number | null) => riders?.find(rider => rider.riderId === riderId);
    const stageOptions = combative.map(({stage, riderId}) => ({
        value: `${stage}`,
        label: t("common:stages.stageN", {n: stage}),
        labelTag: riderId === null ? t("pages.setCombative.nobodyYet") : getRider(riderId)?.name
    }));
    // The last one that lacks it is almost always the one to set.
    const {stage, riderId} = combative.find(({stage}) => stage === chosenStage)
        ?? combative.findLast(({riderId}) => riderId === null)
        ?? combative[combative.length - 1];
    const chosen = choice?.stage === stage ? choice.rider : getRider(riderId);

    return (
        <SpaceBetween size="m">
            <FormField label={t("fields.stage")} description={t("pages.setCombative.stageHint")}>
                <Select
                    options={stageOptions}
                    selectedOption={stageOptions.find(({value}) => value === `${stage}`) ?? null}
                    triggerVariant="option"
                    onChange={({detail}) => setChosenStage(Number(detail.selectedOption.value))}
                    selectedAriaLabel={t("common:common.selected")}
                />
            </FormField>
            <Table
                {...collectionProps}
                {...columnProps}
                variant="embedded"
                loading={ridersIsLoading}
                loadingText={t("riders.loading")}
                items={items}
                trackBy="riderId"
                selectionType="single"
                selectedItems={chosen ? [chosen] : []}
                onSelectionChange={({detail}) => setChoice({stage, rider: detail.selectedItems[0] as Rider})}
                // The whole row, which is easier to press on a phone than its circle.
                onRowClick={({detail}) => setChoice({stage, rider: detail.item as Rider})}
                ariaLabels={{
                    selectionGroupLabel: t("riders.title"),
                    itemSelectionLabel: (_, rider: Rider) => rider.name
                }}
                columnDefinitions={[
                    {
                        id: "name",
                        header: t("fields.rider"),
                        cell: (rider: Rider) => (
                            <>
                                {rider.name}
                                {isCompact && <Box color="text-body-secondary" fontSize="body-s">{rider.team}</Box>}
                            </>
                        ),
                        sortingField: "name"
                    },
                    {id: "team", header: t("fields.team"), cell: (rider: Rider) => rider.team, sortingField: "team"}
                ]}
                header={
                    <Header
                        counter={`(${sortedRiders.length})`}
                        description={t("pages.setCombative.chosen", {
                            stage, rider: chosen?.name ?? t("pages.setCombative.nobodyChosen")
                        })}
                        actions={
                            <SpaceBetween direction="horizontal" size="xs">
                                {riderId !== null && (
                                    <Button disabled={isPending} onClick={() => save({stage})}>
                                        {t("pages.setCombative.setNobody")}
                                    </Button>
                                )}
                                <Button
                                    variant="primary"
                                    loading={isPending}
                                    disabled={!chosen || chosen.riderId === riderId}
                                    disabledReason={chosen ? t("common:unsaved.nothing") : t("pages.addRiders.chooseRider")}
                                    onClick={() => save({stage, rider: chosen})}
                                >
                                    {t("common:buttons.save")}
                                </Button>
                            </SpaceBetween>
                        }
                    >
                        {t("riders.title")}
                    </Header>
                }
                filter={
                    <TextFilter
                        {...filterProps}
                        filteringPlaceholder={t("pages.setCombative.search")}
                        filteringAriaLabel={t("pages.setCombative.search")}
                    />
                }
                pagination={
                    <Pagination
                        {...paginationProps}
                        ariaLabels={{
                            nextPageLabel: t("common:table.nextPage"),
                            previousPageLabel: t("common:table.previousPage"),
                            pageLabel: pageNumber => t("common:table.page", {page: pageNumber})
                        }}
                    />
                }
            />
        </SpaceBetween>
    );
};

export default CombativeForm;
