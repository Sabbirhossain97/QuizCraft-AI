"use client"
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useTheme } from "../theme-provider";
import { defaultSettings, loadSettings, saveSettings, type AppSettings } from "@/lib/settings";
import { languages, levels } from "../constants/constant";
import { useDispatch } from "react-redux";
import { setDifficulty, setLanguage, setSelectedNumQuestions } from "@/redux/slices/preferenceSlice";
import { getGroqUsage, type GroqUsage } from "@/lib/api";

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const { data: session, status } = useSession();
    const dispatch = useDispatch();
    const [settings, setSettings] = useState<AppSettings>(defaultSettings);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setSettings(loadSettings());
    }, []);

    const update = (patch: Partial<AppSettings>) => {
        setSettings((current) => ({ ...current, ...patch }));
        setSaved(false);
    };

    const handleSave = () => {
        saveSettings(settings);
        dispatch(setDifficulty(settings.defaultDifficulty));
        dispatch(setLanguage(settings.defaultLanguage));
        dispatch(setSelectedNumQuestions(settings.defaultNumQuestions));
        setSaved(true);
    };

    return (
        <div className="mx-auto max-w-3xl px-6 py-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Preferences</p>
            <h1 className="mt-2 font-serif text-4xl font-semibold">Settings</h1>
            <p className="mt-2 text-muted-foreground">Choose how QuizCraft looks and the defaults used when you start a quiz.</p>

            <UsageSection token={session?.accessToken} signedIn={status === "authenticated"} />

            <section className="mt-6 rounded-2xl border bg-card p-6">
                <h2 className="text-lg font-semibold">Appearance</h2>
                <p className="mt-1 text-sm text-muted-foreground">Light, dark, or match your device.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {(["light", "dark", "system"] as const).map((option) => (
                        <Button
                            key={option}
                            type="button"
                            variant={theme === option ? "default" : "outline"}
                            onClick={() => setTheme(option)}
                            className="capitalize"
                        >
                            {option}
                        </Button>
                    ))}
                </div>
            </section>

            <section className="mt-6 rounded-2xl border bg-card p-6">
                <h2 className="text-lg font-semibold">Quiz defaults</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                        Difficulty
                        <select
                            className="mt-2 h-10 w-full rounded-md border bg-background px-3"
                            value={settings.defaultDifficulty}
                            onChange={(event) => update({ defaultDifficulty: event.target.value })}
                        >
                            {levels.map((level) => <option key={level}>{level}</option>)}
                        </select>
                    </label>
                    <label className="text-sm font-medium">
                        Language
                        <select
                            className="mt-2 h-10 w-full rounded-md border bg-background px-3"
                            value={settings.defaultLanguage}
                            onChange={(event) => update({ defaultLanguage: event.target.value })}
                        >
                            {languages.map((language) => <option key={language}>{language}</option>)}
                        </select>
                    </label>
                    <label className="text-sm font-medium sm:col-span-2">
                        Default questions: {settings.defaultNumQuestions}
                        <input
                            type="range"
                            min={1}
                            max={30}
                            value={settings.defaultNumQuestions}
                            onChange={(event) => update({ defaultNumQuestions: Number(event.target.value) })}
                            className="mt-3 w-full accent-[var(--accent)]"
                        />
                    </label>
                </div>
                <div className="mt-5 flex items-center gap-3">
                    <Button type="button" onClick={handleSave}>Save defaults</Button>
                    {saved && <span className="text-sm text-sage">Defaults saved.</span>}
                </div>
            </section>

            <section className="mt-6 rounded-2xl border bg-card p-6">
                <h2 className="text-lg font-semibold">Account</h2>
                {status === "authenticated" ? (
                    <div className="mt-3 space-y-3">
                        <p className="text-sm"><span className="text-muted-foreground">Name:</span> {session.user?.name || "Not set"}</p>
                        <p className="text-sm"><span className="text-muted-foreground">Email:</span> {session.user?.email}</p>
                        <Button type="button" variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</Button>
                    </div>
                ) : (
                    <div className="mt-3">
                        <p className="text-sm text-muted-foreground">Sign in to save quiz history to your account.</p>
                        <Link href="/signin" className="mt-4 inline-flex rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
                            Sign in
                        </Link>
                    </div>
                )}
            </section>
        </div>
    );
}

function formatReset(value: string | null) {
    if (!value) return "soon";
    return value
        .replace(/(\d+)h/g, "$1h ")
        .replace(/(\d+)m(?!s)/g, "$1m ")
        .replace(/\s+/g, " ")
        .trim();
}

function formatCount(value: number | null) {
    if (value === null || value === undefined) return "—";
    return value.toLocaleString();
}

function UsageMeter({
    label,
    remaining,
    limit,
    hint,
}: {
    label: string;
    remaining: number | null;
    limit: number | null;
    hint: string;
}) {
    const ratio = limit && remaining !== null ? Math.max(0, Math.min(1, remaining / limit)) : 0;
    const tone = ratio > 0.4 ? "bg-sage" : ratio > 0.15 ? "bg-accent" : "bg-destructive";

    return (
        <div>
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground">{formatCount(remaining)} left of {formatCount(limit)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className={`h-full rounded-full ${tone}`} style={{ width: `${ratio * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
    );
}

function UsageSection({ token, signedIn }: { token?: string; signedIn: boolean }) {
    const [usage, setUsage] = useState<GroqUsage | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const loadUsage = useCallback(async (refresh = false) => {
        if (!token) return;
        setLoading(true);
        setError(null);
        try {
            const response = await getGroqUsage(token, refresh);
            setUsage(response.data);
        } catch (err: any) {
            setError(err?.response?.data?.message || "Could not load usage quota.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        loadUsage(false);
    }, [loadUsage]);

    return (
        <section id="usage" className="mt-8 rounded-2xl border bg-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">Usage quota</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Shared Groq allowance for quiz generation. Each account can also generate a limited number of quizzes per day. Cached quizzes do not use a new Groq request.
                    </p>
                </div>
                {signedIn && (
                    <Button type="button" variant="outline" disabled={loading} onClick={() => loadUsage(true)}>
                        {loading ? "Checking..." : "Refresh"}
                    </Button>
                )}
            </div>

            {!signedIn && (
                <p className="mt-4 text-sm text-muted-foreground">Sign in to view the current generation quota.</p>
            )}
            {signedIn && error && <p className="mt-4 text-sm text-destructive">{error}</p>}
            {signedIn && !usage && !error && <p className="mt-4 text-sm text-muted-foreground">Loading quota...</p>}
            {usage && (
                <div className="mt-5 space-y-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-foreground">{usage.provider}</span>
                        <span className="rounded-full bg-secondary px-2.5 py-1">{usage.model}</span>
                        <span>Updated {new Date(usage.updatedAt).toLocaleTimeString()}</span>
                        {usage.stale && <span>Showing the last successful reading.</span>}
                    </div>
                    <UsageMeter
                        label="Daily requests"
                        remaining={usage.requests.remaining}
                        limit={usage.requests.limit}
                        hint={`Resets in ${formatReset(usage.requests.reset)}. Each generated quiz uses one request.`}
                    />
                    <UsageMeter
                        label="Tokens this minute"
                        remaining={usage.tokens.remaining}
                        limit={usage.tokens.limit}
                        hint={`Refills in ${formatReset(usage.tokens.reset)}. Large quizzes use more of this short window.`}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-muted/70 px-4 py-3">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Quizzes today</p>
                            <p className="mt-1 font-serif text-2xl">{usage.app.quizzes}</p>
                        </div>
                        <div className="rounded-xl bg-muted/70 px-4 py-3">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Tokens used today</p>
                            <p className="mt-1 font-serif text-2xl">{formatCount(usage.app.tokens)}</p>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Refresh checks Groq directly and uses one request from the daily allowance.</p>
                </div>
            )}
        </section>
    );
}
