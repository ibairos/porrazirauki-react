/** Signing in, creating an account and changing a forgotten password. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, createEvent, fireEvent, render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    updateProfile
} from "firebase/auth";
import {QueryClient, QueryClientProvider} from "react-query";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import getMemberships from "api/getMemberships";
import signIn from "api/signIn";
import UnauthorizedError from "api/errors/UnauthorizedError";
import {AuthProvider} from "hooks/useAuth";
import AuthPage from "pages/auth/AuthPage";
import {firebaseAuth} from "repository/firebaseUtils";
import i18n, {SUPPORTED_LANGUAGES} from "i18n";
import es from "i18n/resources/es/auth.json";

vi.mock("api/getMemberships");
vi.mock("api/signIn");
vi.mock("repository/firebaseUtils", () => ({firebaseAuth: {}}));
vi.mock("firebase/auth", () => ({
    createUserWithEmailAndPassword: vi.fn(),
    sendPasswordResetEmail: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signInWithPopup: vi.fn(),
    updateProfile: vi.fn(),
    GoogleAuthProvider: class { static PROVIDER_ID = "google.com"; },
    EmailAuthProvider: class { static PROVIDER_ID = "password"; }
}));

const mocked = (fn: unknown) => fn as Mock;

const zirauki = {leagueId: 1, name: "Zirauki"};
const firebaseUser = (displayName: string | null = "Ane") => ({
    uid: "ane", displayName, email: "ane@example.com", photoURL: null, getIdToken: async () => "ane-token"
});
const refuse = (fn: unknown, code: string) => mocked(fn).mockRejectedValue(Object.assign(new Error(code), {code}));
const savedAuth = () => JSON.parse(window.localStorage.getItem("auth") || "{}");

// As in App.tsx: an ended session is explained by a boundary, except here.
const newClient = () => new QueryClient({
    defaultOptions: {mutations: {useErrorBoundary: error => error instanceof UnauthorizedError}}
});

const open = () => render(
    <AuthProvider>
        <QueryClientProvider client={newClient()}>
            <MemoryRouter initialEntries={["/auth"]}>
                <Routes>
                    <Route path="/auth" element={<AuthPage/>}/>
                    <Route path="/" element={<>the home page</>}/>
                    <Route path="/leagues" element={<>the leagues page</>}/>
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    </AuthProvider>
);

const type = async (label: string, text: string) => {
    await userEvent.clear(screen.getByLabelText(label));
    await userEvent.type(screen.getByLabelText(label), text);
};
const press = (name: string) => userEvent.click(screen.getByRole("button", {name}));
const formError = () => createWrapper().findForm()?.findError()?.getElement().textContent;
const fieldErrors = () => createWrapper().findAllFormFields().map(field => field.findError()?.getElement().textContent ?? null);

beforeEach(async () => {
    window.localStorage.clear();
    await i18n.changeLanguage("es");
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocked(signIn).mockImplementation(async user => user);
    mocked(getMemberships).mockResolvedValue([zirauki]);
    mocked(updateProfile).mockImplementation(async (user, {displayName}) => { user.displayName = displayName; });
});

test("with Google", async () => {
    mocked(signInWithPopup).mockResolvedValue({user: firebaseUser()});
    open();
    await press("Continuar con Google");

    await screen.findByText("the home page");
    const user = {uid: "ane", name: "Ane", email: "ane@example.com", photoUrl: "", token: "ane-token", method: "google.com"};
    expect(mocked(signIn).mock.calls).toEqual([[user, "ane-token"]]);
    expect(savedAuth()).toEqual({user: {...user, leagues: [zirauki]}, league: zirauki, isSignedIn: true, isAdmin: false});
    expect(getMemberships).toHaveBeenCalledTimes(1);
});

test("someone who is already in goes home", async () => {
    window.localStorage.setItem("auth", JSON.stringify({isSignedIn: true, user: {uid: "ane", leagues: [zirauki]}, league: zirauki}));
    open();
    expect(screen.getByText("the home page")).toBeInTheDocument();
    await act(async () => { await Promise.resolve(); });
    expect(getMemberships).not.toHaveBeenCalled();
});

test("with an email and a password", async () => {
    mocked(signInWithEmailAndPassword).mockResolvedValue({user: firebaseUser()});
    open();
    await type("Email", "ane@example.com");
    await type("Contraseña", "secret{Enter}");

    await screen.findByText("the home page");
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(firebaseAuth, "ane@example.com", "secret");
    expect(mocked(signIn).mock.calls[0][0]).toMatchObject({uid: "ane", method: "password", token: "ane-token"});
});

test("creating an account, with the name that the rest will see", async () => {
    mocked(createUserWithEmailAndPassword).mockResolvedValue({user: firebaseUser(null)});
    mocked(getMemberships).mockResolvedValue([]);
    open();
    await userEvent.click(screen.getByText("Créala"));
    await type("Nombre", " Ane Zirauki ");
    await type("Email", "ane@example.com");
    await type("Contraseña", "secret");
    await press("Crear cuenta");

    await screen.findByText("the leagues page");
    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(firebaseAuth, "ane@example.com", "secret");
    expect(mocked(signIn).mock.calls[0][0]).toMatchObject({name: "Ane Zirauki", method: "password"});
});

test("it's sent once, and by the page itself", async () => {
    let answer: (credential: object) => void = () => undefined;
    mocked(signInWithEmailAndPassword).mockReturnValue(new Promise(resolve => { answer = resolve; }));
    open();
    await type("Email", "ane@example.com");
    await type("Contraseña", "secret");
    const form = screen.getByLabelText("Email").closest("form")!;
    const submit = createEvent.submit(form);
    fireEvent(form, submit);
    fireEvent.submit(form);

    expect(submit.defaultPrevented).toBe(true);
    expect(signInWithEmailAndPassword).toHaveBeenCalledTimes(1);
    answer({user: firebaseUser()});
    await screen.findByText("the home page");
});

test("password managers know when to fill in a password and when to create one", async () => {
    open();
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("autocomplete", "current-password");
    await userEvent.click(screen.getByText("Créala"));
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("autocomplete", "new-password");
});

test("a forgotten password, with the email that was already typed", async () => {
    open();
    await type("Email", "ane@example.com");
    await userEvent.click(screen.getByText("He olvidado la contraseña"));
    expect(screen.queryByLabelText("Contraseña")).not.toBeInTheDocument();
    expect(screen.queryByText("Continuar con Google")).not.toBeInTheDocument();
    await press("Enviar email");

    await screen.findByText(/Te hemos enviado un email a ane@example.com/);
    expect(sendPasswordResetEmail).toHaveBeenCalledWith(firebaseAuth, "ane@example.com");
    expect(signIn).not.toHaveBeenCalled();

    await userEvent.click(screen.getByText("Volver a iniciar sesión"));
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.queryByText(/Te hemos enviado/)).not.toBeInTheDocument();
});

test("what is missing is said before asking Firebase", async () => {
    open();
    await press("Entrar");
    expect(fieldErrors()).toEqual([es.errors.invalidEmail, es.errors.missingPassword]);

    await userEvent.click(screen.getByText("Créala"));
    expect(fieldErrors()).toEqual([null, null, null]);
    await type("Email", "ane@example");
    await type("Contraseña", "short");
    await press("Crear cuenta");
    expect(fieldErrors()).toEqual([es.errors.missingName, es.errors.invalidEmail, es.errors.weak]);
    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
});

test.each([
    ["auth/wrong-password", es.errors.wrong],
    ["auth/invalid-credential", es.errors.wrong],
    ["auth/user-not-found", es.errors.notFound],
    ["auth/too-many-requests", es.errors.tooMany],
    ["auth/network-request-failed", es.errors.network],
    ["auth/something-new", es.errors.unknown]
])("a refused password: %s", async (code, text) => {
    refuse(signInWithEmailAndPassword, code);
    open();
    await type("Email", "ane@example.com");
    await type("Contraseña", "secret");
    await press("Entrar");
    await waitFor(() => expect(formError()).toBe(text));

    // It can be tried again, with what was typed.
    mocked(signInWithEmailAndPassword).mockResolvedValue({user: firebaseUser()});
    await press("Entrar");
    await screen.findByText("the home page");
});

test("an account that already exists", async () => {
    refuse(createUserWithEmailAndPassword, "auth/email-already-in-use");
    open();
    await userEvent.click(screen.getByText("Créala"));
    await type("Nombre", "Ane");
    await type("Email", "ane@example.com");
    await type("Contraseña", "secret");
    await press("Crear cuenta");
    await waitFor(() => expect(formError()).toBe(es.errors.inUse));

    await userEvent.click(screen.getByText("Inicia sesión"));
    expect(formError()).toBeUndefined();
    expect(screen.getByLabelText("Email")).toHaveValue("ane@example.com");
});

test.each([
    ["auth/popup-blocked", es.errors.popupBlocked],
    ["auth/popup-closed-by-user", undefined],
    ["auth/cancelled-popup-request", undefined]
])("Google's window: %s", async (code, text) => {
    refuse(signInWithPopup, code);
    open();
    await press("Continuar con Google");
    await waitFor(() => expect(signInWithPopup).toHaveBeenCalled());
    await waitFor(() => expect(formError()).toBe(text));
    expect(signIn).not.toHaveBeenCalled();
    expect(screen.getByRole("button", {name: "Continuar con Google"})).toBeEnabled();
});

test("our API refuses it: it's said, and nobody is signed in", async () => {
    mocked(signInWithEmailAndPassword).mockResolvedValue({user: firebaseUser()});
    mocked(signIn).mockRejectedValue(new UnauthorizedError());
    open();
    await type("Email", "ane@example.com");
    await type("Contraseña", "secret");
    await press("Entrar");

    await screen.findByText("Error al iniciar sesión");
    expect(savedAuth().isSignedIn).toBeFalsy();
    expect(getMemberships).not.toHaveBeenCalled();

    // The second time it's slow: the old error is gone in the meantime.
    mocked(signIn).mockReturnValue(new Promise(() => undefined));
    await press("Entrar");
    await screen.findByText("Iniciando sesión...");
    expect(screen.queryByText("Error al iniciar sesión")).not.toBeInTheDocument();
});

test("the leagues can't be loaded: it's said, and they aren't asked for again and again", async () => {
    mocked(signInWithPopup).mockResolvedValue({user: firebaseUser()});
    mocked(getMemberships).mockRejectedValue(new Error("offline"));
    open();
    await press("Continuar con Google");

    await screen.findByText("Error al cargar las ligas a las que perteneces");
    expect(getMemberships).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
});

test("Google's window and the emails are in the player's language", async () => {
    await i18n.changeLanguage("eu");
    open();
    await userEvent.click(screen.getByText("Pasahitza ahaztu dut"));
    await type("Emaila", "ane@example.com");
    await press("Bidali emaila");
    await screen.findByText(/ane@example.com helbidera/);
    expect(firebaseAuth.languageCode).toBe("eu");
});

const keysOf = (texts: object, prefix = ""): string[] => Object.entries(texts).flatMap(([key, value]) =>
    typeof value === "string" ? [prefix + key] : keysOf(value, `${prefix}${key}.`));

test.each(SUPPORTED_LANGUAGES)("nothing is missing in %s", language => {
    const texts = i18n.getResourceBundle(language, "auth");
    expect(keysOf(texts)).toEqual(keysOf(es));
    expect(texts.reset.sent).toContain("{{email}}");
});
