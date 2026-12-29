import React from "react";
import DatePicker from "@cloudscape-design/components/date-picker";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import SpaceBetween from "@cloudscape-design/components/space-between";
import TimeInput from "@cloudscape-design/components/time-input";
import {hasPassed, isValidStart} from "pages/admin/util/startTime";


interface StartTimeFieldProps {
    /** "2027-05-08T13:00", in Spanish time. Half filled in, "2027-05-08T" or "T13:00". */
    startsAt: string | null | undefined;
    onChange: (startsAt: string | null) => void;
    /** Whether a time that has passed closes the competition as soon as it's saved. */
    isOpen: boolean;
}

const StartTimeField: React.FC<StartTimeFieldProps> = ({startsAt, onChange, isOpen}) => {

    const [date, time] = (startsAt || "T").split("T");
    const change = (newDate: string, newTime: string) => onChange(newDate || newTime ? `${newDate}T${newTime}` : null);

    return (
        <FormField
            label={<Header variant="h2">Start time</Header>}
            description="In Spanish time. Lineups and questions close by themselves then. Leave it empty to close them by hand."
            errorText={!isValidStart(startsAt) && "Set both the date and the time, or none of them."}
            warningText={isOpen && hasPassed(startsAt) && "This time has passed: the competition will close as soon as you save it."}
        >
            <SpaceBetween direction="horizontal" size="s">
                <FormField label="Date">
                    <DatePicker
                        locale="en-GB"
                        openCalendarAriaLabel={selected => selected ? `Choose the date, ${selected}` : "Choose the date"}
                        placeholder="YYYY/MM/DD"
                        value={date}
                        onChange={({detail}) => change(detail.value, time.slice(0, 5))}
                    />
                </FormField>
                <FormField label="Time">
                    <TimeInput
                        format="hh:mm"
                        placeholder="hh:mm"
                        value={time.slice(0, 5)}
                        onChange={({detail}) => change(date, detail.value)}
                    />
                </FormField>
            </SpaceBetween>
        </FormField>
    );
};

export default StartTimeField;
