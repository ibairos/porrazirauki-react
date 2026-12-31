import React, {useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Header from "@cloudscape-design/components/header";
import Pagination from "@cloudscape-design/components/pagination";
import Select from "@cloudscape-design/components/select";
import Table from "@cloudscape-design/components/table";
import TextFilter from "@cloudscape-design/components/text-filter";
import getAllRiders from "api/getAllRiders";
import {useAuth} from "hooks/useAuth";
import useTable from "hooks/useTable";
import EditedRider from "model/admin/EditedRider";
import Rider from "model/Rider";
import AdminLayout from "pages/admin/components/AdminLayout";
import useCountries from "pages/admin/hooks/useCountries";
import SetRidersCountryButton from "pages/admin/pages/set_basqueness/components/SetRidersCountryButton";


// Those who may turn out to be Basque come first.
const COUNTRIES = ["Spain", "France", "Basque Country"];

const SetBasquenessPage: React.FC = () => {

    const {t} = useTranslation(["admin", "common"]);
    const [{user}] = useAuth();
    const queryClient = useQueryClient();
    const {getCountryName} = useCountries();

    // The new country of the riders whose change isn't saved yet, by rider id.
    const [changes, setChanges] = useState<Map<number, string>>(new Map());
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const {isLoading, data: allRiders, error} = useQuery<Rider[], Error>({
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
    // With what is seen of each one, which is what the search looks through.
    const rows = useMemo(() => riders.map(rider => ({...rider, countryName: getCountryName(rider.country)})), [riders, getCountryName]);

    const {items, collectionProps, filterProps, paginationProps} = useTable(rows, {
        emptyStateSubtitle: error as Error,
        emptyStateTitle: t("riders.none"),
        filteringFields: ["name", "countryName"]
    });

    const options = COUNTRIES.map(country => ({value: country, label: getCountryName(country)}));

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
        <AdminLayout
            title={t("pages.setBasqueness.title")}
            description={t("pages.setBasqueness.hint")}
            message={submitMessage}
            setMessage={setSubmitMessage}
        >
            <Table
                {...collectionProps}
                variant="embedded"
                stickyHeader
                loading={isLoading}
                loadingText={t("riders.loading")}
                items={items}
                columnDefinitions={[
                    {id: "name", header: t("fields.rider"), cell: (rider: EditedRider) => rider.name},
                    {
                        id: "country",
                        header: t("fields.country"),
                        cell: (rider: EditedRider) => (
                            <Select
                                ariaLabel={t("pages.setBasqueness.countryOf", {rider: rider.name})}
                                // Out of the table, which would cut the list in its last rows.
                                expandToViewport
                                options={options}
                                selectedOption={options.find(({value}) => value === rider.country) ?? null}
                                onChange={({detail}) =>
                                    setChanges(current => new Map(current).set(rider.riderId, detail.selectedOption.value || ""))}
                                selectedAriaLabel={t("common:common.selected")}
                            />
                        )
                    }
                ]}
                header={
                    <Header
                        counter={`(${riders.length})`}
                        actions={
                            <SetRidersCountryButton
                                editedRiders={riders.filter(rider => changes.has(rider.riderId))}
                                onSaved={onSaved}
                                setSubmitMessage={setSubmitMessage}
                            />
                        }
                    >
                        {t("riders.title")}
                    </Header>
                }
                filter={
                    <TextFilter
                        {...filterProps}
                        filteringPlaceholder={t("common:table.filterPlaceholder")}
                        filteringAriaLabel={t("common:table.filterPlaceholder")}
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
        </AdminLayout>
    );
};

export default SetBasquenessPage;
