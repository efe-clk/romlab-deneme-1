/**
 * romlab.dev — isteğe bağlı tema hafızası.
 *
 * Site bu dosya olmadan da tam çalışır:
 *  - JS kapalıysa: tema sistem ayarını izler, seçici o sayfada çalışır.
 *  - JS açıksa: seçilen tema tarayıcıda saklanır ve tüm sayfalarda korunur.
 *
 * Derleme: `npm run build` → site/assets/js/theme.js
 */

type Theme = "system" | "light" | "dark";

const KEY = "romlab-theme";
const root = document.documentElement;

function isTheme(value: unknown): value is Theme {
  return value === "system" || value === "light" || value === "dark";
}

function read(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    return isTheme(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

function write(theme: Theme): void {
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    /* gizli sekme vb. — sessizce geç */
  }
}

function apply(theme: Theme): void {
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
}

// 1) Sayfa çizilmeden önce kayıtlı temayı uygula (yanıp sönmeyi önler).
apply(read());

// 2) Sayfa hazır olunca seçiciyi eşitle ve değişiklikleri kaydet.
document.addEventListener("DOMContentLoaded", () => {
  const current = read();
  const radio = document.querySelector<HTMLInputElement>(`input[name="theme"][value="${current}"]`);
  if (radio) radio.checked = true;

  document.querySelectorAll<HTMLInputElement>('input[name="theme"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked || !isTheme(input.value)) return;
      apply(input.value);
      write(input.value);
    });
  });
});
