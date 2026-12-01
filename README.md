# KabuSoftware Web Sitesi

**KabuSoftware** ve uygulamaları (**Sunnio**, **Revak** vb.) için hazırlanmış bağımsız, sıfır bağımlılıklı statik web sitesi deposu (`C:\Users\talhakabu\source\repos\kabusoftware-site`).

- **Canlı Adres (Cloudflare Pages):** `https://kabusoftware.pages.dev/`
- **GitHub Deposu:** `https://github.com/TalhaKabu/kabusoftware-site.git`

---

## 1. Mağaza Panellerine Girilecek Canlı URL'ler

- **Ana Sayfa / Geliştirici Sitesi (Marketing URL):** `https://kabusoftware.pages.dev/`
- **Genel Destek:** `https://kabusoftware.pages.dev/support/`
- **Sunnio Uygulama Merkezi:** `https://kabusoftware.pages.dev/sunnio/`
- **Sunnio Gizlilik Politikası (Privacy Policy URL):** `https://kabusoftware.pages.dev/sunnio/privacy/`
- **Sunnio Kullanım Koşulları (Terms of Use / EULA URL):** `https://kabusoftware.pages.dev/sunnio/terms/`
- **Sunnio Destek Sayfası (Support URL):** `https://kabusoftware.pages.dev/sunnio/support/`
- **Revak Uygulama Merkezi:** `https://kabusoftware.pages.dev/revak/`
- **Revak Gizlilik Politikası (Privacy Policy URL):** `https://kabusoftware.pages.dev/revak/privacy/`
- **Revak Kullanım Koşulları (Terms of Use URL):** `https://kabusoftware.pages.dev/revak/terms/`
- **Revak Destek Sayfası (Support URL):** `https://kabusoftware.pages.dev/revak/support/`

---

## 2. Güncelleme ve Yayınlama (Cloudflare Pages)

Depo kök dizininden tek komutla canlı siteyi güncelleyebilirsiniz:

```powershell
npx --yes wrangler pages deploy . --project-name=kabusoftware --branch=main
```

GitHub'a göndermek için:

```powershell
git push -u origin main
```

---

## 3. İleride Yeni Bir Uygulama Nasıl Eklenir?

1. `<yeni-uygulama-adi>/` klasörünü oluşturun (`sunnio/` yapısını şablon olarak kullanabilirsiniz):
   - `<yeni-uygulama-adi>/index.html`
   - `<yeni-uygulama-adi>/privacy/index.html`
   - `<yeni-uygulama-adi>/terms/index.html`
   - `<yeni-uygulama-adi>/support/index.html`
2. Ana sayfa olan `index.html` içine yeni uygulamanın kartını ekleyin.
3. Değişiklikleri commit edip GitHub'a pushlayın ve yukarıdaki `wrangler pages deploy` komutuyla Cloudflare Pages'i güncelleyin.
