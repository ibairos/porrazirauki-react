import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCollection } from "@cloudscape-design/collection-hooks";
import Button from "@cloudscape-design/components/button";
import removeSpecialChars from "common/removeSpecialChars";
import EmptyState from "components/EmptyState";
import { CollectionPreferencesProps } from "@cloudscape-design/components/collection-preferences";


/* oxlint-disable typescript/no-explicit-any */
interface UseTableOptions {
    emptyStateSubtitle: Error;
    emptyStateTitle: string;
    pageSize?: number;
    /** Where the filter looks. By default in every field, so name them if the item has some that nobody sees, like a link. */
    filteringFields?: string[];
}

/** Each word can be in any of the fields, with or without accents: "pogacar uae" finds "Tadej POGAČAR", of "UAE Team Emirates". */
const isFound = (item: any, text: string, fields = Object.keys(item)): boolean => {
    const searchable = removeSpecialChars(
        fields.map(field => item[field]).filter(value => ["string", "number"].includes(typeof value)).join(" "));
    return removeSpecialChars(text).split(" ").every(word => searchable.includes(word));
};

const useTable = (allItems: Array<any>, options: UseTableOptions): any => {
    const { t } = useTranslation("common");

    const pageSizePreference = {
        title: t("table.pageSizeTitle"),
        options: [
            { value: 10, label: t("table.pageSizeOption", { count: 10 }) },
            { value: 20, label: t("table.pageSizeOption", { count: 20 }) },
            { value: 50, label: t("table.pageSizeOption", { count: 50 }) },
            { value: 200, label: t("table.pageSizeOption", { count: 200 }) }
        ]
    };

    const { emptyStateTitle, emptyStateSubtitle, pageSize, filteringFields } = options;

    const collectionPreferencesProps = {
        pageSizePreference,
        cancelLabel: t("table.cancel"),
        confirmLabel: t("table.confirm"),
        title: t("table.preferences")
    };

    const [preferences, setPreferences] = useState<CollectionPreferencesProps.Preferences<any>>({
        pageSize: pageSize || 50
    });
    const {
        items,
        actions,
        filteredItemsCount,
        collectionProps,
        filterProps,
        paginationProps
    } = useCollection(allItems, {
        filtering: {
            fields: filteringFields,
            filteringFunction: isFound,
            empty: (
                <EmptyState
                    title={emptyStateTitle}
                    subtitle={emptyStateSubtitle?.message}
                />
            ),
            noMatch: (
                <EmptyState
                    title={emptyStateTitle}
                    subtitle={t("table.noMatch")}
                    action={
                        <Button onClick={() => actions.setFiltering("")}>
                            {t("buttons.clearFilter")}
                        </Button>
                    }
                />
            )
        },
        pagination: {
            pageSize: preferences.pageSize
        },
        sorting: {},
        selection: {
            keepSelection: true
        },
    });
    const { selectedItems } = collectionProps;

    return {
        preferences,
        setPreferences,
        items,
        actions,
        filteredItemsCount,
        collectionProps,
        filterProps,
        paginationProps,
        selectedItems,
        collectionPreferencesProps
    };
};

export default useTable;
