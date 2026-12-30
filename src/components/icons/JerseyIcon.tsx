import React from "react";
import Icon from "@cloudscape-design/components/icon";


export type Jersey = "leader" | "green" | "mountain";
/** The most important one first. */
export const JERSEYS: Jersey[] = ["leader", "green", "mountain"];

interface Colors {
    cloth: string;
    dots?: string;
}

/** By the code of the race, without the year. The other races have those of the Tour. */
const COLORS: Record<string, Record<Jersey, Colors>> = {
    tour_de_france: {leader: {cloth: "#ffd500"}, green: {cloth: "#1f9d3a"}, mountain: {cloth: "#ffffff", dots: "#e2001a"}},
    giro_d_italia: {leader: {cloth: "#f7a8c9"}, green: {cloth: "#a3297f"}, mountain: {cloth: "#1f6fc4"}},
    vuelta_a_espana: {leader: {cloth: "#e2001a"}, green: {cloth: "#1f9d3a"}, mountain: {cloth: "#ffffff", dots: "#1f6fc4"}}
};

const DOTS = [[8, 6], [6, 9], [10, 9], [8, 12]];

interface JerseyIconProps {
    jersey: Jersey;
    /** Of the competition whose jersey it is. */
    competitionCode?: string;
    /** For when there is no text next to it. */
    ariaLabel?: string;
}

const JerseyIcon: React.FC<JerseyIconProps> = ({jersey, competitionCode = "", ariaLabel}) => {
    const race = Object.keys(COLORS).find(code => competitionCode.startsWith(code)) ?? "tour_de_france";
    const {cloth, dots} = COLORS[race][jersey];
    return (
        <Icon
            ariaLabel={ariaLabel}
            svg={
                // Without the span, Cloudscape would paint it all in the colour of the text.
                <span>
                    <svg viewBox="0 0 16 16" width="16" height="16" focusable="false" aria-hidden>
                        <path
                            d="M5.5 1.5 1 4l1.5 3.5L4 7v7.5h8V7l1.5.5L15 4l-4.5-2.5a2.5 2.5 0 0 1-5 0Z"
                            fill={cloth}
                            stroke="#7d8998"
                            strokeLinejoin="round"
                        />
                        {dots && DOTS.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.1" fill={dots} />)}
                    </svg>
                </span>
            }
        />
    );
};

export default JerseyIcon;
