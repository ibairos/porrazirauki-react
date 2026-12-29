/**
 * Scoring too early is normal: riders are still arriving, or one of them has a
 * new spelling. The admin has to see which, and be able to try again.
 */
import React, {useState} from "react";
import type {Mock} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClient, QueryClientProvider} from "react-query";
import {FlashbarProps} from "@cloudscape-design/components/flashbar";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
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

const button = () => screen.getByRole("button", {name: "Submit"});

const open = () => {
    // react-query prints the errors of the mutations.
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
        <AuthProvider>
            <QueryClientProvider client={new QueryClient()}><Page/></QueryClientProvider>
        </AuthProvider>
    );
};

test("a refusal says why, and trying again can work", async () => {
    open();
    (addPoints as Mock).mockRejectedValueOnce(
        {response: {status: 502, data: {description: "150 of the 176 riders: it isn't over yet"}}});
    await userEvent.click(button());
    expect(await screen.findByText("150 of the 176 riders: it isn't over yet")).toBeInTheDocument();
    expect(button()).toBeEnabled();

    (addPoints as Mock).mockResolvedValueOnce([]);
    await userEvent.click(button());
    expect(await screen.findByText("Points added correctly")).toBeInTheDocument();
    expect(screen.queryByText(/isn't over yet|Points for nobody/)).not.toBeInTheDocument();
    await waitFor(() => expect(button()).toBeDisabled());
});

test("it names the riders whose points are for nobody", async () => {
    open();
    (addPoints as Mock).mockResolvedValueOnce(["Tom VAN ASBROECK", "Late REPLACEMENT"]);
    await userEvent.click(button());
    expect(await screen.findByText("Points added correctly")).toBeInTheDocument();
    expect(screen.getByText(/aren't in the competition: Tom VAN ASBROECK, Late REPLACEMENT\./)).toBeInTheDocument();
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
