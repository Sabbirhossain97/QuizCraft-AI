const KEYBOARD_SMASH = ["asdf", "qwer", "zxcv", "hjkl", "abcd", "1234", "qwerty", "asdfgh", "qazwsx"];
const COMMON_BIGRAMS = new Set([
    "th", "he", "in", "er", "an", "re", "on", "at", "en", "nd", "ti", "es", "or", "te", "of",
    "ed", "is", "it", "al", "ar", "st", "to", "nt", "ng", "se", "ha", "as", "ou", "io", "le",
    "ve", "co", "me", "de", "hi", "ri", "ro", "ic", "ne", "ea", "ra", "ce", "li", "ch", "ll",
    "be", "ma", "si", "om", "ur", "ca", "el", "ta", "la", "ns", "di", "fo", "ho", "pe", "ec",
    "pr", "no", "ct", "us", "ac", "ot", "il", "tr", "ly", "nc", "et", "ut", "ss", "so", "rs",
    "un", "lo", "wa", "ge", "ie", "wh", "ee", "wi", "em", "ad", "ol", "rt", "po", "we", "na",
    "ul", "ni", "ts", "mo", "ow", "pa", "im", "mi", "ai", "sh", "ir", "su", "id", "os", "iv",
    "ia", "am", "fi", "ci", "vi", "pl", "ig", "tu", "ev", "ld", "ry", "mp", "fe", "bl", "ab",
    "gh", "ty", "op", "wn", "sa", "ay", "ex", "ke", "fr", "oo", "av", "ag", "if", "ap", "gr",
    "od", "bo", "sp", "rd", "do", "us", "pi", "qu", "ph", "sy", "cr", "cl", "fl", "br", "dr",
    "rh", "hy", "yt", "hm", "ua", "um", "ys", "cs", "my", "py", "cy", "gy", "ny", "xy",
]);

function isGibberishWord(word: string): boolean {
    if (/[\u0980-\u09FF]/.test(word)) {
        return false;
    }

    const letters = word.toLowerCase().replace(/[^a-z]/g, "");
    if (letters.length < 5) {
        return false;
    }

    const vowels = letters.match(/[aeiouy]/g) || [];
    if (vowels.length === 0) {
        return true;
    }

    if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(letters)) {
        return true;
    }

    if (letters.length >= 6 && vowels.length / letters.length < 0.16) {
        return true;
    }

    let commonPairs = 0;
    for (let i = 0; i < letters.length - 1; i += 1) {
        if (COMMON_BIGRAMS.has(letters.slice(i, i + 2))) {
            commonPairs += 1;
        }
    }

    if (letters.length >= 6 && commonPairs / (letters.length - 1) < 0.22) {
        return true;
    }

    return false;
}

export function validateCustomTopic(value: string): string | null {
    const topic = value.trim().replace(/\s+/g, " ");

    if (topic.length < 3) {
        return "Topic must be at least 3 characters.";
    }

    if (topic.length > 60) {
        return "Topic must be 60 characters or fewer.";
    }

    if (!/[A-Za-z\u0980-\u09FF]/.test(topic)) {
        return "Topic must include letters.";
    }

    if (!/^[A-Za-z0-9\u0980-\u09FF][A-Za-z0-9\u0980-\u09FF\s,&:'()+./-]*$/.test(topic)) {
        return "Use letters, numbers, spaces, and simple punctuation only.";
    }

    if (/(.)\1{3,}/.test(topic.replace(/\s+/g, ""))) {
        return "Please enter a real topic, not repeated characters.";
    }

    const compact = topic.replace(/\s+/g, "").toLowerCase();
    if (KEYBOARD_SMASH.some((chunk) => compact === chunk || (compact.length <= 12 && compact.includes(chunk)))) {
        return "Please enter a meaningful topic.";
    }

    if (/^(custom topic|topic|test|asdf|none|n\/a|random|abc|xyz)$/i.test(topic)) {
        return "Please enter a meaningful topic.";
    }

    const words = topic.split(" ").filter(Boolean);
    if (words.some((word) => isGibberishWord(word))) {
        return "That does not look like a real topic. Try a subject such as Renewable energy.";
    }

    if (words.length === 1 && isGibberishWord(compact)) {
        return "That does not look like a real topic. Try a subject such as Renewable energy.";
    }

    return null;
}
