import React, {Dispatch, SetStateAction, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Button from "@cloudscape-design/components/button";
import ExpandableSection from "@cloudscape-design/components/expandable-section";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Select, {SelectProps} from "@cloudscape-design/components/select";
import SpaceBetween from "@cloudscape-design/components/space-between";
import getCombative from "api/getCombative";
import getRiders from "api/getRiders";
import setCombative from "api/setCombative";
import {useAuth} from "hooks/useAuth";
import Competition from "model/Competition";


const NOBODY: SelectProps.Option = {value: "", label: "Nobody"};

interface CombativeFormProps {
    competition: Competition;
    setSubmitMessage: Dispatch<SetStateAction<FlashbarProps.MessageDefinition | undefined>>;
}

/** The most combative rider of each stage, to put right what the sources have wrong or don't have. */
const CombativeForm: React.FC<CombativeFormProps> = ({competition, setSubmitMessage}) => {

    const [{league, user}] = useAuth();
    const queryClient = useQueryClient();
    const [chosenStage, setChosenStage] = useState<number>();
    // Kept with its stage: another one has another rider.
    const [chosenRider, setChosenRider] = useState<{stage: number, option: SelectProps.Option}>();

    const {data: combative = []} = useQuery({
        queryKey: ["getCombative", competition.code],
        queryFn: () => getCombative(competition, user?.token)
    });
    const {data: riders = []} = useQuery({
        queryKey: ["getRiders", competition.code],
        // <LeagueRoute> wraps /admin/add_points in App.tsx, so league is always defined here.
        queryFn: () => getRiders(competition, league!, user?.token)
    });

    const {mutate: save, isPending} = useMutation({
        mutationFn: ({stage, option}: {stage: number, option: SelectProps.Option}) => (
            setCombative(competition, stage, option.value ? Number(option.value) : null, user?.token)
        ),
        onSuccess: (_response, {stage, option}) => {
            setSubmitMessage({header: `Most combative of stage ${stage}: ${option.label}`, type: "success", content: ""});
            return queryClient.invalidateQueries({queryKey: ["getCombative", competition.code]});
        },
        onError: () => setSubmitMessage({
            header: "Error when setting the most combative rider",
            type: "error",
            content: "Try to refresh the page."
        })
    });

    if (!combative.length || !riders.length) {
        return null;
    }

    const riderOptions = [
        NOBODY,
        ...riders
            .map(({riderId, name}) => ({value: `${riderId}`, label: name}))
            .sort((a, b) => a.label.localeCompare(b.label))
    ];
    const getOption = (riderId: number | null) => (
        riderOptions.find(({value}) => value === `${riderId ?? ""}`) ?? NOBODY
    );
    const stageOptions = combative.map(({stage, riderId}) => ({
        value: `${stage}`,
        label: `Stage ${stage}`,
        labelTag: getOption(riderId).label
    }));
    const {stage, riderId} = combative.find(({stage}) => stage === chosenStage) ?? combative[combative.length - 1];
    const saved = getOption(riderId);
    const option = chosenRider?.stage === stage ? chosenRider.option : saved;

    return (
        <ExpandableSection headerText="Most combative rider, by hand">
            <SpaceBetween size="m">
                <FormField label="Stage">
                    <Select
                        options={stageOptions}
                        selectedOption={stageOptions.find(({value}) => value === `${stage}`) ?? null}
                        triggerVariant="option"
                        onChange={({detail}) => setChosenStage(Number(detail.selectedOption.value))}
                    />
                </FormField>
                <FormField label="Rider">
                    <Select
                        options={riderOptions}
                        selectedOption={option}
                        filteringType="auto"
                        onChange={({detail}) => setChosenRider({stage, option: detail.selectedOption})}
                    />
                </FormField>
                <Button
                    loading={isPending}
                    disabled={option.value === saved.value}
                    onClick={() => save({stage, option})}
                >
                    Save
                </Button>
            </SpaceBetween>
        </ExpandableSection>
    );
};

export default CombativeForm;
