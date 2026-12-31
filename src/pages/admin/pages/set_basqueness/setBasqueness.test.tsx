/** Marking who is Basque, which decides the points of the first Basque rider. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {fetchApiClient} from "common/fetchApiClient";
import {AuthProvider} from "hooks/useAuth";
import SetBasquenessPage from "pages/admin/pages/set_basqueness/SetBasquenessPage";
import getAllRiders from "api/getAllRiders";
import setRidersCountry from "api/setRidersCountry";
import "i18n";

vi.mock("api/getAllRiders");
vi.mock("api/setRidersCountry");
vi.mock("common/fetchApiClient");

const mocked = (fn: unknown) => fn as Mock;

const table = () => {
    const found = createWrapper().findTable();
    if (!found) {
        throw new Error("There is no table.");
    }
    return found;
};
/** The rider and the country of each row. */
const rows = () => table().findRows().map((row, index) => [
    table().findBodyCell(index + 1, 1)?.getElement().textContent,
    row.findSelect()?.findTrigger().getElement().textContent
]);
const setCountry = (row: number, country: string) => {
    const select = table().findRows()[row].findSelect();
    act(() => select?.openDropdown());
    act(() => select?.selectOptionByValue(country, {expandToViewport: true}));
};
const submit = () => screen.getByRole("button", {name: "Guardar"});

const open = async () => {
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter><SetBasquenessPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
    await screen.findByText("New Spaniard");
};

beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocked(getAllRiders).mockResolvedValue([
        {riderId: 6, name: "New Spaniard", country: "Spain"},
        {riderId: 5, name: "Somebody Italian", country: "Italy"},
        {riderId: 4, name: "Known Basque", country: "Basque Country"},
        {riderId: 3, name: "Some Frenchman", country: "France"},
        {riderId: 2, name: "Old Spaniard", country: "Spain"}
    ]);
    mocked(setRidersCountry).mockReset().mockResolvedValue(undefined);
});

test("it asks for every rider, also those who haven't been in a race yet", async () => {
    const get = vi.fn().mockResolvedValue({data: []});
    mocked(fetchApiClient).mockReturnValue({get});
    const {default: realGetAllRiders} = await vi.importActual<{default: typeof getAllRiders}>("api/getAllRiders");
    await realGetAllRiders("token");
    expect(get).toHaveBeenCalledWith(expect.stringMatching(/\/rider_entities$/));
});

test("it lists who may be Basque: first the Spanish, the newest of them on top", async () => {
    await open();
    expect(rows()).toEqual([
        ["New Spaniard", "España"], ["Old Spaniard", "España"], ["Some Frenchman", "Francia"], ["Known Basque", "País Vasco"]
    ]);
    expect(submit()).toBeDisabled();
});

test("it saves only what has changed, as many times as needed", async () => {
    await open();
    setCountry(1, "Basque Country");
    // Still where it was, to see what has been marked.
    expect(rows()[1]).toEqual(["Old Spaniard", "País Vasco"]);
    await userEvent.click(submit());
    expect(await screen.findByText("Vasquismo actualizado correctamente")).toBeInTheDocument();
    expect(mocked(setRidersCountry).mock.calls[0][0]).toEqual([{riderId: 2, name: "Old Spaniard", country: "Basque Country"}]);
    expect(rows().filter(([, country]) => country === "País Vasco").map(([rider]) => rider).sort())
        .toEqual(["Known Basque", "Old Spaniard"]);
    expect(submit()).toBeDisabled();

    setCountry(0, "Basque Country");
    await userEvent.click(submit());
    await waitFor(() => expect(setRidersCountry).toHaveBeenCalledTimes(2));
    expect(mocked(setRidersCountry).mock.calls[1][0]).toEqual([{riderId: 6, name: "New Spaniard", country: "Basque Country"}]);
});

test("what is changed while saving isn't lost", async () => {
    let finish: () => void = () => undefined;
    mocked(setRidersCountry).mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));
    await open();
    setCountry(0, "Basque Country");
    await userEvent.click(submit());
    await waitFor(() => expect(setRidersCountry).toHaveBeenCalled());
    setCountry(1, "Basque Country");
    setCountry(2, "Basque Country");
    setCountry(0, "France");  // second thoughts about the one being saved
    finish();
    expect(await screen.findByText("Vasquismo actualizado correctamente")).toBeInTheDocument();

    await waitFor(() => expect(submit()).toBeEnabled());
    await userEvent.click(submit());
    await waitFor(() => expect(setRidersCountry).toHaveBeenCalledTimes(2));
    const sent: {riderId: number, country: string}[] = mocked(setRidersCountry).mock.calls[1][0];
    expect(sent.map(({riderId, country}) => [riderId, country]).sort()).toEqual([
        [2, "Basque Country"], [3, "Basque Country"], [6, "France"]
    ]);
});

test("if saving fails the changes stay, to try again", async () => {
    mocked(setRidersCountry).mockRejectedValueOnce(new Error("Network Error"));
    await open();
    setCountry(0, "Basque Country");
    await userEvent.click(submit());
    expect(await screen.findByText("Error al actualizar el vasquismo")).toBeInTheDocument();
    expect(rows()[0]).toEqual(["New Spaniard", "País Vasco"]);
    await waitFor(() => expect(submit()).toBeEnabled());
});

test.each([
    ["by name", "french", [["Some Frenchman", "Francia"]]],
    ["by the name of the country that is seen", "pais vasco", [["Known Basque", "País Vasco"]]],
    ["not by the one that is saved", "basque country", []]
])("a rider is found among hundreds %s", async (_, written, found) => {
    await open();
    act(() => table().findTextFilter()?.findInput().setInputValue(written));
    expect(rows()).toEqual(found);
});
