# favori.

En sevdiğin şarkıyı yaz, listeden seç; albüm kapağını, sanatçısını, türünü ve mevcut dinlenme verilerini gör. Türkçe, mobil uyumlu, sade bir Next.js uygulaması.

## Bilgisayarda çalıştırma

Node.js 22 veya üzeri gerekir.

```bash
npm install
npm run dev
```

Tarayıcıda http://localhost:3000 adresini aç.

## Vercel'de yayınlama

1. Bu klasörü bir GitHub deposuna yükle. `node_modules`, `.next` ve `.env.local` dosyalarını yükleme.
2. Vercel'de **Add New → Project** ile depoyu içe aktar.
3. **Root Directory** bu `package.json` dosyasının bulunduğu klasör olmalı. **Framework Preset: Next.js** seçili kalsın. Vercel varsayılan kurulum ve derleme ayarlarını kullanabilir. Node.js sürümünü **22.x** veya daha yeni desteklenen bir sürüm seç.
4. İstersen `LASTFM_API_KEY` ortam değişkenini ekle (aşağıda açıklanıyor).
5. **Deploy** düğmesine bas. Ortam değişkenini sonradan eklersen yeniden deploy et.

`pnpm-lock.yaml` kilit dosyası dahildir. Vercel depoda bu dosyayı gördüğünde pnpm kullanabilir. npm tercih edersen bu kilidi kaldırıp `npm install` ile oluşan `package-lock.json` dosyasını depoya ekle; tek paket yöneticisi kullan.

## Dinlenme sayıları

Arama ve albüm kapağı için anahtar gerekmez. Last.fm istatistikleri için:

1. https://www.last.fm/api/account/create adresinden bir API anahtarı al.
2. Yerelde `.env.example` dosyasını `.env.local` adıyla kopyala, `LASTFM_API_KEY` değerini doldur.
3. Vercel'de aynı adı **Settings → Environment Variables** alanına ekle. Anahtar yalnızca sunucuda kullanılır; `NEXT_PUBLIC_` öneki ekleme.

Anahtar yokken arama ve şarkı bilgileri çalışır; istatistik alanı bağlantının etkin olmadığını söyler. Şarkı bulunamazsa veya servis hata verirse sayı uydurulmaz. Anahtar eklenmiş canlı Last.fm hesabıyla sayılar bu teslimde doğrulanmadı.

## Verilerin anlamı ve sınırları

- Şarkı, albüm, tür, kapak, süre ve yıl: [iTunes Search API](https://performance-partners.apple.com/search-api). Sonuçlar Türkiye kataloğundandır; her şarkı bulunmayabilir. Kapak yanında şarkının iTunes bağlantısı bulunur. Uygulama ses oynatmaz.
- Toplam dinlenme ve dinleyici: [Last.fm track.getInfo](https://www.last.fm/api/show/track.getInfo). Last.fm kullanıcılarının kaydettiği tüm zamanlar verisidir. Spotify, YouTube veya tüm dünyanın toplam dinlenmesi değildir.
- Bu yöntem şarkının genel günlük, haftalık veya yıllık sayılarını sağlamaz. Bu dönemlere ait grafik veya sahte hesaplama bulunmaz.
- “Kimlerin radarında?” bölümü tür ve varsa Last.fm topluluk etiketlerine dayanan genel bir yorumdur. Yaş, cinsiyet ve ülke dağılımı çıkarılmaz.
- Aramalar sağlayıcılara gönderilir. Şarkı seçimleri uygulamada kalıcı olarak saklanmaz; toplu cevap veri tabanı veya kullanıcı hesabı yoktur.
- Arama yanıtları bir saat önbelleklenir. iTunes'un istek sınırları vardır; yoğun kullanım için ek oran sınırlama gerekebilir.
- Google Fonts kullanılır; yüklenmezse sistemin sans-serif yazı tipine geçilir.

## QR ve avatar

Başlıktaki **QR ile paylaş** düğmesi o anki site adresi için QR üretir. Vercel'de canlı adres otomatik kullanılır; sabit URL ayarı gerekmez. `localhost` QR'ı başka bir telefonda çalışmaz. Kulaklıklı avatar `public/avatar.svg` dosyasındadır.

## Kontroller

```bash
npm test
npm run typecheck
npm run build
```

Çalışan sunucuyla API kontrollerini de çalıştırmak için:

```bash
# macOS/Linux
TEST_BASE_URL=http://localhost:3000 npm test
```

```powershell
# Windows PowerShell
$env:TEST_BASE_URL='http://localhost:3000'
npm test
```

Canlı arama testi internet bağlantısı ve iTunes servisinin erişilebilir olmasını gerektirir.
