import SpaceBetween from "@cloudscape-design/components/space-between";
import React, {useState} from "react";
import NavigationBar from "components/NavigationBar";
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import FormField from "@cloudscape-design/components/form-field";
import Form from "@cloudscape-design/components/form";
import Input from "@cloudscape-design/components/input";
import Select from "@cloudscape-design/components/select";
import Button from "@cloudscape-design/components/button";
import Box from "@cloudscape-design/components/box";
import Link from "@cloudscape-design/components/link";
import SubmitFlashbar from "components/SubmitFlashbar";
import NewRider from "model/admin/NewRider";
import AddRiderButton from "pages/admin/pages/add_rider/components/AddRiderButton";
import {COUNTRIES_MAP} from "common/const";


// Countries must be stored under the same full names the rest of the app uses:
// FlagIcon looks the value up in COUNTRIES_MAP to resolve a flag, and
// SetBasquenessPage compares against "Spain" / "France" / "Basque Country".
// A free-text field would let a UCI code like "SLO" through and silently break
// flag rendering, so this is a closed list.
const COUNTRY_OPTIONS = [...COUNTRIES_MAP.keys()]
    .sort((a, b) => a.localeCompare(b))
    .map(country => ({label: country, value: country}));

const AddRiderPage: React.FC = () => {

    const [rider, setRider] = useState<NewRider>({});
    const [buttonEnabled, setButtonEnabled] = useState(true);
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();

    const changeRider = (newRider: NewRider): void => {
        setRider(newRider);
        setButtonEnabled(true);
    }

    return (
        <SpaceBetween size="l">
            <NavigationBar/>
            <Container
                header={
                    <Box variant={"span"}>
                        <Header variant="h1">Add rider</Header>
                        <Link variant={"info"} href={"/admin"}>Back</Link>
                    </Box>
                }
            >
                <SpaceBetween size={"m"}>
                    {submitMessage && (
                        <SubmitFlashbar
                            submitMessage={submitMessage}
                            setSubmitMessage={setSubmitMessage}
                        />
                    )}
                    <form onSubmit={e => e.preventDefault()}>
                        <Form
                            actions={
                                <SpaceBetween direction="horizontal" size="xs">
                                    <Button formAction="none" variant="link" href="/admin">
                                        Cancel
                                    </Button>
                                    <AddRiderButton
                                        rider={rider}
                                        setRider={setRider}
                                        buttonEnabled={buttonEnabled}
                                        setButtonEnabled={setButtonEnabled}
                                        setSubmitMessage={setSubmitMessage}
                                    />
                                </SpaceBetween>
                            }
                        >
                            <SpaceBetween direction="vertical" size="l">
                                <FormField key={"name"} label={<Header variant="h2">Name</Header>}>
                                    <Input
                                        inputMode="text"
                                        onChange={({detail}) => changeRider({...rider, name: detail.value})}
                                        value={rider.name || ""}
                                        disableBrowserAutocorrect
                                        placeholder="Tadej Pogačar"
                                    />
                                </FormField>
                                <FormField key={"country"} label={<Header variant="h2">Country</Header>}>
                                    <Select
                                        selectedOption={
                                            rider.country
                                                ? {label: rider.country, value: rider.country}
                                                : null
                                        }
                                        onChange={({detail}) => changeRider({
                                            ...rider,
                                            country: detail.selectedOption.value
                                        })}
                                        options={COUNTRY_OPTIONS}
                                        filteringType="auto"
                                        placeholder="Select a country (optional)"
                                        selectedAriaLabel="Selected"
                                    />
                                </FormField>
                                <FormField key={"img"} label={<Header variant="h2">Image URL</Header>}>
                                    <Input
                                        inputMode="url"
                                        onChange={({detail}) => changeRider({...rider, img: detail.value})}
                                        value={rider.img || ""}
                                        disableBrowserAutocorrect
                                    />
                                </FormField>
                                <FormField key={"link"} label={<Header variant="h2">Link</Header>}>
                                    <Input
                                        inputMode="url"
                                        onChange={({detail}) => changeRider({...rider, link: detail.value})}
                                        value={rider.link || ""}
                                        disableBrowserAutocorrect
                                    />
                                </FormField>
                            </SpaceBetween>
                        </Form>
                    </form>
                </SpaceBetween>
            </Container>
        </SpaceBetween>
    )
};

export default AddRiderPage;
