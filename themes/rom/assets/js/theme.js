"use strict";
const KEY = "romlab-theme";
const root = document.documentElement;
const isTheme = (v) => v === "system" || v === "light" || v === "dark";
function read() {
    try {
        const v = localStorage.getItem(KEY);
        return isTheme(v) ? v : "system";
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
    document.dispatchEvent(new CustomEvent("rom:theme"));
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
            const choice = input.value;
            const swap = () => { apply(choice); write(choice); };
            const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
            if ("startViewTransition" in document && !reduce)
                document.startViewTransition(swap);
            else
                swap();
        });
    });
    document.querySelectorAll("#mobile-menu a").forEach((a) => a.addEventListener("click", () => document.getElementById("mobile-menu")?.hidePopover()));
});
document.addEventListener("pointermove", (e) => {
    const el = e.target?.closest?.(".spot");
    if (!el)
        return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
}, { passive: true });
