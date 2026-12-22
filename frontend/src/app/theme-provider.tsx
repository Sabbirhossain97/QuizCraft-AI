"use client"
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark" | "system";

const ThemeContext = createContext<{
    theme: Theme;
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
}>({
    theme: "system",
    resolvedTheme: "light",
    setTheme: () => undefined,
});

function getSystemTheme(): "light" | "dark" {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
    const resolved = theme === "system" ? getSystemTheme() : theme;
    document.documentElement.classList.toggle("dark", resolved === "dark");
    return resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>("system");
    const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

    useEffect(() => {
        const stored = (localStorage.getItem("quizcraft-theme") as Theme | null) || "system";
        setThemeState(stored);
        setResolvedTheme(applyTheme(stored));

        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => {
            const current = (localStorage.getItem("quizcraft-theme") as Theme | null) || "system";
            if (current === "system") {
                setResolvedTheme(applyTheme("system"));
            }
        };
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    const setTheme = (next: Theme) => {
        localStorage.setItem("quizcraft-theme", next);
        setThemeState(next);
        setResolvedTheme(applyTheme(next));
    };

    const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    return useContext(ThemeContext);
}
