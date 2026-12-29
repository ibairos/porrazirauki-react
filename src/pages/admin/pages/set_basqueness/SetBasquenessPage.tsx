import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Button from "@cloudscape-design/components/button";
import { FlashbarProps } from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import Pagination from "@cloudscape-design/components/pagination";
import Select from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Table from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import getAllRiders from "api/getAllRiders";
import NavigationBar from "components/NavigationBar";
import SubmitFlashbar from "components/SubmitFlashbar";
import { useAuth } from "hooks/useAuth";
import useTable from "hooks/useTable";
import EditedRider from "model/admin/EditedRider";
import Rider from "model/Rider";
import SetRidersCountryButton from "pages/admin/pages/set_basqueness/components/SetRidersCountryButton";


// Those who may turn out to be Basque come first.
const COUNTRIES = ["Spain", "France", "Basque Country"];

const SetBasquenessPage: React.FC = () => {

    const { t: tCommon } = useTranslation("common");
    const [{ user }] = useAuth();
    const queryClient = useQueryClient();

    // The new country of the riders whose change isn't saved yet, by rider id.
    const [changes, setChanges] = useState<Map<number, string>>(new Map());
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const { isLoading, data: allRiders, error } = useQuery<Rider[], Error>({
        queryKey: ["getAllRiders"],
        queryFn: () => getAllRiders(user?.token)
    });

    // Sorted by the saved country, so that a rider doesn't move when it's changed.
    // Within each country they stay as they come: the newest first.
    const riders = useMemo(() => (allRiders || [])
        .filter(rider => COUNTRIES.includes(rider.country || ""))
        .sort((a, b) => COUNTRIES.indexOf(a.country || "") - COUNTRIES.indexOf(b.country || ""))
        .map(rider => new EditedRider(rider.riderId || 0, rider.name, changes.get(rider.riderId || 0) ?? rider.country ?? "")),
    [allRiders, changes]);

    const { items, collectionProps, filterProps, paginationProps } = useTable(riders, {
        emptyStateSubtitle: error as Error,
        emptyStateTitle: "No riders"
    });

    const onSaved = (saved: EditedRider[]) => {
        const countries = new Map(saved.map(rider => [rider.riderId, rider.country]));
        queryClient.setQueryData<Rider[]>(["getAllRiders"], (current = []) => current.map(rider => ({
            ...rider,
            country: countries.get(rider.riderId || 0) ?? rider.country
        })));
        // What was changed while saving is still to be saved.
        setChanges(current => new Map(Array.from(current).filter(([riderId, country]) => countries.get(riderId) !== country)));
    };

    return (
        <SpaceBetween size="l">
            <NavigationBar />
            {submitMessage && (
                <SubmitFlashbar
                    submitMessage={submitMessage}
                    setSubmitMessage={setSubmitMessage}
                />
            )}
            <Table
                {...collectionProps}
                stickyHeader
                loading={isLoading}
                loadingText="Loading riders"
                items={items}
                columnDefinitions={[
                    { id: "name", header: "Rider", cell: (rider: EditedRider) => rider.name },
                    {
                        id: "country",
                        header: "Country",
                        cell: (rider: EditedRider) => (
                            <Select
                                ariaLabel={`Country of ${rider.name}`}
                                // Out of the table, which would cut the list in its last rows.
                                expandToViewport
                                selectedOption={{ label: rider.country, value: rider.country }}
                                onChange={({ detail }) =>
                                    setChanges(current => new Map(current).set(rider.riderId, detail.selectedOption.value || ""))}
                                options={COUNTRIES.map(country => ({ label: country, value: country }))}
                            />
                        )
                    }
                ]}
                header={
                    <Header
                        variant="h1"
                        counter={`(${riders.length})`}
                        description="Every saved rider from Spain, France or the Basque Country, the newest first."
                        actions={
                            <SpaceBetween direction="horizontal" size="xs">
                                <Button variant="link" href="/admin">Back</Button>
                                <SetRidersCountryButton
                                    editedRiders={riders.filter(rider => changes.has(rider.riderId))}
                                    onSaved={onSaved}
                                    setSubmitMessage={setSubmitMessage}
                                />
                            </SpaceBetween>
                        }
                    >
                        Set basqueness
                    </Header>
                }
                filter={
                    <TextFilter
                        {...filterProps}
                        filteringPlaceholder={tCommon("table.filterPlaceholder")}
                    />
                }
                pagination={
                    <Pagination
                        {...paginationProps}
                        ariaLabels={{
                            nextPageLabel: tCommon("table.nextPage"),
                            previousPageLabel: tCommon("table.previousPage"),
                            pageLabel: pageNumber => tCommon("table.page", { page: pageNumber })
                        }}
                    />
                }
            />
        </SpaceBetween>
    );
};

export default SetBasquenessPage;
