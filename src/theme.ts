/**
 * romlab.dev — tema hafızası ve küçük etkileşimler.
 *
 * Site bu dosya olmadan da tam çalışır:
 *  - JS kapalıysa tema sistem ayarını izler; seçici o sayfada CSS ile çalışır.
 *  - JS açıksa seçim tarayıcıda saklanır ve bütün sayfalarda korunur.
 *
 * Derleme: `npm run build` → themes/rom/assets/js/theme.js
 */

type Theme = "system" | "light" | "dark";

const KEY = "romlab-theme";
const root = document.documentElement;
const isTheme = (v: unknown): v is Theme => v === "system" || v === "light" || v === "dark";

function read(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return isTheme(v) ? v : "system";
  } catch {
    return "system";
  }
}

function write(theme: Theme): void {
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    /* gizli sekme vb. */
  }
}

function apply(theme: Theme): void {
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  document.dispatchEvent(new CustomEvent("rom:theme"));
}

// 1) Sayfa çizilmeden önce: kayıtlı temayı uygula (yanıp sönme olmaz).
apply(read());

// 2) Sayfa hazır olunca: seçiciyi eşitle, değişiklikleri kaydet.
document.addEventListener("DOMContentLoaded", () => {
  const current = read();
  const radio = document.querySelector<HTMLInputElement>(`input[name="theme"][value="${current}"]`);
  if (radio) radio.checked = true;

  document.querySelectorAll<HTMLInputElement>('input[name="theme"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked || !isTheme(input.value)) return;
      const choice = input.value;
      const swap = () => { apply(choice); write(choice); };
      // Tema değişimi de yumuşak geçsin (View Transitions API)
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if ("startViewTransition" in document && !reduce) document.startViewTransition(swap);
      else swap();
    });
  });

  // Mobil menüden bir sayfaya geçerken menüyü kapat
  document.querySelectorAll<HTMLAnchorElement>("#mobile-menu a").forEach((a) =>
    a.addEventListener("click", () => document.getElementById("mobile-menu")?.hidePopover()),
  );
});

// 3) Kartlarda fareyi izleyen ışık (.spot)
document.addEventListener(
  "pointermove",
  (e) => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>(".spot");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  },
  { passive: true },
);
