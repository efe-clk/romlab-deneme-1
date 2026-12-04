# romlab.dev

Republic of Makers ana sitesi. Framework, CMS ya da site üretici yok: **düz HTML + modern CSS**.
JavaScript kapalıyken de eksiksiz çalışır.

## Klasör yapısı

| Yol | İçerik |
|---|---|
| `site/` | Yayınlanan sitenin tamamı (Caddy bunu sunar) |
| `site/tr/`, `site/en/` | Türkçe ve İngilizce sayfalar |
| `site/assets/css/style.css` | Tek stil dosyası (tema, düzen, animasyonlar) |
| `site/assets/fonts/` | Inter, Space Grotesk, JetBrains Mono (OFL lisanslı, kendi sunucumuzda) |
| `site/assets/js/theme.js` | `src/theme.ts`'den derlenmiş, isteğe bağlı tema hafızası |
| `src/theme.ts` | Tek TypeScript dosyası |
| `Caddyfile` | Sunucu ayarı: dil yönlendirme, güvenlik başlıkları, önbellek |
| `Dockerfile` | Coolify için |

## JavaScript'siz çalışan özellikler

- **Tema:** açık/koyu/sistem seçici (radyo + CSS `:has()`). JS varsa seçim tüm sayfalarda hatırlanır.
- **Mobil menü:** HTML `popover` özelliği.
- **SSS akordeonu:** `<details name="">` (aynı anda tek açık).
- **Sayfa geçişleri:** CSS `@view-transition`.
- **Kaydırınca beliren bölümler:** CSS scroll-driven animations.
- **Dil:** kök adres (`/`) tarayıcı diline göre `/tr/` ya da `/en/`'e yönlendirilir (Caddy).

## Yeni haber ekleme

1. `site/tr/haberler/romlab-yayinda/` klasörünü kopyala, yeni bir adla kaydet (ör. `yeni-haber/`).
2. İçindeki `index.html`'de başlığı, tarihi, metni ve `canonical`/`hreflang` adreslerini değiştir.
3. `site/tr/haberler/index.html` listesine ve ana sayfadaki "Son gelişmeler" bölümüne bir `<article class="news-item">` ekle.
4. Aynısını `site/en/news/` için yap ve `sitemap.xml`'e iki satırı ekle.

## Yeni dil ekleme

`site/en/` klasörünü kopyala (ör. `site/de/`), metinleri çevir, `lang` ve `hreflang` etiketlerini güncelle. Header'daki dil bağlantısına yeni dili ekle.

## TypeScript

```sh
npm install
npm run build   # src/theme.ts → site/assets/js/theme.js
```

## Yerel önizleme

```sh
cd site && python3 -m http.server 8080
# http://localhost:8080/tr/
```

## Coolify

Build Pack: **Dockerfile**, port **80**.
