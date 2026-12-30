import React from "react";
import {Trans, useTranslation} from "react-i18next";
import Flashbar from "@cloudscape-design/components/flashbar";
import Link from "@cloudscape-design/components/link";
import {getCompetitionUrl} from "common/competitionUrl";
import Competition from "model/Competition";


interface NoOpenCompetitionsFlashbarProps {
    /** The one that was being filled in, if it has closed while it was on screen. */
    closed?: Competition;
}

const NoOpenCompetitionsFlashbar: React.FC<NoOpenCompetitionsFlashbarProps> = ({closed}) => {
    const {t} = useTranslation("lineup");
    return (
        <Flashbar items={[{
            type: "info",
            header: closed ? t("closed.header", {competition: closed.name}) : t("noOpenCompetitions.header"),
            content: (
                <Trans
                    t={t}
                    i18nKey={closed ? "closed.content" : "noOpenCompetitions.content"}
                    // Their place in the list is their number in the text, from 0.
                    components={[<></>, <Link href={getCompetitionUrl("/standings", closed?.code)} variant="primary" color="inverted">standings</Link>]}
                />
            ),
            dismissible: false
        }]} />
    );
};

export default NoOpenCompetitionsFlashbar;
