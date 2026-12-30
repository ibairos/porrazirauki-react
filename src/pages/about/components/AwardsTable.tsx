import React from "react";
import {useTranslation} from "react-i18next";
import Table from "@cloudscape-design/components/table";
import Header from "@cloudscape-design/components/header";


interface Award {
    name: string;
    points: number;
}

interface AwardsTableProps {
    /** Those with 0 points don't score, so they aren't shown. */
    awards: Award[];
}

/** What scores without a classification: a jersey, the most combative rider, a right answer... */
const AwardsTable: React.FC<AwardsTableProps> = ({awards}) => {
    const {t} = useTranslation("about");
    return (
        <Table
            columnDefinitions={[
                {id: "award", header: t("columns.award"), cell: (item: Award) => item.name},
                {id: "points", header: t("columns.points"), cell: (item: Award) => item.points}
            ]}
            items={awards.filter(({points}) => points > 0)}
            header={<Header>{t("tables.others")}</Header>}
            wrapLines
        />
    );
};

export default AwardsTable;
