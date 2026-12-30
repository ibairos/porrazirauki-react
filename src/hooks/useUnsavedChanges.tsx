import {ReactNode, useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Modal from "@cloudscape-design/components/modal";
import SpaceBetween from "@cloudscape-design/components/space-between";


interface UnsavedChanges {
    /** Does it, but asks first if something would be lost. */
    askFirst: (action: () => void) => void;
    /** Where it's asked. For the page to show. */
    unsavedModal: ReactNode;
}

/** The link that a click follows in this same tab, if any. */
const getFollowedLink = (event: MouseEvent): HTMLAnchorElement | null => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !["", "_self"].includes(link?.target ?? "");
    return opensElsewhere ? null : link;
};

/** Asks before something that isn't saved is lost, when the user follows a link, closes the page or does what `askFirst` is given. */
const useUnsavedChanges = (isUnsaved: boolean): UnsavedChanges => {

    const {t} = useTranslation("common");
    const [asked, setAsked] = useState<{action: () => void}>();

    useEffect(() => {
        if (!isUnsaved) {
            return;
        }
        // The browser asks by itself, in its own words. Safari doesn't on a
        // phone: that's why the links are also stopped here.
        const onLeave = (event: BeforeUnloadEvent) => event.preventDefault();
        const onClick = (event: MouseEvent) => {
            const link = getFollowedLink(event);
            if (link) {
                event.preventDefault();
                event.stopPropagation();
                setAsked({action: () => {
                    window.removeEventListener("beforeunload", onLeave);
                    window.location.assign(link.href);
                }});
            }
        };
        window.addEventListener("beforeunload", onLeave);
        // Before the link itself hears of the click.
        document.addEventListener("click", onClick, true);
        return () => {
            window.removeEventListener("beforeunload", onLeave);
            document.removeEventListener("click", onClick, true);
        };
    }, [isUnsaved]);

    const stay = () => setAsked(undefined);
    const goOn = () => {
        setAsked(undefined);
        asked?.action();
    };

    return {
        askFirst: action => isUnsaved ? setAsked({action}) : action(),
        unsavedModal: asked && (
            <Modal
                visible
                onDismiss={stay}
                closeAriaLabel={t("buttons.close")}
                header={t("unsaved.title")}
                footer={
                    <Box float="right">
                        <SpaceBetween direction="horizontal" size="xs">
                            <Button variant="link" onClick={goOn}>{t("unsaved.goOn")}</Button>
                            <Button variant="primary" onClick={stay}>{t("unsaved.stay")}</Button>
                        </SpaceBetween>
                    </Box>
                }
            >
                {t("unsaved.text")}
            </Modal>
        )
    };
};

export default useUnsavedChanges;
