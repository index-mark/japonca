# İlk Durak Japonca

Türkçe bilenler için sıfırdan A1 Japonca kursu. Tren hattı gibi on bir durak: hiragana, katakana, tanışma, sayılar, yerler, fiiller, davet, sıfatlar, alışveriş, kanji ve bitiş testi.

*A free beginner (A1) Japanese course for Turkish speakers. Static site: no build step, no tracking, works offline after the first visit.*

## Neler var?

- **Yazma atölyesi:** parmakla ya da fareyle yazılan hiragana, katakana ve 40 kanjiyi çizgi sırası, yönü ve biçimi açısından denetler. Kılavuz çizgileri kapatılabilir.
- **52 etkileşimli alıştırma:** sohbet oyunu, saat kurma, kasada ödeme, harita, takvim, sipariş hazırlama, ek bulma, dinleme ve daha fazlası.
- **30 günlük diyalog:** evde, markette, restoranda, üniversitede, otobüste, eczanede. Dinleme, rol yapma, sözcükler, bir kalıp ve dört soru.
- **Harf oyunları:** Yazma sayfasının altında, şıklı ya da yazarak sekiz oyun, 60 saniyelik hızlı tur ve hata kaydı.
- **Bugünün hattı ve damga defteri:** günde üç kısa durak, gün serisi ve toplanan 22 istasyon damgası.
- **Çalışma süresi:** üstteki saat düğmesiyle başlar, duraklar ve sıfırlanır.
- **Telefonda:** menü altta durur, sözcük kartı kaydırılır (sağa “Biliyorum”, sola “Tekrar sor”), çizim alanı tek ekrana sığar.
- **Ana ekrana eklenir:** telefonda ya da bilgisayarda kendi simgesiyle, tam ekran ve internetsiz çalışır. Sayfanın altındaki “Ana ekrana ekle” düğmesi adımları gösterir (iPhone: Safari → Paylaş → Ana Ekrana Ekle).
- **Gündüz / gece:** üstteki ay/güneş düğmesiyle değişir, seçim hatırlanır.
- **Türkçeye göre anlatım:** Japonca ekler Türkçe eklerle aynı renkte eşleştirilir.
- **Sözcükler ve ifadeler:** durak sözcükleri, sık kullanılan ifadeler ve günlük kelime listeleri; aranabilir liste ve iki yönlü kartlar.
- **Günün tekrarı:** önce yanlış yapılan sorular, sonra yalnızca çalışılan konular aralıklı tekrarla yeniden sorulur.

## Siteyi yayına alma

1. GitHub’da **New repository** ile bir depo aç. Ad olarak `ilk-durak-japonca` yazabilirsin. Ücretsiz hesapta depo **Public** olmalı.
2. Depoda **Add file → Upload files** seç. Bu klasörün **içindekilerin hepsini** (`index.html`, `css`, `js`, `fonts`, `img`, `licenses` ve diğerleri) sayfaya sürükle, sonra **Commit changes** de. `index.html` deponun en üstünde görünmeli, bir alt klasörde değil.
3. **Settings → Pages** sayfasını aç. **Source** için **Deploy from a branch**, dal için **main**, klasör için **/(root)** seç ve **Save** de.
4. Birkaç dakika sonra adres aynı sayfada çıkar: `https://KULLANICI-ADIN.github.io/ilk-durak-japonca/`

### Paylaşım görseli (isteğe bağlı)

Bağlantı WhatsApp ya da X gibi yerlerde paylaşılınca resmin her zaman çıkması için tam adres gerekir. `index.html` içinde şu satırı bul:

```html
<meta property="og:image" content="img/paylasim.png" />
```

`img/paylasim.png` yerine kendi tam adresini yaz: `https://KULLANICI-ADIN.github.io/ilk-durak-japonca/img/paylasim.png`

## Bilgisayarda deneme

`index.html` dosyasına çift tıklaman yeterli. Çevrimdışı çalışma özelliği yalnızca internetteki adreste devreye girer.

## Dosyalar

| Dosya | Ne işe yarar? |
|---|---|
| `index.html` | Bütün ders metinleri |
| `css/style.css` | Görünüm; renkler dosyanın başında |
| `js/app.js` | Sitenin davranışı: yönlendirme, ses, çizim denetimi, alıştırmalar |
| `js/data.js` | Sözcükler, sohbetler ve alıştırma verileri |
| `js/diyaloglar.js` | 30 diyalog: satırlar, sözcükler, kalıplar ve sorular |
| `js/strokes.js` | Çizim sırası verisi (KanjiVG) |
| `fonts/` | Sitenin kendi yazı tipleri |
| `sw.js` | İlk ziyaretten sonra internetsiz açılmayı sağlar |
| `manifest.webmanifest` | Ana ekrana eklenince kullanılan ad, simgeler ve kısayollar |
| `sw.js` | İnternet yokken sitenin açılmasını sağlar |
| `404.html` | Yanlış adreste çıkan sayfa |

## Ses ve gizlilik

- Seslendirme ziyaretçinin cihazındaki Japonca sesle yapılır; cihazda Kyoko sesi varsa (Mac, iPhone, iPad) hep o kullanılır. Cihazda hiç Japonca ses yoksa site bunu söyler ve dinleme alıştırmalarını yazıyla gösterir. Bazı tarayıcıların sesleri internet üzerinden çalışır; o durumda okunan Japonca metin tarayıcının ses hizmetine gidebilir.
- Site çerez kullanmaz, ziyaretçi izlemez, hiçbir sunucuya veri göndermez. İlerleme yalnızca tarayıcıda saklanır; sayfanın altındaki düğmelerle yedeklenir, geri yüklenir ya da silinir.

## Lisanslar

Çizim sırası verisi **CC BY-SA 3.0**, yazı tipleri **SIL OFL 1.1** lisanslıdır. Ayrıntılar ve korunması gereken künye: [licenses/UCUNCU-TARAF.md](licenses/UCUNCU-TARAF.md).

Sitenin geri kalanı için henüz bir lisans seçilmedi. Başkalarının kullanmasına izin vermek istersen depoya bir `LICENSE` dosyası ekleyebilirsin.
