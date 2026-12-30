import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import {useQueryClient} from "@tanstack/react-query";
import StatusIndicator from "@cloudscape-design/components/status-indicator";
import {formatDateTime, formatTimeLeft} from "common/formatTime";
import {resolveSupportedLanguage} from "i18n/languagePicker";


const ONE_DAY = 24 * 60 * 60 * 1000;

interface TimeToCloseProps {
    /** `closesAt` of a competition. One that is started by hand has none. */
    closesAt: number;
}

/** What is left to fill in a competition. Asks for the competitions again when it runs out. */
const TimeToClose: React.FC<TimeToCloseProps> = ({closesAt}) => {

    const {t, i18n} = useTranslation("common");
    const queryClient = useQueryClient();
    const [now, setNow] = useState(Date.now());
    const isOver = now >= closesAt;

    useEffect(() => {
        if (isOver) {
            // The server decides: the start may have been put back in the meantime.
            queryClient.invalidateQueries({queryKey: ["getCompetitions"]});
            return;
        }
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [closesAt, isOver, queryClient]);

    const language = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language);
    return (
        <StatusIndicator type={closesAt - now < ONE_DAY ? "warning" : "pending"}>
            {/* role="timer" keeps screen readers from announcing every second. The indicator would cut words on phones. */}
            <span role="timer" style={{wordBreak: "normal"}}>
                {isOver ? t("closing.over") : t("closing.in", {
                    left: formatTimeLeft(closesAt - now, language),
                    date: formatDateTime(closesAt, language)
                })}
            </span>
        </StatusIndicator>
    );
};

export default TimeToClose;
