/**
 * Scoring too early is normal: riders are still arriving, or one of them has a
 * new spelling. The admin has to see which, and be able to try again.
 */
import React, {useState} from "react";
import type {Mock} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {createQueryClient} from "common/queryClient";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import PointsReport from "model/admin/PointsReport";
import SubmitFlashbar from "components/SubmitFlashbar";
import AddPointsButton from "pages/admin/pages/add_points/components/AddPointsButton";
import addPoints from "api/addPoints";
import "i18n";

vi.mock("api/addPoints");

const Page: React.FC = () => {
    const [isDone, setIsDone] = useState(false);
    const [message, setMessage] = useState<FlashbarProps.MessageDefinition>();
    return (
        <>
            {message && <SubmitFlashbar submitMessage={message} setSubmitMessage={setMessage}/>}
            <AddPointsButton
                competition={{code: "tour", name: "Tour", year: 2027} as Competition}
                stage={5}
                isTTT={false}
                useAlternateSource={false}
                isDone={isDone}
                onDone={() => setIsDone(true)}
                setSubmitMessage={setMessage}
            />
        </>
    );
};

const asUsual: PointsReport = {notInCompetition: [], combative: [], withoutCombative: []};

const button = () => screen.getByRole("button", {name: "Añadir puntos"});
const byHand = () => screen.queryByRole("link", {name: "Ponerlo a mano"});

const open = () => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}><Page/></QueryClientProvider>
    </AuthProvider>
);

test("a refusal says why, and trying again can work", async () => {
    open();
    (addPoints as Mock).mockRejectedValueOnce(
        {response: {status: 502, data: {code: "INCOMPLETE_RESULTS", description: "150 of the 176 riders: it isn't over yet"}}});
    await userEvent.click(button());
    expect(await screen.findByText("150 of the 176 riders: it isn't over yet")).toBeInTheDocument();
    expect(screen.getByText(/No se han podido leer todos los resultados, y no se ha guardado nada\./)).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(button()).toBeEnabled();

    (addPoints as Mock).mockResolvedValueOnce(asUsual);
    await userEvent.click(button());
    expect(await screen.findByText("Puntos añadidos correctamente")).toBeInTheDocument();
    expect(screen.getByText("Tour 2027: Etapa 5")).toBeInTheDocument();
    expect(screen.queryByText(/isn't over yet|Puntos para nadie|combativo/)).not.toBeInTheDocument();
    expect(byHand()).not.toBeInTheDocument();
    await waitFor(() => expect(button()).toBeDisabled());
});

test("a rider that isn't known is named, and it leads to where that is solved", async () => {
    open();
    (addPoints as Mock).mockRejectedValueOnce(
        {response: {status: 428, data: {code: "RIDER_NOT_FOUND", description: "Rider not found: T. Pogacar"}}});
    await userEvent.click(button());
    expect(await screen.findByText("Rider not found: T. Pogacar")).toBeInTheDocument();
    expect(screen.getByText(/No se reconoce el nombre de un ciclista, y no se ha guardado nada\./)).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Añadir sinónimo de ciclista"})).toHaveAttribute("href", "/admin/add_rider_synonym");
    expect(button()).toBeEnabled();
});

test("it names the riders whose points are for nobody", async () => {
    open();
    (addPoints as Mock).mockResolvedValueOnce({...asUsual, notInCompetition: ["Tom VAN ASBROECK", "Late REPLACEMENT"]});
    await userEvent.click(button());
    expect(await screen.findByText("Puntos añadidos correctamente")).toBeInTheDocument();
    expect(screen.getByText(/no están en la competición: Tom VAN ASBROECK, Late REPLACEMENT\./)).toBeInTheDocument();
});

test("it says who the most combative riders are, and the stages without one", async () => {
    open();
    (addPoints as Mock).mockResolvedValueOnce({
        notInCompetition: [],
        combative: [{stage: 4, rider: "Joan BOU"}, {stage: 5, rider: "Ben HEALY"}],
        withoutCombative: [{stage: 1, name: null}, {stage: 2, name: "Someone ELSE"}, {stage: 3, name: null}]
    });
    await userEvent.click(button());
    expect(await screen.findByText(/Más combativo: Joan BOU \(etapa 4\), Ben HEALY \(etapa 5\)\./)).toBeInTheDocument();
    expect(screen.getByText(/El más combativo de la etapa 2, Someone ELSE, no está en la competición\./)).toBeInTheDocument();
    expect(screen.getByText(/Todavía sin más combativo: etapas 1, 3\./)).toBeInTheDocument();
    expect(byHand()).toHaveAttribute("href", "/admin/set_combative?competition=tour");
    expect(screen.queryByText(/Puntos para nadie/)).not.toBeInTheDocument();
});

test.each([
    ["the API is down", {response: {status: 502, data: "<html>Bad Gateway</html>"}}],
    ["there is no connection", new Error("Network Error")]
])("without a reason, as when %s, it says what to do", async (_, error) => {
    open();
    (addPoints as Mock).mockRejectedValueOnce(error);
    await userEvent.click(button());
    expect(await screen.findByText("Prueba a intentarlo de nuevo.")).toBeInTheDocument();
});
