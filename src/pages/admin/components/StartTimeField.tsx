import React from "react";
import {useTranslation} from "react-i18next";
import DatePicker from "@cloudscape-design/components/date-picker";
import FormField from "@cloudscape-design/components/form-field";
import SpaceBetween from "@cloudscape-design/components/space-between";
import TimeInput from "@cloudscape-design/components/time-input";
import {SupportedLanguage} from "i18n";
import {resolveSupportedLanguage} from "i18n/languagePicker";
import {hasPassed, isValidStart} from "pages/admin/util/startTime";


// Of the calendar. Chrome doesn't know Basque, and the weeks of plain English start on Sunday.
const LOCALES: Record<SupportedLanguage, string> = {es: "es", ca: "ca", eu: "es", en: "en-GB"};

interface StartTimeFieldProps {
    /** "2027-05-08T13:00", in Spanish time. Half filled in, "2027-05-08T" or "T13:00". */
    startsAt: string | null | undefined;
    onChange: (startsAt: string | null) => void;
    /** Whether a time that has passed closes the competition as soon as it's saved. */
    isOpen: boolean;
}

const StartTimeField: React.FC<StartTimeFieldProps> = ({startsAt, onChange, isOpen}) => {

    const {t, i18n} = useTranslation("admin");
    const [date, time] = (startsAt || "T").split("T");
    const change = (newDate: string, newTime: string) => onChange(newDate || newTime ? `${newDate}T${newTime}` : null);

    return (
        <FormField
            label={t("race.startsAt")}
            description={t("race.startsAtHint")}
            errorText={!isValidStart(startsAt) && t("race.bothOrNone")}
            warningText={isOpen && hasPassed(startsAt) && t("race.hasPassed")}
        >
            <SpaceBetween direction="horizontal" size="s">
                <FormField label={t("race.date")}>
                    <DatePicker
                        locale={LOCALES[resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language)]}
                        openCalendarAriaLabel={selected => (
                            selected ? t("race.changeDate", {date: selected}) : t("race.chooseDate")
                        )}
                        placeholder={t("race.dateFormat")}
                        value={date}
                        onChange={({detail}) => change(detail.value, time.slice(0, 5))}
                    />
                </FormField>
                <FormField label={t("race.time")}>
                    <TimeInput
                        format="hh:mm"
                        placeholder={t("race.timeFormat")}
                        value={time.slice(0, 5)}
                        onChange={({detail}) => change(date, detail.value)}
                    />
                </FormField>
            </SpaceBetween>
        </FormField>
    );
};

export default StartTimeField;
