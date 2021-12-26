import React from "react";
import {render, screen} from "@testing-library/react";
import HomePage from "src/pages/HomePage";

test("renders home page", () => {
    render(<HomePage/>);
    const element = screen.getByText(/Before/i);
    expect(element).toBeInTheDocument();
});
