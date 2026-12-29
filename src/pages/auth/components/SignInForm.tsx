import React, {useState} from "react";
import {
    createUserWithEmailAndPassword,
    EmailAuthProvider,
    GoogleAuthProvider,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    updateProfile,
    User as FirebaseUser
} from "firebase/auth";
import {useTranslation} from "react-i18next";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Container from "@cloudscape-design/components/container";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import Input from "@cloudscape-design/components/input";
import Link from "@cloudscape-design/components/link";
import SpaceBetween from "@cloudscape-design/components/space-between";
import googleLogo from "assets/google.svg";
import {resolveSupportedLanguage} from "i18n/languagePicker";
import User from "model/User";
import {explainAuthError, MIN_PASSWORD_LENGTH} from "pages/auth/util/authErrors";
import {firebaseAuth} from "repository/firebaseUtils";


type Mode = "signIn" | "signUp" | "reset";
type Field = "name" | "email" | "password";

interface SignInFormProps {
    /** Firebase knows who it is. Our API doesn't yet. */
    onSignIn: (user: User) => void;
}

/** With Google, or with an email and a password. Accounts are Firebase's. */
const SignInForm: React.FC<SignInFormProps> = ({onSignIn}) => {

    const {t, i18n} = useTranslation("auth");
    const [mode, setMode] = useState<Mode>("signIn");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
    const [errorKey, setErrorKey] = useState<string>();
    const [isSending, setIsSending] = useState(false);
    const [resetSentTo, setResetSentTo] = useState<string>();

    const changeMode = (newMode: Mode) => {
        setMode(newMode);
        setFieldErrors({});
        setErrorKey(undefined);
        setResetSentTo(undefined);
    };

    /** Runs something of Firebase's, and says what went wrong. */
    const run = async (action: () => Promise<void>): Promise<void> => {
        setErrorKey(undefined);
        setResetSentTo(undefined);
        // The language of Google's window and of Firebase's emails.
        firebaseAuth.languageCode = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language);
        try {
            await action();
        } catch (error) {
            setErrorKey(explainAuthError(error));
        }
    };

    const enter = async (user: FirebaseUser, method: string): Promise<void> => {
        const token = await user.getIdToken();
        onSignIn(new User(user.displayName || "", user.email || "", user.photoURL || "", user.uid, token, method));
    };

    // Nothing waits for it: Firebase takes seconds to notice a closed window.
    const enterWithGoogle = () => run(async () => {
        const {user} = await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
        await enter(user, GoogleAuthProvider.PROVIDER_ID);
    });

    const submitEmail = async (): Promise<void> => {
        if (mode === "reset") {
            await sendPasswordResetEmail(firebaseAuth, email);
            setResetSentTo(email);
        } else if (mode === "signUp") {
            const {user} = await createUserWithEmailAndPassword(firebaseAuth, email, password);
            await updateProfile(user, {displayName: name.trim()});
            await enter(user, EmailAuthProvider.PROVIDER_ID);
        } else {
            const {user} = await signInWithEmailAndPassword(firebaseAuth, email, password);
            await enter(user, EmailAuthProvider.PROVIDER_ID);
        }
    };

    const findFieldErrors = (): Partial<Record<Field, string>> => ({
        ...(mode === "signUp" && !name.trim() && {name: t("errors.missingName")}),
        ...(!/^\S+@\S+\.\S+$/.test(email) && {email: t("errors.invalidEmail")}),
        ...(mode === "signIn" && !password && {password: t("errors.missingPassword")}),
        ...(mode === "signUp" && password.length < MIN_PASSWORD_LENGTH && {password: t("errors.weak")})
    });

    const submit = async (event: React.FormEvent): Promise<void> => {
        event.preventDefault();
        const errors = findFieldErrors();
        setFieldErrors(errors);
        if (isSending || Object.keys(errors).length > 0) {
            return;
        }
        setIsSending(true);
        await run(submitEmail);
        setIsSending(false);
    };

    return (
        <Container header={<Header variant="h2">{t(`${mode}.title`)}</Header>}>
            <SpaceBetween size="l">
                {mode !== "reset" && (
                    <SpaceBetween size="l">
                        <Button fullWidth iconUrl={googleLogo} iconAlt="" onClick={enterWithGoogle}>
                            {t("withGoogle")}
                        </Button>
                        <Box textAlign="center" color="text-body-secondary">{t("withEmail")}</Box>
                    </SpaceBetween>
                )}
                <form onSubmit={submit} noValidate>
                    <Form
                        errorText={errorKey && t(errorKey)}
                        actions={
                            <Button variant="primary" loading={isSending}>{t(`${mode}.submit`)}</Button>
                        }
                    >
                        <SpaceBetween size="m">
                            {mode === "reset" && <Box variant="p">{t("reset.description")}</Box>}
                            {mode === "signUp" && (
                                <FormField
                                    label={t("name")}
                                    description={t("nameDescription")}
                                    errorText={fieldErrors.name}
                                >
                                    <Input
                                        name="name"
                                        autoComplete="name"
                                        value={name}
                                        onChange={({detail}) => setName(detail.value)}
                                    />
                                </FormField>
                            )}
                            <FormField label={t("email")} errorText={fieldErrors.email}>
                                <Input
                                    type="email"
                                    inputMode="email"
                                    name="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={({detail}) => setEmail(detail.value)}
                                />
                            </FormField>
                            {mode !== "reset" && (
                                <FormField label={t("password")} errorText={fieldErrors.password}>
                                    <Input
                                        type="password"
                                        name="password"
                                        // Tells password managers whether to fill one in or to create it.
                                        autoComplete={mode === "signUp" ? "new-password" : "current-password"}
                                        value={password}
                                        onChange={({detail}) => setPassword(detail.value)}
                                    />
                                </FormField>
                            )}
                            {mode === "signIn" && (
                                <Link onFollow={() => changeMode("reset")}>{t("reset.link")}</Link>
                            )}
                            {resetSentTo && <Alert type="success">{t("reset.sent", {email: resetSentTo})}</Alert>}
                        </SpaceBetween>
                    </Form>
                </form>
                {mode === "signIn" ? (
                    <Box>
                        {t("signUp.question")} <Link onFollow={() => changeMode("signUp")}>{t("signUp.link")}</Link>
                    </Box>
                ) : (
                    <Box>
                        {mode === "signUp" && `${t("signIn.question")} `}
                        <Link onFollow={() => changeMode("signIn")}>
                            {t(mode === "signUp" ? "signIn.link" : "reset.back")}
                        </Link>
                    </Box>
                )}
            </SpaceBetween>
        </Container>
    );
};

export default SignInForm;
