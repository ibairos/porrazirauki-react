import React from "react";
import Icon from "@awsui/components-react/icon";
import {Box, SpaceBetween} from "@awsui/components-react";
import {COUNTRIES_MAP} from "common/const";


interface FlagIconProps {
    country: string;
}


const FlagIcon: React.FC<FlagIconProps> = (props) => {
    const countryCode = COUNTRIES_MAP.get(props.country);
    const url = `https://flagcdn.com/40x30/${countryCode}.png`;
    return (
        <Box variant={"span"}>
            <SpaceBetween size={"xxs"} direction={"horizontal"}>
                {!isBasque(countryCode) ? (
                    <Icon size={"normal"} url={url} alt={props.country}/>
                ) : (
                    <Icon
                        size={"normal"}
                        svg={"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAA3NCSVQICAjb4U/gAAAACXBIWXMAAAG7AAABuwE67OPiAAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAAASNQTFRF////ICAgHBwcGhoiGxsgGh0fGx0hGRwfGhwgGh0fGhwgGhwgGhwgGhwfGhwgGyAhGyEiGycjGygkHBwgHB4iHRwgHUErHhwgHkUtHkYtHkctHkcuHkguH1ExIGE2IiQoIm05Im06Im46Im86IxwhI30+JIdCJIlCJIpCJIpDJItDJY5EJZJFJxwhJygsNRwjNTc6PRwjPh0jPx0kQh0kQx0kTlBTcx0ofx0qgB0qgR0qhB4qhR4qhh4qix4rkZKTmR4snh4spKWnqaqrsh4uuR4vvb2+wB4wwx4wxB4wxh4wxx4w0dLS2h8y4B8z4R8z5B8z5h8z6B806R806h806uvr6x807B807R808fHx9PT1+Pj4+vr6+/v8/Pz8/v7+////JkxuqgAAAA50Uk5TAAgSRGhqhauwu8jR0vv4Xdg3AAACM0lEQVRYw+2WV0PbMBSFDZRZuIw0OMwyykrTFcIOLYVSZqB2nPZSd+j//4peWZEj7zTigYecp1jjO0e2oivD6Kqrp6K+gcGhDjQ40OdN7x2GjjXcaxg9IzA+vTgHkNv7HNIJwOnZ2SnASbhnLwcwtzg9DiM9Rj9MrJVKpdUpyO/bGJAF4DLmAljBdns/D1OrNGltAvqNUVgocRUpRPmyHcBlmeyL3qQFGDXGAObFEw9xYGcB7IOmPXnOA4wZtHjZsDUbDBEH4PazW9KQXgUBzisUSbStBEJEAZ79inCjJVfOPcBd/cj0mynE9lUS4Grbtycr86h+JwCI15VWzyTkD+04gH2Yh8mWT+Ua0QegEmJzRoYIArj9zKZijypAhGj2LzdDqADPftl34PYhANarpjqEQigAxZ7wZrWOUQDizY4/aomHuJeAe26/5LN3buSMEAAdHkIM3CgAfJAA+lHYkGCz6mASQIRojZUAldqyjwWgcxwIIQCK/bGDEUDNsn7wz2wJXdBmLay/JhUloMif1olXvrACqnkA0rtv+DEXd2I0l5AiAXj/k316EdO7y0i7WYCG6/6lcb/cqJgnN1END/DAOtbD4wAayRHbW0KK2nuJaWrrM9aCm+P/N5L2Vn7EP5Pu31nzQNE90jQPVd1jPa2w/Hn75ntGYUkvbexWPieVtoziyliotkeKa0Z5Z1+/YFp5z7xg/H75ykm7YDzXveI8071kaV/ztC+a+lfdrrp6CvoHki0v7Kk2HJAAAAAASUVORK5CYII="}
                        alt={props.country}
                    />
                )}
                {props.country}
            </SpaceBetween>
        </Box>
    );
};

const isBasque = (code: string | undefined): boolean => {
    return code === "eus";
}

export default FlagIcon;
