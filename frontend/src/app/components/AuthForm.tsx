"use client"
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { getProviders, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerUser } from "@/lib/api";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
    CredentialsSignin: "Invalid email or password.",
    OAuthSignin: "Could not start Google sign-in. Try again.",
    OAuthCallback: "Google sign-in was interrupted. Try again.",
    OAuthAccountNotLinked: "This email is already used with a different sign-in method.",
    AccessDenied: "Access was denied. Please try another account.",
    Configuration: "Sign-in is not configured correctly.",
    Default: "Could not sign in. Please try again.",
};

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [googleEnabled, setGoogleEnabled] = useState(false);

    useEffect(() => {
        getProviders().then((providers) => {
            setGoogleEnabled(Boolean(providers?.google));
        }).catch(() => {
            setError("Could not load sign-in options. Refresh and try again.");
        });
    }, []);

    useEffect(() => {
        const authError = searchParams.get("error");
        if (authError) {
            setError(AUTH_ERROR_MESSAGES[authError] || AUTH_ERROR_MESSAGES.Default);
        }
    }, [searchParams]);

    const validate = () => {
        if (mode === "signup" && name.trim().length < 2) {
            return "Enter your name.";
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return "Enter a valid email address.";
        }
        if (password.length < 8) {
            return "Password must be at least 8 characters.";
        }
        if (mode === "signup" && password !== confirmPassword) {
            return "Passwords do not match.";
        }
        return null;
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        setError(null);
        setPending(true);

        try {
            if (mode === "signup") {
                await registerUser({ name: name.trim(), email: email.trim(), password });
            }

            const result = await signIn("credentials", {
                email: email.trim(),
                password,
                redirect: false,
            });

            if (result?.error) {
                setError(mode === "signup" ? "Account created, but sign-in failed. Try signing in." : "Invalid email or password.");
                return;
            }

            router.push("/quiz");
            router.refresh();
        } catch (err: any) {
            if (!err?.response) {
                setError("Cannot reach the server. Check that the backend is running.");
            } else {
                setError(err.response?.data?.message || "Something went wrong. Please try again.");
            }
        } finally {
            setPending(false);
        }
    };

    const handleGoogle = async () => {
        setError(null);
        try {
            await signIn("google", { callbackUrl: "/quiz" });
        } catch {
            setError("Google sign-in failed. Please try again.");
        }
    };

    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center px-6 py-12">
            <div className="rounded-3xl border bg-card p-8 shadow-lg shadow-foreground/5">
                <h1 className="font-serif text-3xl font-semibold">{mode === "signin" ? "Sign in" : "Create your account"}</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    {mode === "signin" ? "Access your quiz history and saved results." : "Save your quiz history and pick up where you left off."}
                </p>

                {error && (
                    <p className="mt-5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        {error}
                    </p>
                )}

                <Button
                    type="button"
                    variant="outline"
                    className="mt-8 w-full"
                    disabled={!googleEnabled}
                    onClick={handleGoogle}
                >
                    Continue with Google
                </Button>
                {!googleEnabled && (
                    <p className="mt-2 text-xs text-muted-foreground">
                        Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable Google login.
                    </p>
                )}

                <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
                    <span className="h-px flex-1 bg-border" />
                    or
                    <span className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {mode === "signup" && (
                        <div>
                            <label className="mb-2 block text-sm font-medium">Name</label>
                            <Input value={name} onChange={(event) => setName(event.target.value)} />
                        </div>
                    )}
                    <div>
                        <label className="mb-2 block text-sm font-medium">Email</label>
                        <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium">Password</label>
                        <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
                    </div>
                    {mode === "signup" && (
                        <div>
                            <label className="mb-2 block text-sm font-medium">Confirm password</label>
                            <Input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
                        </div>
                    )}
                    <Button type="submit" className="w-full" disabled={pending}>
                        {pending ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
                    </Button>
                </form>

                <p className="mt-6 text-sm text-muted-foreground">
                    {mode === "signin" ? (
                        <>Need an account? <Link href="/signup" className="text-foreground underline">Sign up</Link></>
                    ) : (
                        <>Already have an account? <Link href="/signin" className="text-foreground underline">Sign in</Link></>
                    )}
                </p>
            </div>
        </div>
    );
}
