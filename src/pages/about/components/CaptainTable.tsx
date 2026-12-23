import React from "react";
import {useTranslation} from "react-i18next";
import Table from "@awsui/components-react/table";
import Header from "@awsui/components-react/header";
import {CAPTAIN_MULTIPLIERS} from "common/const";


interface CaptainItem {
    price: string;
    multiplier: number;
}

/** How much the captain's points are multiplied by, depending on their price. */
const CaptainTable: React.FC = () => {
    const {t} = useTranslation("about");
    return (
        <Table
            columnDefinitions={[
                {
                    id: "price",
                    header: t("columns.price"),
                    cell: (item: CaptainItem) => item.price
                },
                {
                    id: "multiplier",
                    header: t("columns.multiplier"),
                    cell: (item: CaptainItem) => `x${item.multiplier}`
                }
            ]}
            items={CAPTAIN_MULTIPLIERS.map(([under, multiplier], index) => {
                const from = CAPTAIN_MULTIPLIERS[index - 1]?.[0];
                const price = from === undefined ? t("captain.under", {under})
                    : under === Infinity ? t("captain.from", {from})
                        : t("captain.between", {from, under});
                return {price, multiplier};
            })}
            sortingDisabled
            wrapLines
            variant="full-page"
            header={<Header description={t("captain.rule")}>{t("captain.title")}</Header>}
        />
    );
};

export default CaptainTable;
