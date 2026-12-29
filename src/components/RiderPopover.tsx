import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import Box from "@cloudscape-design/components/box";
import Popover from "@cloudscape-design/components/popover";
import Rider from "model/Rider";
import FlagIcon from "components/icons/FlagIcon";
import KeyValueItem from "components/KeyValueItem";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { Link } from "@cloudscape-design/components";
import StarIcon from "./icons/StarIcon";


interface RiderPopoverProps {
    rider: Rider;
}

/** The page of a Wikimedia Commons photo, which names its author and license. */
const creditsOf = (img: string) => {
    const file = img.match(/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?]+)/);
    return file ? `https://commons.wikimedia.org/wiki/File:${file[1]}` : undefined;
};

const RiderPopover: React.FC<RiderPopoverProps> = (props) => {

    const {t} = useTranslation("common");
    const rider = props.rider;
    // The photos live in other sites, which can take them down.
    const [brokenImg, setBrokenImg] = useState<string>();
    const img = rider.img !== brokenImg ? rider.img : undefined;
    const photo = img && (
        <img
            style={{ width: "60px", resize: "inline", flex: 1 }}
            src={img}
            alt={rider.name}
            onError={() => setBrokenImg(img)}
        />
    );
    const credits = img && creditsOf(img);

    return (
        <Popover
            position="top"
            size="large"
            triggerType="text"
            content={
                <SpaceBetween direction={"vertical"} size={"s"}>
                    <SpaceBetween direction="horizontal" size="s">
                        <Box variant="strong">{rider.name}</Box>
                        <Link
                            external
                            externalIconAriaLabel={t("common.opensInNewTab")}
                            href={rider.link}
                        />
                    </SpaceBetween>

                    <SpaceBetween direction="horizontal" size="s">
                        {credits ? <Link href={credits} target="_blank">{photo}</Link> : photo}
                        <SpaceBetween size={"xxs"} direction={"vertical"}>
                            <KeyValueItem keyItem={t("riderPopover.team")} valueItem={<Box>{rider.team}</Box>} />
                            {rider.country && (
                                <KeyValueItem keyItem={t("riderPopover.country")} valueItem={<FlagIcon country={rider.country} />} />
                            )}
                        </SpaceBetween>
                    </SpaceBetween>
                </SpaceBetween>
            }
        >
            <Box variant="span">{rider.ideal ? <StarIcon /> : null} {rider.name}</Box>
        </Popover>
    );
};

export default RiderPopover;
