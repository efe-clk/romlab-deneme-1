# romlab.dev

Republic of Makers ana sitesi. İçerik **Typst** ile yazılır, [typst-for-web](https://github.com/efe-clk/typst-for-web) (`tfw`) ile web sitesine çevrilir.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `tfw dev --open` | Yerel önizleme, kaydedince tarayıcı yenilenir |
| `tfw build --strict` | `dist/` klasörüne site + arama dizini (uyarılar da hata sayılır) |
| `npm run build` | `src/*.ts` → `themes/rom/assets/js/*.js` (yalnızca TypeScript değişince) |

## Nerede ne var?

| Yol | İçerik |
|---|---|
| `content/` | Türkçe sayfalar (`index.typ`, `projeler.typ`, `hakkinda.typ`, `haberler/`) |
| `content/en/` | İngilizce sayfalar |
| `site.toml` | Site ayarları, menüler, **projeler listesi** (`[[extra.projects]]`) |
| `i18n/tr.toml`, `i18n/en.toml` | Arayüz metinleri (hero, SSS, düğmeler…) |
| `themes/rom/` | Tema: şablonlar (Jinja), CSS, fontlar, derlenmiş JS |
| `src/` | TypeScript kaynakları: tema hafızası, WebGL arka plan |

## Yeni haber

`content/haberler/yeni-haber.typ`:

```typst
#metadata((
  title: "Başlık",
  date: datetime(year: 2026, month: 12, day: 10),
  summary: "Kısa özet.",
  translation_key: "yeni-haber",
))<frontmatter>

Metin…

= Bir bölüm
```

İngilizcesi `content/en/news/` altına aynı `translation_key` ile. Liste, ana sayfa, RSS/Atom, site haritası ve arama kendiliğinden güncellenir.

## Yeni proje

`site.toml`'a bir blok ekle:

```toml
[[extra.projects]]
name = "proje"
url = "https://proje.romlab.dev"
host = "proje.romlab.dev"
status = "live"   # ya da "soon"
tr = "Türkçe açıklama."
en = "English description."
```

## JavaScript

Site JavaScript kapalıyken de tam çalışır: tema seçici (CSS `:has()`), mobil menü (`popover`), SSS (`<details>`), sayfa geçişleri (`@view-transition`). JS açıkken eklenenler:

- **Tema hafızası** (`src/theme.ts`): seçim bütün sayfalarda korunur.
- **WebGL2 arka plan** (`src/hero.ts`): ana sayfada, fareyi izler; "hareketi azalt" ayarına uyar.
- **Arama** (`Ctrl+K` / `⌘K`): Pagefind, tamamen tarayıcıda.

## Yayın (Coolify)

Build Pack **Dockerfile**, port **80**. `Dockerfile`, tfw'nin hazır imajıyla (`ghcr.io/efe-clk/tfw`) siteyi derler ve Caddy ile sunar (güvenlik başlıkları, önbellek, 404). Site `romlab.dev` dışında bir adreste yayınlanıyorsa Coolify'da derleme değişkeni olarak `TFW_BASE_URL` verilir.
