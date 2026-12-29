/** The photos of the riders live in other sites, which can take them down. */
import {fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Rider from "model/Rider";
import RiderPopover from "components/RiderPopover";
import "i18n";

const COMMONS = "https://commons.wikimedia.org/wiki/";

const riderWith = (img: string) => ({name: "Tadej POGAČAR", team: "UAE", value: 40, img}) as Rider;
const open = () => userEvent.click(screen.getByRole("button", {name: /POGAČAR/}));

test("a photo that doesn't load is left out, but the next one is tried", async () => {
    const {rerender} = render(<RiderPopover rider={riderWith("https://site/gone.jpg")}/>);
    await open();
    fireEvent.error(screen.getByRole("img", {name: "Tadej POGAČAR"}));
    expect(screen.queryByRole("img", {name: "Tadej POGAČAR"})).not.toBeInTheDocument();
    expect(screen.getByText("UAE")).toBeInTheDocument();

    rerender(<RiderPopover rider={riderWith("https://site/new.jpg")}/>);
    expect(screen.getByRole("img", {name: "Tadej POGAČAR"})).toHaveAttribute("src", "https://site/new.jpg");
});

test("a photo of Wikimedia Commons opens the page with its author", async () => {
    render(<RiderPopover rider={riderWith(`${COMMONS}Special:FilePath/Tadej%20P.jpg?width=120`)}/>);
    await open();
    expect(screen.getByRole("link", {name: "Tadej POGAČAR"})).toHaveAttribute("href", `${COMMONS}File:Tadej%20P.jpg`);
});
