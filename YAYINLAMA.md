## Spotify verisi güncellemesi

Dinlenme verileri artık API anahtarı gerektirmeden Kworb üzerinden alınır. LASTFM_API_KEY gerekli değildir. Şarkı toplamı, son günlük dinlenme ve sanatçının aylık dinleyicisi ayrı gösterilir. Kaynak tüm sanatçıları ve şarkıları kapsamayabilir; kaynak erişilemezse sayı uydurulmaz. Aynı adlı sürümlerde en çok dinlenen kayıt seçilir ve arayüz bunu açıklar. QR, window.location.origin kullanır; Vercel canlı adresi otomatik kodlanır. Canlı Vercel dağıtımı henüz yapılmadı.

# Yeni katılım ve yönetici paneli

Girişte ad sorulur. Şarkı aramasının ardından listeden bir şarkıya basmak seçimi kalıcı olarak gönderir. Aynı tarayıcının imzalı HttpOnly çerezi ve veri tabanındaki benzersiz kayıt tekrar göndermeyi engeller. Çerez silinirse veya başka tarayıcı kullanılırsa yeniden katılım mümkündür.

`/admin` paneli parola korumalıdır. Liste API'si de oturum kontrolü yapar. Yerel parola proje dışında teslim edilen `favori-yonetici.txt` dosyasındadır. Bu dosyayı ve `.env.local` dosyasını paylaşmayın veya GitHub'a yüklemeyin.

## Vercel için gerekli ortam değişkenleri

- `ADMIN_PASSWORD`: yalnızca size ait güçlü bir parola.
- `SESSION_SECRET`: en az 32 karakterlik rastgele gizli değer.
- `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN`: Vercel Marketplace üzerinden bağlayacağınız Upstash Redis veri tabanının REST bağlantı bilgileri.
- `COOKIE_SECURE=true`.
- `ALLOW_LOCAL_DATABASE=false`.
- `LASTFM_API_KEY`: dinlenme sayılarını açan Last.fm anahtarı.

Veri tabanı bağlanmadan Vercel'de katılım alınmaz; geçici dosyaya yazılıp kaybolmasına izin verilmez. Yerelde `ALLOW_LOCAL_DATABASE=true` ile `.data/favori.sqlite` kullanılır. Bu dosya kişisel kayıtlar içerir; Git ve ZIP paketine alınmaz.

## Dinlenme verisinin durumu

Spotify'ın resmi Web API şarkı nesnesi dinlenme sayısı sunmaz. Last.fm bağlantısı anahtar olmadan etkin değildir; açık sayfadan veri alma denemesi erişim engeliyle sonuçlandı. Bu nedenle anahtar eklenmeden sayılar gösterilmez. Aylık ortalama için doğrulanmış bir dönem verisi kaynağı henüz bağlanmadı. Toplamı aylığa bölerek sahte bir ortalama üretilmez.

Bu belge önceki README'deki kayıtların saklanmadığı açıklamasını geçersiz kılar: artık ad, şarkı ve gönderim zamanı kalıcı olarak saklanır ve yöneticiye gösterilir. Ziyaretçi formunda bu durum belirtilir.

Yerel giriş denemelerinde IP başına kısa süreli deneme sınırı bulunur. Vercel üretim ortamında dağıtık denemelere karşı Vercel Firewall üzerinde `/api/admin` için oran sınırı da yapılandırın. Yönetici paneli parola ve imzalı oturum çereziyle korunur.
