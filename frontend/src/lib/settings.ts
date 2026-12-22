export type AppSettings = {
    defaultDifficulty: string;
    defaultLanguage: string;
    defaultNumQuestions: number;
};

export const defaultSettings: AppSettings = {
    defaultDifficulty: "Standard",
    defaultLanguage: "English",
    defaultNumQuestions: 5,
};

export function loadSettings(): AppSettings {
    if (typeof window === "undefined") return defaultSettings;
    try {
        const raw = localStorage.getItem("quizcraft-settings");
        if (!raw) return defaultSettings;
        return { ...defaultSettings, ...JSON.parse(raw) };
    } catch {
        return defaultSettings;
    }
}

export function saveSettings(settings: AppSettings) {
    localStorage.setItem("quizcraft-settings", JSON.stringify(settings));
}
