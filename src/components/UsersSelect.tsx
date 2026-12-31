import React from "react";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import Flashbar from "@cloudscape-design/components/flashbar";
import Select from "@cloudscape-design/components/select";
import Spinner from "@cloudscape-design/components/spinner";
import getUsers from "api/getUsers";
import {useAuth} from "hooks/useAuth";
import User from "model/User";


interface UsersSelectProps {
    selectedUser: User | undefined;
    setSelectedUser: (user: User | undefined) => void;
    leagueId: number;
}

/** The players of one league. */
const UsersSelect: React.FC<UsersSelectProps> = ({selectedUser, setSelectedUser, leagueId}) => {

    const {t} = useTranslation(["common", "errors"]);
    const [{user}] = useAuth();

    const {data: users, error} = useQuery<User[], Error>({
        queryKey: ["getUsers", leagueId],
        queryFn: () => getUsers(leagueId, user?.token)
    });

    if (error) {
        return (
            <Flashbar
                items={[{
                    header: t("errors:usersLoad"),
                    type: "error",
                    content: t("common:errors.tryReload"),
                    dismissible: false
                }]}
            />
        );
    }

    if (!users) {
        return <Spinner size="big"/>;
    }

    const options = users.map(({uid, name, email}) => ({value: uid, label: `${name} (${email})`}));

    return (
        <Select
            options={options}
            selectedOption={options.find(({value}) => value === selectedUser?.uid) ?? null}
            onChange={({detail}) => setSelectedUser(users.find(({uid}) => uid === detail.selectedOption.value))}
            selectedAriaLabel={t("common:common.selected")}
        />
    );
};

export default UsersSelect;
