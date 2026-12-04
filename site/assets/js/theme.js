"use strict";
const KEY = "romlab-theme";
const root = document.documentElement;
function isTheme(value) {
    return value === "system" || value === "light" || value === "dark";
}
function read() {
    try {
        const saved = localStorage.getItem(KEY);
        return isTheme(saved) ? saved : "system";
    }
    catch {
        return "system";
    }
}
function write(theme) {
    try {
        if (theme === "system")
            localStorage.removeItem(KEY);
        else
            localStorage.setItem(KEY, theme);
    }
    catch {
    }
}
function apply(theme) {
    if (theme === "system")
        delete root.dataset.theme;
    else
        root.dataset.theme = theme;
}
apply(read());
document.addEventListener("DOMContentLoaded", () => {
    const current = read();
    const radio = document.querySelector(`input[name="theme"][value="${current}"]`);
    if (radio)
        radio.checked = true;
    document.querySelectorAll('input[name="theme"]').forEach((input) => {
        input.addEventListener("change", () => {
            if (!input.checked || !isTheme(input.value))
                return;
            apply(input.value);
            write(input.value);
        });
    });
});
