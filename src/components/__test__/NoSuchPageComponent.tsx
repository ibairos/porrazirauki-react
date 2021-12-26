import React from "react";
import {render, screen} from "@testing-library/react";
import NoSuchPageComponent from "src/components/NoSuchPageComponent";

test("renders no such page component", () => {
    render(<NoSuchPageComponent/>);
    const returnLink = screen.getByText(/Return home/i);
    expect(returnLink).toBeInTheDocument();
});
