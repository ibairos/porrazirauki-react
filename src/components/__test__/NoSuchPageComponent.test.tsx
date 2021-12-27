import React from "react";
import {render, screen} from "@testing-library/react";
import NoSuchPageComponent from "src/components/NoSuchPageComponent";

test("renders no such page component", () => {
    render(<NoSuchPageComponent/>);
    const returnLink = screen.getByText(/Volver a inicio/i);
    expect(returnLink).toBeInTheDocument();
});
