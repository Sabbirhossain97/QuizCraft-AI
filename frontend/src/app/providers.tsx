"use client"
import { ReactNode, useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import QueryProvider from "./react-query/QueryProvider";
import { store } from "@/redux/slices/store";
import { Provider, useDispatch } from "react-redux";
import { ThemeProvider } from "./theme-provider";
import { loadSettings } from "@/lib/settings";
import { setDifficulty, setLanguage, setSelectedNumQuestions } from "@/redux/slices/preferenceSlice";

function SettingsHydrator({ children }: { children: ReactNode }) {
    const dispatch = useDispatch();

    useEffect(() => {
        const settings = loadSettings();
        dispatch(setDifficulty(settings.defaultDifficulty));
        dispatch(setLanguage(settings.defaultLanguage));
        dispatch(setSelectedNumQuestions(settings.defaultNumQuestions));
    }, [dispatch]);

    return children;
}

export default function Providers({ children }: { children: ReactNode }) {
    return (
        <SessionProvider>
            <ThemeProvider>
                <Provider store={store}>
                    <QueryProvider>
                        <SettingsHydrator>{children}</SettingsHydrator>
                    </QueryProvider>
                </Provider>
            </ThemeProvider>
        </SessionProvider>
    )
}
