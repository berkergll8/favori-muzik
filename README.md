# favori — Vercel kurulumu

İsim ve tek şarkı alan, Spotify verilerini Kworb üzerinden gösteren Türkçe Next.js uygulaması. QR paylaşımı ve parola korumalı `/admin` paneli dahildir.

## Yayınlama

1. Vercel **Add New → Project** ile `berkergll8/favori-muzik` deposunu içe aktar.
2. **Production Branch: main**, **Root Directory: ./**, **Framework Preset: Next.js**, **Node.js: 22.x** seç.
3. **Output Directory** için eski `dist`, `out` veya `public` override varsa kaldır; Next.js varsayılanını kullan. `vercel.json` kurulum ve derleme komutlarını tanımlar.
4. Vercel **Storage / Marketplace** üzerinden **Upstash Redis** bağla. `KV_REST_API_URL` + `KV_REST_API_TOKEN` veya `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` desteklenir.
5. **Environment Variables → Production** alanına `ADMIN_PASSWORD` (güçlü yönetici parolası) ve `SESSION_SECRET` (en az 32 karakterlik rastgele gizli değer) ekle.
6. **Deploy** ile yayınla. Ortam değişkenleri sonradan değişirse **Redeploy** yap.
7. Deployment **Ready** olduğunda **Visit** bağlantısını aç. `/api/health` adresinde `status: ready` beklenir. `setup_required` eksik yapılandırmayı gösterir; gizli değerler açığa çıkmaz.

Gizli değer oluşturmak için yerelde:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Vercel'de `ALLOW_LOCAL_DATABASE` veya `COOKIE_SECURE=false` tanımlama. Üretim çerezleri HTTPS korumalıdır. Parola, token, `.env.local`, SQLite ve katılımcı kayıtları GitHub'a yüklenmez.

## 404 NOT_FOUND

Bu Vercel ekranı tek başına uygulama kodunun hatalı olduğunu göstermez. Son deployment **Ready** mi, root directory `./` mi, açılan adres son deployment'ın **Visit** bağlantısı mı kontrol et. Eski/silinmiş preview adresini kullanma. Özel alan adı varsa önce `.vercel.app` production adresini dene. Derleme hatası varsa deployment'ın **Build Logs** bölümünü incele.

## Yerel geliştirme

Node.js 22 ile `npm ci` çalıştır. `.env.example` dosyasını `.env.local` olarak kopyala; parola ve oturum gizlisini doldur. Yalnızca yerelde SQLite kullanmak için `ALLOW_LOCAL_DATABASE=true`, `COOKIE_SECURE=false` ayarla. Ardından `npm run dev` ile http://localhost:3000 adresini aç.

## Veri kaynakları ve davranış

- Şarkı araması, kapak ve albüm bilgisi iTunes Türkiye kataloğundan gelir.
- Spotify toplam ve son günlük dinlenme Kworb şarkı sayfasından; sanatçının aylık dinleyicisi Kworb dinleyici tablosundan gelir. API anahtarı gerekmez. Sanatçının aylık dinleyicisi şarkının dinleyicisi değildir.
- Kaynak altı saat önbelleklenir, anlık değildir; kaynak ve mevcut güncelleme tarihi gösterilir. Her sanatçı ve şarkı kapsanmaz. Eksik veri uydurulmaz.
- Aynı adlı birden çok Spotify sürümünde en çok dinlenen kayıt gösterilir; albüm farkı olabileceği belirtilir. Haftalık/yıllık sayı veya aylık dinlenme tahmini üretilmez.
- Katılım, imzalı HttpOnly çerez ve veri tabanındaki atomik tek kayıt kuralıyla korunur. Çerez silmek veya başka tarayıcı kullanmak tekrar katılımı mümkün kılar.
- Ad, şarkı ve gönderim zamanı kalıcı saklanır; yönetici paneli parola gerektirir.
- QR açıldığı sitenin adresini kullanır. Canlı Vercel adresindeki QR canlı siteyi açar. Localhost QR'ı başka telefondan açılmaz.
- Yönetici girişindeki bellek tabanlı deneme sınırı serverless örnekleri arasında paylaşılmaz; üretimde Vercel Firewall üzerinde `/api/admin` oran sınırı eklenebilir.

## Kontroller

```bash
npm test
npm run build
```

GitHub Actions aynı komutları Node.js 22 ve Linux üzerinde çalıştırır. Çalışan sunucuyla ek canlı API testleri için `TEST_BASE_URL=http://localhost:3000` tanımlayarak `npm test` çalıştır.
