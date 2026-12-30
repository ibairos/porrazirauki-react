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
    const [enabled, setEnabled] = useState(true);
    const [message, setMessage] = useState<FlashbarProps.MessageDefinition>();
    return (
        <>
            {message && <SubmitFlashbar submitMessage={message} setSubmitMessage={setMessage}/>}
            <AddPointsButton
                competition={{code: "tour", name: "Tour"} as Competition}
                stage={5}
                isTTT={false}
                useAlternateSource={false}
                buttonEnabled={enabled}
                setButtonEnabled={setEnabled}
                setSubmitMessage={setMessage}
            />
        </>
    );
};

const asUsual: PointsReport = {notInCompetition: [], combative: [], withoutCombative: []};

const button = () => screen.getByRole("button", {name: "Submit"});
const byHand = () => screen.queryByRole("link", {name: "Set by hand"});

const open = () => render(
    <AuthProvider>
        <QueryClientProvider client={createQueryClient()}><Page/></QueryClientProvider>
    </AuthProvider>
);

test("a refusal says why, and trying again can work", async () => {
    open();
    (addPoints as Mock).mockRejectedValueOnce(
        {response: {status: 502, data: {description: "150 of the 176 riders: it isn't over yet"}}});
    await userEvent.click(button());
    expect(await screen.findByText("150 of the 176 riders: it isn't over yet")).toBeInTheDocument();
    expect(button()).toBeEnabled();

    (addPoints as Mock).mockResolvedValueOnce(asUsual);
    await userEvent.click(button());
    expect(await screen.findByText("Points added correctly")).toBeInTheDocument();
    expect(screen.queryByText(/isn't over yet|Points for nobody|combative/)).not.toBeInTheDocument();
    expect(byHand()).not.toBeInTheDocument();
    await waitFor(() => expect(button()).toBeDisabled());
});

test("it names the riders whose points are for nobody", async () => {
    open();
    (addPoints as Mock).mockResolvedValueOnce({...asUsual, notInCompetition: ["Tom VAN ASBROECK", "Late REPLACEMENT"]});
    await userEvent.click(button());
    expect(await screen.findByText("Points added correctly")).toBeInTheDocument();
    expect(screen.getByText(/aren't in the competition: Tom VAN ASBROECK, Late REPLACEMENT\./)).toBeInTheDocument();
});

test("it says who the most combative riders are, and the stages without one", async () => {
    open();
    (addPoints as Mock).mockResolvedValueOnce({
        notInCompetition: [],
        combative: [{stage: 4, rider: "Joan BOU"}, {stage: 5, rider: "Ben HEALY"}],
        withoutCombative: [{stage: 1, name: null}, {stage: 2, name: "Someone ELSE"}, {stage: 3, name: null}]
    });
    await userEvent.click(button());
    expect(await screen.findByText(/Most combative: Joan BOU \(stage 4\), Ben HEALY \(stage 5\)\./)).toBeInTheDocument();
    expect(screen.getByText(/The most combative of stage 2, Someone ELSE, isn't in the competition\./)).toBeInTheDocument();
    expect(screen.getByText(/No most combative rider yet in stage 1, 3\./)).toBeInTheDocument();
    expect(byHand()).toHaveAttribute("href", "/admin/set_combative?competition=tour");
    expect(screen.queryByText(/Points for nobody/)).not.toBeInTheDocument();
});

test.each([
    ["the API is down", {response: {status: 502, data: "<html>Bad Gateway</html>"}}],
    ["there is no connection", new Error("Network Error")]
])("without a reason, as when %s, it says what to do", async (_, error) => {
    open();
    (addPoints as Mock).mockRejectedValueOnce(error);
    await userEvent.click(button());
    expect(await screen.findByText("Try to refresh the page.")).toBeInTheDocument();
});
