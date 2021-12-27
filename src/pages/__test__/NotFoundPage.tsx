import React from "react";
import {render, screen} from "@testing-library/react";
import NotFoundPage from "src/pages/NotFoundPage";

test("renders no such page component", () => {
    render(<NotFoundPage/>);
    const returnLink = screen.getByText(/Volver a inicio/i);
    expect(returnLink).toBeInTheDocument();
});
