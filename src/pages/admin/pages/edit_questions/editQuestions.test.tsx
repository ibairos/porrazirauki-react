/** The questions of a race: changed until it starts, and answered one by one after it. */
import type {Mock} from "vitest";
import createWrapper from "@cloudscape-design/components/test-utils/dom";
import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {QueryClientProvider} from "@tanstack/react-query";
import {MemoryRouter} from "react-router-dom";
import {createQueryClient} from "common/queryClient";
import {AuthProvider} from "hooks/useAuth";
import Competition from "model/Competition";
import AdminQuestion from "model/admin/AdminQuestion";
import EditQuestionsPage from "pages/admin/pages/edit_questions/EditQuestionsPage";
import CompetitionStartedError from "api/errors/CompetitionStartedError";
import addQuestion from "api/addQuestion";
import copyQuestions from "api/copyQuestions";
import deleteQuestion from "api/deleteQuestion";
import editQuestion from "api/editQuestion";
import getAdminQuestions from "api/getAdminQuestions";
import getCompetitions from "api/getCompetitions";
import getNotifications from "api/getNotifications";
import selectAnswers from "api/selectAnswers";
import "i18n";

vi.mock("api/addQuestion");
vi.mock("api/copyQuestions");
vi.mock("api/deleteQuestion");
vi.mock("api/editQuestion");
vi.mock("api/getAdminQuestions");
vi.mock("api/getCompetitions");
vi.mock("api/getNotifications");
vi.mock("api/selectAnswers");

const mocked = (fn: unknown) => fn as Mock;

const race = {year: 2027, kind: "GRAND_TOUR", numberOfStages: 21, features: ["QUESTIONS"], hasQuestions: true};
const giro = {...race, code: "giro", name: "Giro", state: "NOT_STARTED", closesAt: 1} as Competition;
const vuelta = {...race, code: "vuelta", name: "Vuelta", state: "NOT_STARTED", closesAt: 2, hasQuestions: false} as Competition;
const tour = {...race, code: "tour", name: "Tour", state: "STARTED"} as Competition;
const oldGiro = {...race, code: "oldgiro", name: "Giro", year: 2026, state: "FINISHED"} as Competition;
const sanRemo = {...race, code: "sanremo", name: "San Remo", state: "NOT_STARTED", features: [], hasQuestions: false} as unknown as Competition;

const question = (questionId: number, text: string, timesAnswered: number, ...answers: string[]) => ({
    questionId, text, timesAnswered, state: "NOT_ANSWERED", answerId: null,
    answers: answers.map((answer, index) => ({answerId: questionId * 10 + index, text: answer, selected: false}))
}) as unknown as AdminQuestion;
const WINNER = question(1, "¿Ganador?", 5, "Ayuso", "Landa", "Roglič");
const SPRINTER = question(2, "¿Esprínter?", 0, "Milan", "Kooij");

/** The questions of each race. */
let saved: Record<string, AdminQuestion[]>;

const button = (name: string | RegExp) => screen.getByRole("button", {name});
const press = (name: string | RegExp) => userEvent.click(button(name));
const dialog = () => screen.queryByRole("dialog");
const inDialog = (name: string | RegExp) => within(dialog()!).getByRole("button", {name});
const field = (name: string) => within(dialog()!).getByRole("textbox", {name});
const write = (name: string, value: string) => fireEvent.change(field(name), {target: {value}});
const written = () => within(dialog()!).getAllByRole<HTMLInputElement>("textbox").map(({value}) => value);
const selectOf = (label: string) => (
    createWrapper().findAllFormFields().find(field => field.findLabel()?.getElement().textContent === label)!.findControl()!.findSelect()!
);
const shown = (label: string) => selectOf(label).findTrigger().getElement().textContent;
/** It opens the list, so never inside a waitFor. */
const options = (label: string) => {
    act(() => selectOf(label).openDropdown());
    const texts = selectOf(label).findDropdown().findOptions().map(option => option.getElement().textContent);
    act(() => selectOf(label).closeDropdown());
    return texts;
};
const choose = (label: string, value: string) => {
    act(() => selectOf(label).openDropdown());
    act(() => selectOf(label).selectOptionByValue(value));
};

const open = async (competitions: Competition[], url = "/admin/questions") => {
    mocked(getCompetitions).mockResolvedValue(competitions);
    render(
        <AuthProvider>
            <QueryClientProvider client={createQueryClient()}>
                <MemoryRouter initialEntries={[url]}><EditQuestionsPage/></MemoryRouter>
            </QueryClientProvider>
        </AuthProvider>
    );
};

beforeEach(() => {
    window.localStorage.setItem("auth", JSON.stringify({
        user: {token: "token", uid: "me", name: "Ibai"}, isSignedIn: true, isAdmin: true, league: {leagueId: 1, name: "Zirauki"}
    }));
    saved = {giro: [WINNER, SPRINTER], vuelta: [], tour: [WINNER, SPRINTER], oldgiro: [WINNER]};
    mocked(getNotifications).mockResolvedValue([]);
    mocked(getAdminQuestions).mockReset().mockImplementation(async ({code}: Competition) => saved[code!]);
    [addQuestion, editQuestion, deleteQuestion, selectAnswers].forEach(fn => mocked(fn).mockReset().mockResolvedValue(undefined));
    mocked(copyQuestions).mockReset().mockResolvedValue(2);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

describe("until the race starts", () => {
    test("every question is listed, with its answers and how many times it was answered", async () => {
        await open([giro]);

        expect(await screen.findByRole("heading", {name: /¿Ganador\?/})).toBeInTheDocument();
        expect(screen.getByText("Ayuso · Landa · Roglič")).toBeInTheDocument();
        expect(screen.getByText("Contestada 5 veces")).toBeInTheDocument();
        expect(screen.getByText("Todavía no la ha contestado nadie")).toBeInTheDocument();
        expect(screen.getByText("(2)")).toBeInTheDocument();
        expect(getAdminQuestions).toHaveBeenCalledWith(giro, "token");
    });

    test("a question is added, and the list is loaded again", async () => {
        await open([vuelta]);
        await screen.findByText("Esta carrera no tiene ninguna pregunta.");
        await press("Añadir pregunta");

        expect(written()).toEqual(["", "", ""]);
        expect(inDialog("Guardar")).toBeDisabled();
        write("Pregunta", " ¿Cuántos abandonos? ");
        write("Respuesta 1", "Menos de 20");
        write("Respuesta 2", "20 o más ");
        // Left empty, it isn't one.
        await userEvent.click(inDialog("Añadir respuesta"));
        saved.vuelta = [question(9, "¿Cuántos abandonos?", 0, "Menos de 20", "20 o más")];
        await userEvent.click(inDialog("Guardar"));

        expect(await screen.findByText("Pregunta guardada")).toBeInTheDocument();
        expect(addQuestion).toHaveBeenCalledExactlyOnceWith(
            vuelta, {text: "¿Cuántos abandonos?", answers: [{text: "Menos de 20"}, {text: "20 o más"}]}, "token"
        );
        expect(dialog()).not.toBeInTheDocument();
        expect(await screen.findByText("Menos de 20 · 20 o más")).toBeInTheDocument();
        expect(getCompetitions).toHaveBeenCalledTimes(2);
    });

    test("it says what is missing", async () => {
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Añadir pregunta");
        const says = (text: string) => {
            // Also for those who can't point at the button to read why: on a phone nobody can.
            expect(within(dialog()!).getAllByText(text).filter(({hidden}) => !hidden)).not.toHaveLength(0);
            expect(inDialog("Guardar")).toBeDisabled();
        };

        write("Respuesta 1", "Sí");
        says("Escribe la pregunta");
        write("Pregunta", "  ");
        says("Escribe la pregunta");
        write("Pregunta", "¿Lloverá?");
        says("Hacen falta al menos dos respuestas");
        write("Respuesta 2", " sí");
        says("Hay dos respuestas iguales");
        write("Respuesta 2", "x".repeat(101));
        says("Como mucho, 100 caracteres");
        write("Respuesta 2", "x".repeat(100));
        expect(inDialog("Guardar")).toBeEnabled();
        write("Pregunta", "x".repeat(101));
        says("Como mucho, 100 caracteres");
    });

    test("a question is changed, and its answers stay the same ones", async () => {
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Editar: ¿Ganador?");
        expect(written()).toEqual(["¿Ganador?", "Ayuso", "Landa", "Roglič"]);

        const keepsTheVotes = () => within(dialog()!).queryByText(/se quedará con el texto nuevo/);
        write("Pregunta", "¿Quién gana?");
        await userEvent.click(inDialog("Añadir respuesta"));
        write("Respuesta 4", "Del Toro");
        expect(keepsTheVotes()).not.toBeInTheDocument();
        write("Respuesta 1", "Juan Ayuso");
        expect(keepsTheVotes()).toBeInTheDocument();
        expect(within(dialog()!).queryByText(/tendrá que volver a contestar/)).not.toBeInTheDocument();
        await userEvent.click(inDialog("Guardar"));

        await screen.findByText("Pregunta guardada");
        expect(editQuestion).toHaveBeenCalledExactlyOnceWith(giro, 1, {
            text: "¿Quién gana?",
            answers: [
                {answerId: 10, text: "Juan Ayuso"}, {answerId: 11, text: "Landa"}, {answerId: 12, text: "Roglič"}, {text: "Del Toro"}
            ]
        }, "token");
        expect(addQuestion).not.toHaveBeenCalled();
    });

    test.each([
        ["taking it away", () => userEvent.click(inDialog("Quitar: Landa"))],
        ["leaving it empty", async () => write("Respuesta 2", " ")]
    ])("%s deletes an answer, and it says who has to answer again", async (_, remove) => {
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Editar: ¿Ganador?");
        await remove();

        expect(within(dialog()!).getByText(/tendrá que volver a contestar/)).toBeInTheDocument();
        expect(within(dialog()!).queryByText(/se quedará con el texto nuevo/)).not.toBeInTheDocument();
        await userEvent.click(inDialog("Guardar"));
        await screen.findByText("Pregunta guardada");
        expect(mocked(editQuestion).mock.calls[0][2].answers).toEqual([{answerId: 10, text: "Ayuso"}, {answerId: 12, text: "Roglič"}]);
    });

    test("there is nothing to say about the answers of a question that nobody had answered", async () => {
        saved.giro = [question(2, "¿Esprínter?", 0, "Milan", "Kooij", "Merlier")];
        await open([giro]);
        await screen.findByText("Milan · Kooij · Merlier");
        await press("Editar: ¿Esprínter?");
        await userEvent.click(inDialog("Quitar: Merlier"));
        write("Respuesta 1", "Philipsen");

        expect(inDialog("Guardar")).toBeEnabled();
        expect(within(dialog()!).queryByText(/tendrá que volver a contestar|texto nuevo/)).not.toBeInTheDocument();
    });

    test.each([
        ["for any reason", new Error("Network Error"), "Prueba a intentarlo de nuevo."],
        ["because the race has started", new CompetitionStartedError(), "La competición ya ha empezado y no se pueden hacer cambios."]
    ])("if it can't be saved %s, what was written stays", async (_, error, explained) => {
        mocked(addQuestion).mockRejectedValue(error);
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Añadir pregunta");
        write("Pregunta", "¿Lloverá?");
        write("Respuesta 1", "Sí");
        write("Respuesta 2", "No");
        await userEvent.click(inDialog("Guardar"));

        expect(await within(dialog()!).findByText("No se ha podido guardar la pregunta")).toBeInTheDocument();
        expect(within(dialog()!).getByText(explained)).toBeInTheDocument();
        expect(written()).toEqual(["¿Lloverá?", "Sí", "No"]);
        await userEvent.click(inDialog("Cancelar"));
        expect(dialog()).not.toBeInTheDocument();
    });

    test("pressing outside doesn't lose what was written, and neither does cancelling while it's being saved", async () => {
        let finish: () => void = () => undefined;
        mocked(addQuestion).mockReturnValue(new Promise<void>(resolve => { finish = resolve; }));
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Añadir pregunta");
        write("Pregunta", "¿Lloverá?");
        write("Respuesta 1", "Sí");
        write("Respuesta 2", "No");
        await userEvent.click(createWrapper().findModal()!.getElement());
        expect(written()).toEqual(["¿Lloverá?", "Sí", "No"]);

        await userEvent.click(inDialog("Guardar"));
        await userEvent.click(inDialog("Cancelar"));
        expect(dialog()).toBeInTheDocument();
        await act(async () => finish());
        expect(await screen.findByText("Pregunta guardada")).toBeInTheDocument();
        expect(dialog()).not.toBeInTheDocument();
    });

    test("a question is deleted after asking, with what was answered", async () => {
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Borrar: ¿Ganador?");
        expect(within(dialog()!).getByText("¿Ganador?")).toBeInTheDocument();
        expect(within(dialog()!).getByText("Ya se ha contestado 5 veces, y eso también se borrará.")).toBeInTheDocument();
        await userEvent.click(inDialog("Cancelar"));
        expect(deleteQuestion).not.toHaveBeenCalled();

        await press("Borrar: ¿Ganador?");
        saved.giro = [SPRINTER];
        await userEvent.click(inDialog("Borrar"));

        expect(await screen.findByText("Pregunta borrada")).toBeInTheDocument();
        expect(deleteQuestion).toHaveBeenCalledExactlyOnceWith(giro, 1, "token");
        expect(dialog()).not.toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText("Ayuso · Landa · Roglič")).not.toBeInTheDocument());
        await press("Borrar: ¿Esprínter?");
        expect(within(dialog()!).queryByText(/también se borrará/)).not.toBeInTheDocument();
    });

    test("if it can't be deleted it says so", async () => {
        mocked(deleteQuestion).mockRejectedValue(new Error("Network Error"));
        await open([giro]);
        await screen.findByText("Contestada 5 veces");
        await press("Borrar: ¿Ganador?");
        await userEvent.click(inDialog("Borrar"));

        expect(await screen.findByText("No se ha podido borrar la pregunta")).toBeInTheDocument();
        expect(dialog()).not.toBeInTheDocument();
        expect(screen.getByText("Ayuso · Landa · Roglič")).toBeInTheDocument();
    });

    test("the ones of another race are copied", async () => {
        await open([giro, vuelta, tour, oldGiro, sanRemo], "/admin/questions?competition=giro");
        await screen.findByText("Contestada 5 veces");
        expect(button("Copiar")).toBeDisabled();
        // Not itself, nor the ones without any.
        expect(options("Copiar las de otra carrera")).toEqual(["Tour 2027", "Giro 2026"]);
        choose("Copiar las de otra carrera", "oldgiro");
        await press("Copiar");

        expect(await screen.findByText("2 preguntas copiadas")).toBeInTheDocument();
        expect(screen.getByText("Revisa las respuestas posibles: son las de Giro 2026.")).toBeInTheDocument();
        expect(copyQuestions).toHaveBeenCalledExactlyOnceWith(giro, oldGiro, "token");
        await waitFor(() => expect(getAdminQuestions).toHaveBeenCalledTimes(2));
    });

    test.each([
        ["there was nothing to copy", () => mocked(copyQuestions).mockResolvedValue(0), "Esta carrera ya tiene todas las preguntas de Tour 2027."],
        ["it fails", () => mocked(copyQuestions).mockRejectedValue(new Error("Network Error")), "No se han podido copiar las preguntas"]
    ])("when %s, it says so", async (_, prepare, message) => {
        prepare();
        await open([giro, tour], "/admin/questions?competition=giro");
        await screen.findByText("Contestada 5 veces");
        choose("Copiar las de otra carrera", "tour");
        await press("Copiar");

        expect(await screen.findByText(message)).toBeInTheDocument();
    });

    test("the race chosen to copy from isn't chosen in another race too", async () => {
        const from = () => shown("Copiar las de otra carrera");
        const goTo = (code: string) => {
            act(() => createWrapper().findAllSelects()[0].openDropdown());
            act(() => createWrapper().findAllSelects()[0].selectOptionByValue(code));
        };
        await open([giro, vuelta, oldGiro], "/admin/questions?competition=vuelta");
        await screen.findByText("Esta carrera no tiene ninguna pregunta.");
        goTo("giro");
        await screen.findByText("Contestada 5 veces");
        choose("Copiar las de otra carrera", "oldgiro");
        expect(from()).toBe("Giro 2026");

        goTo("vuelta");
        await screen.findByText("Esta carrera no tiene ninguna pregunta.");
        expect(from()).toBe("Elige una carrera");
    });

    test("without another race with questions there is nothing to copy", async () => {
        await open([giro, vuelta]);
        await screen.findByText("Contestada 5 veces");

        expect(screen.queryByText("Copiar las de otra carrera")).not.toBeInTheDocument();
    });
});

describe("once it has started", () => {
    test("each right answer is saved by itself, and can be taken back", async () => {
        await open([tour]);
        await screen.findByText("¿Ganador?");
        expect(screen.queryByRole("button", {name: /Editar|Borrar|Añadir/})).not.toBeInTheDocument();
        expect([shown("¿Ganador?"), shown("¿Esprínter?")]).toEqual(["Sin decidir", "Sin decidir"]);
        expect(options("¿Ganador?")).toEqual(["Sin decidir", "Ayuso", "Landa", "Roglič"]);

        choose("¿Ganador?", "11");
        expect(await screen.findByText("Guardada")).toBeInTheDocument();
        expect(selectAnswers).toHaveBeenLastCalledWith(tour, [{questionId: 1, answerId: 11}], "token");
        expect([shown("¿Ganador?"), shown("¿Esprínter?")]).toEqual(["Landa", "Sin decidir"]);

        choose("¿Ganador?", "undecided");
        await waitFor(() => expect(selectAnswers).toHaveBeenLastCalledWith(tour, [{questionId: 1, answerId: null}], "token"));
        await waitFor(() => expect(shown("¿Ganador?")).toBe("Sin decidir"));
        expect(selectAnswers).toHaveBeenCalledTimes(2);
    });

    test("the ones already marked are shown", async () => {
        saved.tour = [{...WINNER, state: "ANSWERED", answerId: 12} as unknown as AdminQuestion, SPRINTER];
        await open([tour]);
        await screen.findByText("¿Ganador?");

        expect([shown("¿Ganador?"), shown("¿Esprínter?")]).toEqual(["Roglič", "Sin decidir"]);
    });

    test("while it's being saved it shows the new one, and if it fails the one that is saved", async () => {
        let fail: () => void = () => undefined;
        mocked(selectAnswers).mockReturnValue(new Promise((_, reject) => { fail = () => reject(new Error("offline")); }));
        await open([tour]);
        await screen.findByText("¿Ganador?");
        choose("¿Ganador?", "10");
        expect(await screen.findByText("Guardando")).toBeInTheDocument();
        expect(shown("¿Ganador?")).toBe("Ayuso");
        expect(selectOf("¿Ganador?").findTrigger().getElement()).toBeDisabled();

        await act(async () => fail());
        expect(await screen.findByText("No se ha podido guardar. Prueba a intentarlo de nuevo.")).toBeInTheDocument();
        expect(shown("¿Ganador?")).toBe("Sin decidir");
        expect(screen.queryByText("Guardada")).not.toBeInTheDocument();
    });

    test("a race can have had none", async () => {
        saved.tour = [];
        await open([tour]);

        expect(await screen.findByText("Esta carrera no tiene ninguna pregunta.")).toBeInTheDocument();
        expect(screen.queryByText(/Elige la respuesta correcta/)).not.toBeInTheDocument();
    });
});

test("if they can't be loaded it says so", async () => {
    mocked(getAdminQuestions).mockRejectedValue(new Error("Network Error"));
    await open([giro]);

    expect(await screen.findByText("Prueba a recargar la página.")).toBeInTheDocument();
});

test("only the races that can have questions are there, and without any it says where that is chosen", async () => {
    await open([sanRemo]);

    expect(await screen.findByText(/no hay ninguna carrera con preguntas/)).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Editar competición"})).toHaveAttribute("href", "/admin/edit_competition");
    expect(getAdminQuestions).not.toHaveBeenCalled();
});
