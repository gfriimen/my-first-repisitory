# AdminCore — Modüler Yönetim Paneli

GitHub Pages üzerinde sıfır yapılandırma ile doğrudan yayınlanabilen, **tamamen modüler**, **hata izolasyonlu** ve **değiştirilebilir backend adaptörlü** yönetim paneli.

## Klasör Yapısı

```
├── index.html                  # Ana giriş dosyası (minimum kabuk)
├── .nojekyll                   # GitHub Pages için Jekyll'i kapatır
├── config/
│   └── site.config.js          # Marka, varsayılan tema/font, backend ve aktif modüller
├── core/
│   ├── app.js                  # Uygulamayı başlatır
│   ├── shell.js                # Giriş ekranı, menü, yönlendirme ve hata koruması
│   ├── module-loader.js        # Modülleri try/catch ile güvenli yükler
│   ├── theme-manager.js        # Tema, vurgu rengi, font ve köşe stili yöneticisi
│   └── event-bus.js            # Modüller arası bağımsız haberleşme
├── backend/
│   ├── backend.interface.js    # Config'e göre aktif adaptörü seçer
│   ├── local.adapter.js        # GitHub Pages için hazır localStorage backend'i
│   └── rest.adapter.js         # Gerçek API / Supabase / FastAPI için hazır şablon
├── modules/
│   ├── dashboard.module.js     # Genel Bakış
│   ├── tasks.module.js         # Görevler (CRUD)
│   ├── notes.module.js         # Hızlı Notlar (CRUD)
│   ├── appearance.module.js    # Canlı Tema, Renk & Font Stüdyosu
│   └── system.module.js        # Modül Aç/Kapat & JSON Yedekleme
└── styles/
    ├── tokens.css              # Tema, renk ve köşe değişkenleri
    ├── base.css                # Temel stiller ve yerleşim
    └── modules.css             # Modül bileşenleri
```

## Nasıl Özelleştirilir?

### 1. Yeni Sayfa (Modül) Ekleme
1. `modules/ornek.module.js` dosyasını oluştur:
   ```js
   export default {
     id: 'ornek',
     title: 'Örnek Sayfa',
     group: 'Çalışma Alanı',
     description: 'Kısa açıklama',
     icon: '',
     async render(ctx) {
       ctx.container.innerHTML = `<h1>Merhaba ${ctx.escapeHtml(ctx.session.username)}</h1>`;
     },
   };
   ```
2. `config/site.config.js` içindeki `modules` dizisine 1 satır ekle:
   ```js
   { id: 'ornek', path: '../modules/ornek.module.js', enabled: true }
   ```

### 2. Bir Sayfayı Sökme / Kapatma
- `config/site.config.js` içinde satırı sil veya `enabled: false` yap — **diğer tüm modüller kesintisiz çalışmaya devam eder.**
- Ya da panel içindeki **Sistem & Modüller** sayfasından tek tıkla açıp kapatabilirsin.

### 3. Yazı Tipi (Font) veya Tema Değiştirme
- Paneldeki **Görünüm & Fontlar** sayfasından canlı olarak değiştirebilirsin.
- Yeni bir Google Font eklemek için `config/site.config.js` içindeki `fonts` nesnesine 1 kayıt eklemen yeterli.

### 4. Gerçek Backend'e Geçiş
- `backend/rest.adapter.js` içindeki URL'leri kendi API'ne göre düzenle.
- `config/site.config.js` içinde `backend.adapter` değerini `'rest'` yap. Hiçbir modülü değiştirmen gerekmez.

## Demo Giriş Bilgileri
- **Kullanıcı Adı:** `admin`
- **Şifre:** `admin123`

## GitHub Pages ile Yayınlama
1. Dosyaları GitHub repona gönder (`git push`).
2. **Settings → Pages → Build and deployment** bölümünden **Deploy from a branch** → `main` → `/ (root)` seç ve kaydet.
