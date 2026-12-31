import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Button from "@cloudscape-design/components/button";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Input from "@cloudscape-design/components/input";
import SpaceBetween from "@cloudscape-design/components/space-between";
import NewRider from "model/admin/NewRider";
import AdminLayout from "pages/admin/components/AdminLayout";
import SearchableSelect from "pages/admin/components/SearchableSelect";
import useCountries from "pages/admin/hooks/useCountries";
import AddRiderButton from "pages/admin/pages/add_rider/components/AddRiderButton";


const AddRiderPage: React.FC = () => {

    const {t} = useTranslation(["admin", "common"]);
    const [rider, setRider] = useState<NewRider>({});
    const [submitMessage, setSubmitMessage] = useState<FlashbarProps.MessageDefinition>();
    const {countryOptions} = useCountries();

    const change = (changes: NewRider): void => setRider({...rider, ...changes});

    return (
        <AdminLayout title={t("pages.addRider.title")} message={submitMessage} setMessage={setSubmitMessage}>
            <form onSubmit={e => e.preventDefault()}>
                <Form
                    actions={
                        <SpaceBetween direction="horizontal" size="xs">
                            <Button formAction="none" variant="link" href="/admin">{t("common:buttons.cancel")}</Button>
                            <AddRiderButton
                                rider={rider}
                                onAdded={() => setRider({})}
                                setSubmitMessage={setSubmitMessage}
                            />
                        </SpaceBetween>
                    }
                >
                    <SpaceBetween size="l">
                        <FormField label={t("fields.name")}>
                            <Input
                                value={rider.name ?? ""}
                                onChange={({detail}) => change({name: detail.value})}
                                disableBrowserAutocorrect
                                placeholder="Tadej POGAČAR"
                            />
                        </FormField>
                        <FormField label={t("pages.addRiders.country")}>
                            <SearchableSelect
                                options={countryOptions}
                                value={rider.country}
                                onChange={country => change({country})}
                                placeholder={t("pages.addRiders.chooseCountry")}
                            />
                        </FormField>
                        <FormField label={t("fields.photoUrl")}>
                            <Input
                                inputMode="url"
                                value={rider.img ?? ""}
                                onChange={({detail}) => change({img: detail.value})}
                                disableBrowserAutocorrect
                            />
                        </FormField>
                        <FormField label={t("fields.link")}>
                            <Input
                                inputMode="url"
                                value={rider.link ?? ""}
                                onChange={({detail}) => change({link: detail.value})}
                                disableBrowserAutocorrect
                            />
                        </FormField>
                    </SpaceBetween>
                </Form>
            </form>
        </AdminLayout>
    );
};

export default AddRiderPage;
