# Brick Breaker AI — web projesi

Tarayıcıda çalışan, kaotik bir tuğla kırma oyunu: lanetler, boss'lar, 16 kapsül, sonsuz temalar, müzikle senkron efektler, botlarla ve arkadaşlarla (WebRTC, sunucusuz) kapışma, dereceli lig, istatistikler, başarımlar, bölüm seçimi ve günlük meydan okuma. Kurulum gerektirmez; modüllere ayrılmış, testli ve tek dosyaya derlenebilen proje sürümüdür.

## Hızlı başlangıç

| Ne | Nasıl |
|---|---|
| Oyna | `index.html`'i çift tıkla (ya da `xdg-open index.html`) — sunucu, internet, kurulum gerekmez |
| Uygulama olarak kur / çevrim dışı oyna | `npm start` → <http://localhost:8080> → tarayıcıda "Uygulamayı yükle"; bir kez açıldıktan sonra internetsiz de çalışır |
| Tek dosya üret | `npm run build` → `dist/index.html` (okunaklı) ve `dist/brickbreaker.min.html` (sıkıştırılmış, ~816 KB; 25 dilin çevirileri dahil) |
| Test et | `npm test` → 47 özellik testi başsız Chromium'da (Node 22+, Chromium/Chrome) |
| Yayınla | `npm run release` → test + derleme + ana oyun dosyasını güncelleme |

`npm start`, `npm test` ve okunaklı derleme hiçbir bağımlılık istemez. Yalnızca sıkıştırılmış derleme için bir kez `npm install` (esbuild) gerekir.

## Yapı

```
index.html            HTML iskeleti; betikleri sırayla yükler
css/style.css         tüm stiller (renkler temadan gelen CSS değişkenleri)
js/core.js            tuval, sabitler, renk / çizim / DOM yardımcıları, yazı sığdırma (fitFont), kalıcı kayıt
js/lang/keys.js       dil anahtarları (Türkçe kaynak metinler; tools/i18n.mjs üretir)
js/lang/<kod>.js      24 dilin çevirileri (kimlik → metin)
js/i18n.js            dil seçimi, tr() çevirisi, RTL, statik HTML çevirisi
js/themes.js          28 hazır tema, tema yönetimi, sonsuz rastgele tema üreteci
js/settings.js        ayar tablosu: varsayılanlar + doğrulama + ayarlar panelinin satırları
js/audio.js           Web Audio ses motoru, olay sesleri tablosu, raket sesleri
js/levels.js          29 bölüm: 11 harita (2 boss) + CORE/BREAK + Tünel Fırtınası + CR7 Koridoru + Mikro/Mozaik/Adalar duvarları + 9 şekil duvarı + H Duvarı, Ejder Arenası, Labirent
js/state.js           oyun durumu, varlık listeleri, top matematiği
js/flow.js            bölüm kurma, oyun başlatma, can/bölüm geçişleri, duraklatma
js/effects.js         parçacık, parça, çatlak, yıldırım, yazılar, sarsıntı
js/physics.js         kapsül tablosu, tuğla hasarı, duvar bölgeleri, top, lazer, kara delik, boss
js/campaign.js        kampanya: 8 dünya × 5 bölüm, yıldızlar, kilitler, panel
js/tunnel.js          piksel duvarlar (12–29. bölümler: CORE/BREAK, Tünel Fırtınası, CR7 Koridoru, Mikro/Mozaik/Adalar, şekil duvarları, H Duvarı, Ejder Arenası, Labirent): ızgara, çelik tüneller/kaburgalar, zincir reaksiyon, +3/x3/ok/ateş/sayı/eksi/yıldız küpleri, siluet düşmanlar, kazanma ekranı
js/curses.js          22 lanet: zamanlayıcı, etkiler, çizimleri
js/update.js          sabit adımlı (120 Hz) dünya güncellemesi
js/render.js          tuğla sprite'ları, dünya, HUD, durum ekranları
js/music.js           arka plan medyası, müzik analizi (vuruş/BPM), şarkıya özel efektler
js/ui.js              araç çubuğu, paneller, tema stüdyosu, klavye/fare/dokunma, tam ekran
js/career.js          kariyer: dereceli lig (Elo, rütbeler, terk cezası), sayaçlar, maç geçmişi, başarımlar, bildirimler
js/pacts.js           lanet paktı: bölüm başında risk/ödül seçenekleri ve çarpanları
js/lastchance.js      son top bahsi: tek seferlik devam + lanet bedeli
js/perf.js            grafik kalitesi (Otomatik/Yüksek/Düşük), kare süresi izleyicisi
js/editor.js          bölüm editörü: ızgara, palet, ayna, geri al, boss, şablon, kayıt, BBL1 kodu ve #bbl= bağlantısı, test koşusu
js/director.js        dramaturg: bölüm görevleri, nefes/gösteri anları
js/codex.js           koleksiyon: lanet/tuğla/boss kartları ve kart seviyeleri
js/ghost.js           hayalet koşu: en iyi koşu kaydı, oynatma ve paylaşım kodu
js/weekly.js          haftalık kaos tohumu: tohumlu koşu ve sonuç kodu
js/songlevel.js       şarkıdan bölüm: BPM/bas/tiz analiziyle bölüm üreteci
js/challenge.js       meydan okuma: günlük koşu, bölüm seçimi, pratik, hayalet, haftalık, şarkı bölümü
js/versus.js          kapışma: botlar, dereceli maç, saldırılar, WebRTC, liderlik tablosu, rakip paneli
js/main.js            ana döngü, servis çalışanı kaydı
sw.js, manifest.webmanifest, favicon.svg   uygulama olarak kurulma ve çevrim dışı çalışma
tools/build.mjs       tek dosyaya derleme (+ esbuild ile sıkıştırma)
tools/serve.mjs       bağımlılıksız yerel sunucu
tools/i18n.mjs        dil anahtarlarını çıkarır, keys.js'i günceller, 24 dili denetler
tests/                test sürücüsü (Chrome DevTools Protocol) ve özellik testleri
```

**Neden ES modülü değil?** Oyun, modüllerin ortak kullandığı tek bir durum üzerinde çalışır. Dosyalar sırayla yüklenen klasik betiklerdir ve aynı kapsamı paylaşır. Böylece oyun `file://` ile çift tıklayınca açılır (ES modülleri sunucu ister), derleme de dosyaları olduğu gibi birleştirip tek dosya üretebilir. Yükleme sırası `index.html`'deki sıradır; yeni dosya eklenirse oraya ve `sw.js` listesine eklenmelidir (derleme eksikse uyarır).

## Derleme

```
npm run build                         # dist/index.html + dist/brickbreaker.min.html
node tools/build.mjs --out yol.html   # okunaklı tek dosyayı ayrıca başka bir yere de yaz
```

Okunaklı tek dosyada her bölümün başında kaynak dosyanın adı yazar. Ana oyun dosyası (`/run/media/albas/albas/brickbreakerai/index.html`) da bu derlemedir.

## Testler

`npm test` her testi temiz kayıtlı (boş localStorage) yeni bir sayfada çalıştırır; sayfadaki herhangi bir JS hatası testi düşürür. Kapsam:
- **Oyun:** yükleme ve özellik envanteri; servis, oynanış, can, oyun sonu, duraklatma; koşu sayaçları ve pratikte kayıt dışı kalma; 16 kapsülün her biri; duvar bölgeleri, falso ve SMASH; tüm tuğla türleri; boss; kara delik, ÇILGIN MOD, lazer ve kalkan; 25 dil (her dil eksiksiz ve yer tutucuları uyumlu, html lang/dir ve RTL, dil seçici, tüm ekranlar ve panellerin her dilde hatasız ve tuvale sığarak çizilmesi, çevrilmemiş Türkçe metin kalmaması); CORE/BREAK (3379 turuncu çekirdek, x3/↔ küpleri, ALL CLEAR saçılımı); Tünel Fırtınası (piksel duvar, tünelde taşınma, içeriden oyma ve zincir, +3/x3 küplerin raketle yakalanması, 300 top sınırı ve akıcılığı, kırılmaz çelik, kazanma ekranı, sonraki bölümde kapanma, panelden pratik); CR7 Koridoru (tam mavi duvar, dar koridor, ok/ateş küpleri, dar raket, CR7 koreografisi, kazanma saçılımı); Mozaik ve Adalar duvarları (fayans salınımı, tek ton fayanslar, elmas adalar, çelik çekirdekler, saçılım); Kampanya (40 bölümün geçerliliği, yıldız hesabı, kilitler, boss'lar, panel, kalıcılık, liderlik); Mikro Duvar (minik tuğlalar, çelik kaburgalar, boşluklar); Şekil Duvarları 18–26 (simetrik hatlar, kapıdan giriş, kanallar, küpler, kazanma); Kolay/Orta/Zor modları; Hayatta Kalma, BOMBA kapsülü ve duvar başarımları.
- **Meydan okuma:** bölüm kilidi, pratik başlatma, günlük tek deneme, günlük kurallar, seri/tarih hesabı, kalıcılık ve bozuk kayıt.
- **Lanetler:** 22 lanetin her biri, ayrıntılı davranışlarıyla.
- **Yeni nesil:** altı yeni tuğla türünün tümü (ikiz çift kırımı, kalkan aşınması, buz dondurması, virüs güçlendirmesi, şifa nabzı, yenilenme); günlük/haftalığa tohumdan simetrik yordamsal haritalar, SERT TUĞLALAR ve VİRÜS SALGINI paktları, Düşen Duvar laneti, ritm bonusu ve yeni dramaturg görevleri.
- **Temalar ve görünüm:** üreteç, stüdyo, paylaşım kodu; 35 görünüm seçeneği ve sayfa yenilenince kalıcılık.
- **Müzik:** sentetik şarkılarla vuruş, BPM ve profil.
- **Rekabet:** bot kapışması ve bot dengesi; iki sayfa arasında gerçek WebRTC bağlantısıyla çevrim içi kapışma (puanların paylaşılması ve iki tarafta puan güncellemesi dahil).
- **Kariyer:** dereceli lig (lig sınırları, Elo, puana göre bot gücü, kazanınca/kaybedince puan, yarıda bırakma ve sayfa yenileme cezası); sayaçlar, anında açılan başarımlar, galibiyet serisi, kariyer paneli, sayfa yenilenince kalıcılık, sıfırlama.
- **Tutundurma:** lanet paktı seçimi/çarpanları, son top bahsi, dramaturg görevleri, koleksiyon kartları ve lanet direnci, hayalet kaydı/oynatma/kodu, haftalık tohumun deterministik koşusu ve sonuç kodu, şarkıdan bölüm üreteci/kodu.
- **Performans ve mobil:** fırtınada tek top sprite'ı ve çizim süresi sınırı, düşük kalitede 1× piksel ve önbellek yenileme, otomatik düşürmenin yalnızca oyun sırasında ve yavaşken devreye girmesi, göreli/mutlak dokunmatik (gerçek dokunma olaylarıyla).
- **Erişilebilirlik:** renk körü paleti ve parlaklık farkı, parlama azaltma (flaş ve yanıp sönme yok), klavyeyle panel açma/Tab döngüsü/Esc ile odağın geri dönmesi, odaktaki düğmede boşluğun oyunu başlatmaması, 2 tuşuyla pakt seçimi, ekran okuyucu duyuruları.
- **Arayüz uçtan uca:** editörün bütün düğmeleri gerçek tıklamayla, `#bbl=` bağlantısıyla sayfa açılışı; sentetik 120 BPM WAV dosyasının çözülüp analiz edilmesi, bozuk dosya reddi, şarkı kodu/yükle/başlat düğmeleri; hayalet kodu al/yükle/sil ve bozuk kod.
- **Fuzz:** tohumlu (20261105) 40 rastgele editör bölümü (her tuğla türü, kayan sıralar, boss) × rastgele kapsül, lanet ve pakt; toplar geçerli kalır, tuğla canı, skor ve can sınırların içinde kalır.
- **Bölüm editörü:** fareyle boyama, ayna, geri al, kayan sıra, boss kilidi, şablon, kaydet/sil, kod ve bağlantı gidiş-dönüşü, bozuk kod reddi, test koşusunun pratik sayılması, bitişte oyun sonu ve editöre dönüş.

```
npm test                                  # projeyi test et
node tests/run.mjs dist/index.html        # derlenmiş tek dosyayı test et
node tests/run.mjs --only "Lanet"         # adında "Lanet" geçen testler
npm run test:dist                         # iki derlemeyi birden test et
npm run coverage                          # testleri kod kapsamı ölçümüyle çalıştır (dosya başına satır %, eksik satırlar)
npm run test:visual                       # görsel regresyon: 5 ekran × 3 dil (tr, ar, ja) kayıtlı görüntülerle
npm run test:visual -- --update           # bilerek yapılan görsel değişiklikten sonra kayıtlı görüntüleri yenile
```

**Görsel regresyon** (`tests/visual.mjs`): menü, servis, boss, 300 topluk fırtına ve oyun sonu ekranları sabit tohum ve sabit zamanla çizilir, `tests/visual/` içindeki PNG'lerle piksel piksel karşılaştırılır (kanal farkı 48'i aşan piksel oranı %0.5'i geçerse fark). Farkta yeni görüntü ve kırmızı işaretli fark görüntüsü `tests/visual/out/` içine yazılır. Yazı tipleri makineye göre değiştiği için kayıtlı görüntüler bu makineye özgüdür; CI'da çalışmaz.

**Kod kapsamı** (`--coverage`): Chrome'un hassas kapsamıyla (Profiler) her test sayfasında çalışan baytlar toplanır; dil dosyaları hariç her `js/*.js` için satır kapsamı ve hiç çalışmamış satır aralıkları yazılır. Test sayfası yenilenmeden önce de toplanır. Son ölçüm (2026-11-06): **%92.3** (4441/4809 satır); en düşükler `versus.js` %74 (WebRTC bağlantı hataları), `songlevel.js` %78, `ui.js` %82.

Chromium yolu farklıysa: `BB_CHROME=/yol/chrome npm test`.

Testler kaynak dil Türkçe ile çalışır (sürücü her sayfada `bb_lang` = `tr` yazar); dil testi 25 dilin her birini ayrıca yükleyip denetler.

## Yayın ve CI

```
npm run release                         # test + derleme + ../brickbreakerai/index.html
node tools/release.mjs --no-ai          # yalnızca dist/ üret
node tools/release.mjs --ai-out yol     # kopyayı başka bir yola yaz
```

`npm run release` önce testleri çalıştırır, sonra `dist/index.html` ile
`dist/brickbreaker.min.html` dosyalarını üretir ve okunaklı tek dosyayı ana oyun kopyasına yazar.
Ana oyun klasörü yoksa kopyalama atlanır.

GitHub Actions (`.github/workflows/ci.yml`) her push ve pull request'te Node 22 + Chrome kurar;
`npm test`, `npm run build` ve `dist/index.html` testlerini çalıştırır.

## Kayıtlar (tarayıcıda, localStorage)

`bb_settings` (ayarlar) · `bb_theme_cur` / `bb_custom_themes` (tema) · `bb_highscore` · `bb_muted` · `bb_song_profiles` (şarkı profilleri) · `bb_versus` (rekabet ayarları) · `bb_leaderboard` (liderlik tablosu) · `bb_career` (dereceli puan, sayaçlar, maç geçmişi, başarımlar) · `bb_daily` (günlük meydan okuma: bugünkü skor, en iyi, seri) · `bb_codex` (koleksiyon kartları) · `bb_ghost` (en iyi hayalet koşu) · `bb_weekly` (haftalık tohum: en iyi, sonuç, deneme) · `bb_mylevels` (editörde kaydedilen bölümler) · `bb_campaign` (kampanya yıldızları ve kilitleri) · `bb_lang` (dil seçimi).

## Kontroller

- **Fare / dokunma** veya **← → / A D**: raket hareketi
- **Boşluk / tıklama / dokunma**: topu fırlat (YAPIŞ kapsülünde yakalanan topu bırak); menü, duraklatma ve oyun sonu ekranlarında ilerlet
- **P / Esc**: duraklat (sekme değişince otomatik duraklar); bir panel açıksa **Esc** paneli kapatır
- **T**: sıradaki tema · **R**: sonsuz rastgele tema · **F**: tam ekran (🖥️ düğmesi de)
- **Araç çubuğu** (tuvalin altında): 🔊 sesler · 🎨 tema · 🎲 rastgele tema · 🖌️ tema stüdyosu · 🎯 meydan · ⚔ rekabet · ✏️ editör · 🏅 kariyer · ⚙️ ayarlar · 🖥️ tam ekran. Paneller ekranın ortasında açılır, aynı anda tek panel açık kalır; ✕, Esc ya da dışarı tıklamak kapatır, panel açıkken oyun arkada duraklar.
- **⚙️ Ayarlar**: efekt ses seviyesi, raket sesi, ekran sarsıntısı (Açık/Azaltılmış/Kapalı — `prefers-reduced-motion` açıksa varsayılan Azaltılmış), **mod** (Kolay / Orta / Zor; yalnızca yeni oyunda uygulanır — menü ekranındaki haplardan da seçilir), lanet yoğunluğu, **Lanet Paktı**, **Dramaturg**, **Hayalet koşu**, HP noktacıkları (tuğlada kalan can noktası; WCAG göreli parlaklığına göre temaya kontrastlı renk). Tümü kalıcı.

## Mekanikler

- **Raket fiziği:** ortaya yakın vuruş topu dik yukarı, uçlara yakın vuruş 60°'ye kadar eğik gönderir. Her raket vuruşunda top %1.5 hızlanır (bölüm hızının 1.3 katına kadar), can/bölüm başına sıfırlanır.
- **Tünelleme yok:** fizik 120 Hz sabit adımla işler, hızlı top alt adımlara bölünür.
- **Falso:** raket hareket ederken vurursan top raketin hızı kadar falso alır ve kavis çizerek uçar (topun üstünde dönen çizgi). Falsolu top duvara/tavana çarpınca sekme açısı falsoya göre sapar (aynı vuruş 25°–65° arası çıkabilir), falso tersine döner ve zayıflar.
- **SMASH:** raketin en ucuyla (%20) vuruş topa geçici hız patlaması verir.
- **Duvar bölgeleri:** yan duvarlarda parlayan şeritler, bölüm ilerledikçe çoğalır (bölüm numarasıyla tohumlanır, her oynayışta aynı): **tampon** (pembe, oklu: pinball gibi fırlatır, ×1.6 hız + rastgele sapma) · **falso** (yeşil: topa sert kavis verir) · **portal** (mor, 3. bölümden itibaren: soldan giren top sağ duvardaki eşinden aynı yönde çıkar).
- **Yatay sekme koruması:** top hiçbir zaman yataya 16°'den fazla yaklaşmaz, duvarlar arasında sonsuza dek sekmez.
- **Tuğla türleri:** 1–3 vuruş (mavi/sarı/kırmızı; hasar aldıkça renk yumuşar, çatlaklar ve kenarlardan kopuk parçalar belirir), **X** kırılmaz (gri, bölüm bitirmek için kırılması gerekmez), **E** patlayıcı (turuncu; kırılınca çevresindeki tuğlaları da patlatır, zincirlenir), **Z** elektrik (mor, 2 vuruş; her vuruşta en yakın 3 tuğlaya yıldırım, yıldırım yiyen elektrikli tuğla bir kez daha zincirler), **$** altın (2 vuruş; ×10 puan, altın yağmuru, kesin iyi kapsül), **+** çoğaltan (yeşil; kırılınca aşağı doğru yeni top). Satırın 11. karakteri `>` ise o sıra sağa sola kayar.
- **Yeni nesil tuğlalar (2/6/9/11. bölümlerde):** **H** yenilenen (turkuaz; yarım kalırsa ~6 sn'de 1 canını geri kazanır), **A** kalkanlı (lacivert plaka; topu 4 vuruşta aşındırır, ateş ve lazer kalkanı hemen söker), **T** ikiz (pembe; aralarında nabızlı ışın vardır, biri kırılınca eşi de dağılır), **I** buz (açık mavi; kırılınca komşularını dondurur: +2 can ve buz kılıfı, ateşte anında erir), **V** virüs (limon yeşili; ~5 sn'de bir en zayıf komşusunu +1 can güçlendirir, erken yok edilmezse duvar sertleşir), **S** şifacı (mercan; boss varsa boss'u, yoksa yaralı komşusunu onarır). Yeni türden kırılan tuğlalar kariyerde **Yeni tür tuğla** sayacına ve koleksiyon kartlarına işler.
- **Combo:** rakete dokunmadan üst üste kırılan her tuğla çarpanı büyütür (x8) ve kırılma sesi perde perde inceler (sert tuğlalar daha tok sesle kırılır). Skor = 10 × dayanıklılık × çarpan. 5/8/15/20/30 combo'da ekranda dev yazı çıkar. 3 vuruşluk tuğlalar son vuruşta mikro an-donması ve biraz daha güçlü sarsıntıyla dağılır.
- **ÇILGIN MOD:** 10 combo'da 6 sn boyunca tüm toplar ateş topu olur, puanlar ×2, tahta gökkuşağına döner.
- **Bölümler:** 29 bölüm `LEVELS` dizisinde. İlk 11'i harita (satır = sıra, karakter = tuğla türü): 5. ve 10. bölüm boss, 11. bölüm *Siber Labirent*. Sonraki 18'i piksel duvar: 12 **CORE/BREAK**, 13 **Tünel Fırtınası**, 14 **CR7 Koridoru**, 15 **Mikro Duvar**, 16 **Mozaik Duvar**, 17 **Adalar Duvarı**, 18–26 **Şekil Duvarları**, 27 **H Duvarı**, 28 **Ejder Arenası**, 29 **Labirent** (hepsi aşağıda). Sonrası döngü, bölüm başına top hızı +%7, her turda boss canı +%50.
- **Boss:** *Tuğla Kral* (40 can) ve *Demir İmparator* (70 can). Sağa sola gezer, gözleriyle topu izler, rakete nişanlı mermi atar (değerse raket 2.5 sn sersemler ve küçülür). Canı yarıya inince öfkelenir: hızlanır, üçlü yelpaze atar, altına yeni tuğlalar diker. Her 6 isabette iyi kapsül düşürür. Ölünce ağır çekim patlama + 5000 puan.
- **Güç kapsülleri** (tuğla kırılınca %16 ihtimal): **BOMBA** anında rastgele bir hedefin çevresini patlatır (piksel duvarda 7×7 alan + zincir), **GENİŞ** raket 10 sn · **ÇOKLU** her toptan 2 kopya (en çok 8 top) · **YAVAŞ** 8 sn · **ATEŞ** 6 sn top kırılabilir tuğlaları sekmeden deler · **LAZER** 8 sn raketten otomatik lazer (boss mermilerini de vurur) · **YAPIŞ** 10 sn top rakete yapışır, tıkla bırak (2.5 sn sonra kendisi kalkar) · **DEV** 10 sn kocaman top, 2 hasar · **KALKAN** alt kenarda 3 kurtarış · **DELİK** 7 sn topları büken kara delik; çok yaklaşan topu fırlatır, sonunda çöküp çevresindeki tuğlaları yutar · **+CAN** (en çok 9) · **KAOS?** rastgele herhangi biri.
- **Kötü kapsüller** (kırmızı, kesikli çerçeve): **TERS** 6 sn kontroller ters · **MİNİ** 8 sn küçük raket · **HIZ** 6 sn top ×1.3 · **LANET** hemen bir lanet çağırır. Yakalamak cesaret ister: +250 puan.
- **Ağır çekim:** son tuğla kırılınca ve boss ölünce zaman yavaşlar, ekran hafif yakınlaşır; büyük patlamalarda an donması.
- **Efektler:** her isabette tuğla bir an parlar ve rengi yeni durumuna yumuşakça geçer; kırılmada parçacık + dönen parçalar; kenar vuruşu/patlama/kayıp ekranı sarsar; top izi. Müzik çalarken vuruşa denk gelen kırışlar **RİTİM! +15** bonusu verir.
- **Cila:** bölüm açılışında tuğlalar çapraz dalga ile belirir; raket hızına göre eğilir, top değince squash yapar; fırlatma bekleyen topa genişleyen hedef halkası; duyuru yazılarının arkasında zemin hapı; bölüm sonunda ve yeni rekorde konfeti; can kaybında kenarlarda sönen kırmızı vinyet; oyun sonu kartında skor yukarı sayar; menü başlığı nabız gibi parlar ve gösterge yeni nesil tuğlaları tanıtır; pakt/koleksiyon/rakip kartları hover'da kalkar.
- **Rekor:** `localStorage` (`bb_highscore`), oyun sonunda "YENİ REKOR" işareti.

## CORE/BREAK (12. bölüm) — "NOT SO FAST"

Koyu arka planda **tam 3379 turuncu piksel tuğladan** oluşan, eş merkezli halkalı **dairesel çekirdek**. Çelik yok, tünel yok — saf öğütme.

- **Küpler (çekirdeğin altında):** 🟠 **x3** topları üçe katlar · 🟢 **↔** raket 10 sn genişler. Yakalanan küpler birkaç saniye sonra yeniden belirir — çok denemede **biriktir**.
- Hepsini temizle: **ALL CLEAR!** + toplar sahaya saçılır.
- Meydan panelindeki **🟠 Core/Break'i oyna** düğmesiyle her zaman pratik.

## Tünel Fırtınası (13. bölüm)

- **Piksel duvar:** sahanın üst yarısı yaklaşık **3000 küçük mavi piksel tuğladan** oluşan tek bir duvardır. Her tuğla tek vuruşta kırılır. Duvar bölüm başında yukarıdan aşağı belirir.
- **Çelik tüneller:** duvarın içinden **kırılmaz gri çelik** iki tünel geçer: solda **L**, sağda **sarmal**. Girişleri duvarın altına açılır, içlerindeki oklar akış yönünü gösterir.
- **Tünele gir, içeriden oy:** tünele giren top boru gibi hızlanarak çıkışa taşınır ve duvarın içine fırlar. Tünelden çıkan top kırdığı her tuğlada **zincir reaksiyon** başlatır: komşu pikseller tutuşup dalga dalga kırılır, çelik dalgayı durdurur. İlk zincir en büyüğüdür (**ZİNCİR REAKSİYON!**).
- **Küpler:** her tünel çıkışında üst üste iki küp durur: **sarı +3** ve **turuncu x3**. Top küpe değince küp düşer; **raketle yakala**. **+3** raketten üç yeni top fırlatır, **x3** sahadaki her topu üçe katlar (en çok **300 top**). Yakalanan ya da kaçan küp birkaç saniye sonra çıkışta yeniden belirir.
- **Top fırtınası:** 30 topu geçince **🌪 TOP FIRTINASI!** başlar, ekran mavi nabızla atar. 300'e ulaşınca **MAKSİMUM** duyurulur. Sol altta top sayacı görünür.
- **Final:** duvarın son %3'ü kalınca kalan pikseller kendiliğinden tutuşur (**FİNAL ZİNCİRİ!**), son kırıntıları kovalamak gerekmez. Duvar bitince **"Congratulations / You win!"** kartı açılır, **3 yıldız** sırayla zıplayarak dolar (+3000 puan, en yüksek top sayısı).
- **Nereden oynanır:** klasik oyunda CORE/BREAK'ten (12. bölüm) sonra gelir. **🎯 Meydan → 🌀 Tünel Fırtınası'nı oyna** ile her zaman pratik olarak açılır.

## Modlar (Kolay / Orta / Zor)

Menü ekranındaki üç hapla veya Ayarlar → Zorluk'tan seçilir; **yalnızca yeni oyunda uygulanır** (oyun ortasında ayar değiştirmek koşuyu bozmaz). Mod yalnız hız ve can değil, oyunun dokuzunu da değiştirir:

| | Kolay | Orta | Zor |
|---|---|---|---|
| Top hızı | ×0.85 | ×1 | ×1.15 |
| Can | 5 | 3 | 2 |
| Raket | **×1.12 geniş** | ×1 | **×0.88 dar** |
| Kapsül düşme oranı | ×1.3 bol | ×1 | ×0.85 az |
| Lanet sıklığı | ×1.35 seyrek | ×1 | ×0.8 sık |
| Puan çarpanı | ×0.75 | ×1 | **×1.35** |

Zor modun puan primi rekor ve liderlik tablosunda ödüllendirilir; kolayda skor buna göre kısılır.

## CR7 Koridoru (14. bölüm)

Tünel Fırtınası'nın kardeşi, çok daha sadistik: **duvarın tamamı mavi piksel tuğla**, içinden tek geçiş — ortada **dar dikey koridor** (36 px, çelik dudaklı). Topu alt ortadan koridora sokmak raketin işi; gerisi boru hattı: top yukarı taşınır, tepede **zincir reaksiyonu** tutuşturur ve mavi duvar dalga dalga erir.

- **Raket:** turuncu ve **dar (%72)** — koridorun ağzına topu oturtmak hassas kontrol ister.
- **Küpler (koridor çıkışında):** 🟡 **+3** üç top ekler · 🟠 **×3** tüm topları üçe katlar · 🟠 **▲** 6 sn **ateş topu** (tuğlaları sekmeden deler).
- **CR7:** sağ altta durur; zincir tutuşunca ve küp yakalayınca **kutlama** yapar (kollar havada, zıplar), top kaybedince **yüzünü kapatır**.
- **Kazanınca:** ⚽ **SIUUU!** — 48 top sahaya saçılır, CR7 zıpla durur, konfeti yağar.
- Meydan panelindeki **⚽ CR7 Koridoru'nu oyna** düğmesiyle her zaman pratik yapılabilir.

Teknik notlar (`js/tunnel.js`): duvar 126×44 hücrelik bir ızgaradır (hücre 6 px, `Uint8Array`: boş/mavi/çelik/tünel içi/tutuşan). Çarpışma, topun değdiği hücrelere bakılarak ve eksen ayrımıyla sekerek yapılır; 300 topta bile hızlıdır. Duvar ekran dışı bir tuvale bir kez çizilir, sonra yalnızca değişen hücreler yeniden boyanır. Tünel yolları `TUNNEL_PATHS`'te nokta listesidir: tünel içi, çelik kaplama (2 hücre) ve çıkış ağzı bu yoldan üretilir. 20 piksel kariyerde 1 tuğla sayılır. Top fırtınasında aynı ses 30 ms'de bir çalar, iz, hale ve gölge çizilmez.

## Diller (25)

Oyun **25 dilde** oynanır: Türkçe, English, Deutsch, Français, Español, Italiano, Português (Brasil), Русский, Українська, Polski, Nederlands, Svenska, Ελληνικά, Čeština, Română, Magyar, Azərbaycanca, العربية, فارسی, हिन्दी, Bahasa Indonesia, Tiếng Việt, 简体中文, 日本語, 한국어.

- **Dil seçimi:** ⚙️ Ayarlar panelinin en üstündeki **🌐 Dil · Language** listesinden. Seçince sayfa o dilde yeniden açılır (oyun kayıtların, ayarların, kariyerin aynen kalır).
- **İlk açılış:** daha önce dil seçilmediyse tarayıcının dili kullanılır; listede yoksa İngilizce açılır.
- **Her şey çevrilidir:** menüler, paneller, tuval yazıları (HUD, duyurular, oyun sonu, Tünel Fırtınası'nın kazanma kartı), kapsül ve lanet adları, başarımlar, koleksiyon kartları, ipuçları. Uzun çeviriler kartlara ve kapsüllere sığacak şekilde küçülür.
- **Sağdan sola:** Arapça ve Farsçada arayüz sağdan sola akar; Farsçada sayılar Fars rakamlarıyla yazılır.
- **Rastgele tema ve şarkı adları** her dilde o dilin kelime sırasıyla kurulur (ör. Türkçe "Sisli Okyanus" → İngilizce "Misty Ocean", Fransızca "Océan de brume", Japonca "霧の海").
- **Çevrim içi kapışma:** maç akışındaki olaylar her oyuncuya kendi dilinde gösterilir; farklı dillerdeki oyuncular aynı odada oynayabilir.

Teknik notlar (i18n):
- Kaynak dil Türkçedir; kodda `tr("Türkçe metin {ad}", { ad: değer })` çağrılır (anahtar Türkçe metnin kendisidir; `t` yerel değişken adı olarak çok kullanıldığı için fonksiyonun adı `tr`). Veri tablolarında yalnızca işaret için `N_("…")`.
- `js/lang/keys.js` anahtar listesidir (kimlik = sıra), `js/lang/<kod>.js` kimlik → çeviri tablosudur. `js/i18n.js` dili seçer (`bb_lang` → tarayıcı dili → en), `tr()`'yi tanımlar (eksik çeviri → İngilizce → Türkçe), `<html lang dir>`'i ayarlar ve statik HTML metinlerini (metin düğümleri, title/placeholder/aria-label) çevirir. Dil değişince sayfa yeniden yüklenir.
- Aynı Türkçe kelimenin farklı anlamları `bağlam::metin` anahtarıyla ayrılır (ör. `sıfat::Kristal`); rastgele adlar `tr("{adj} {noun}")` kalıbıyla, sıfatlar her dilde çekimsiz biçimde (tamlayan/"de …"/birleşik) kurulur.
- Kimlik olarak saklanan veriler Türkçe kalır (boss adı koleksiyon anahtarı, tema adları, şarkı profili); yalnızca görüntü çevrilir. Savaş akışı olayları anahtar + değer olarak gönderilir.
- Tuval yazıları `text(…, maxW)`, `titleText`, `outlinedText` ve duyurularda en büyük genişliğe göre küçülür (`fitFont`).
- `node tools/i18n.mjs` yeni anahtarları `keys.js`'e ekler ve her dili denetler (eksik, fazla, yer tutucu uyumsuzluğu). `--check` sorun varsa 1 döner (testler kullanır), `--todo de` o dilin eksiklerini listeler, `--prune` kullanılmayanları silip kimlikleri yeniden numaralar.
- Yeni metin eklerken: kodda `tr("…")` kullan → `node tools/i18n.mjs` → 24 dil dosyasına çeviriyi ekle → `npm test`.

## Tutundurma paketi (2026-10)

- **Lanet Paktı:** Klasik koşuda 1. ve her 5. bölümün başında 3 risk/ödül paktı sunulur (CAM TOP, KAN BEDELİ, BOSS AVCI, LANET MIKSI, ALTIN ATEŞİ, KALKAN USTASI, SIFIR NOKTA, SESSİZ GECE, SERT TUĞLALAR, VİRÜS SALGINI). Paktlar koşu boyunca sürer; seçmezsen hiçbiri uygulanmaz. Ayarlar → Lanet Paktı ile kapatılabilir.
- **Son Top Bahsi:** Son can da gidince bir kez "1 canla devam et" teklifi gelir; devam eden oyuncu hemen bir lanet yer. Günlük, pratik, haftalık ve kapışmada yoktur.
- **Dramaturg:** Her bölüme isteğe bağlı bir görev koyar (tuğla kır, combo yap, can kaybetmeden bitir, boss'u 30 sn'de yen…). Tamamlanınca puan + iyi kapsül verir; zor anda "nefes", uzun sessizlikte "gösteri" anı yaratır. Ayarlar → Dramaturg ile kapatılabilir.
- **Koleksiyon:** 22 lanet + 14 tuğla + 2 boss = 38 kart. Kartlar oynadıkça keşfedilir, 1/5/15 eşiklerinde seviye atlar. Lanet kartı seviyesi o lanetin süresini %10 kısaltır. Kariyer panelindeki **📖 Koleksiyon** düğmesiyle açılır.
- **Hayalet Koşu:** En iyi klasik koşunun raket/top hareketi kaydedilir; yeni koşuda yarı saydam hayalet aynı tempoyu gösterir. 🎯 Meydan panelinden `BBG1:` kodu alınıp arkadaşla paylaşılabilir. Ayarlar → Hayalet koşu ile kapatılabilir.
- **Haftalık Kaos Tohumu:** Her hafta (pazartesi) aynı tohum: aynı **tohumdan üretilmiş simetrik bölümler**, aynı kapsül ve lanet sırası. Pakt, dramaturg, hayalet ve son top bahsi kapalıdır; skorlar aynı koşulda karşılaştırılır. 🎯 Meydan panelinden `BBW1:` sonuç kodu alınır.
- **Şarkıdan Bölüm:** Bir ses dosyası seçilir; BPM, bas ve tiz enerjisi analiz edilip 3 bölüm (+ güçlü finalde boss) üretilir. Aynı şarkı aynı bölümü verir; `BBS1:` kodu ile paylaşılır. Şarkı arka planda çalar ve mevcut müzik senkronuyla birleşir.

## Mikro Duvar (15. bölüm)

Üstteki kutuların **küçük hali**: hücre boyutu 4 px'e iner (aynı alanda ~2,25 kat tuğla → 11.700+ minik tuğla) ve her 11. sıra **çelik kaburga** ile takviye edilir. Kaburgalar yalnız üç boşluktan geçer — topun duvara **girmesi zordur**: dış katmanı öğütür, boşlukları bulur, ateş topuyla delemeye başlar.

- **Küpler (alt kaburganın boşluklarında):** 🟠 ▲ ateş topu · 🟢 → yörünge kılavuzu · 🟡 +3 top.
- Kazanınca toplar sahaya saçılır (CR7 Koridoru'ndaki gibi).
- Meydan panelindeki **🔹 Mikro Duvar'ı oyna** düğmesiyle her zaman pratik yapılabilir.

## 🗺️ Kampanya — 8 Dünya Turu

Klasik modun yanında tam bir oyun-bitirme deneyimi: **8 dünya × 5 bölüm** (her dünyanın 5.'si boss), her dünya kendi temasıyla açılır (Gece → Neon → Tünel → Buz → Vampir → Aurora → Derin Deniz → Siberpunk). 🎯 Meydan panelindeki **🗺️ Kampanya'yı aç** düğmesiyle.

- **Yıldızlar:** bölüm başına 1-3 ★ — temizle (1) + can kaybetmeden bitir (1) + 8 combo yap (1). Yıldızlar `bb_campaign` içinde kalıcıdır; panelde bölüm başına gösterilir.
- **Kilitler:** bir dünya bitmeden sıradaki açılmaz; biten dünyalar yeniden oynanabilir (yıldız toplanmaya devam eder).
- **Boss'lar:** Gece Bekçisi'nden SİBER İMPARATOR'a 8 boss — kampanya boss'ları öfkelenince daha geniş yelpaze (5'li), bazıları minyon diker, final boss'u tepeden mermi yağmuru yağdırır.
- **Piksel ziyaretleri:** Tünel dünyası Mikro Duvar'a, Aurora Mozaik'e, Derin Deniz Adalar'a, Siberpunk CR7 Koridoru'na uğrar.
- **Ödüller:** dünya sonu +puan, **kampanya liderlik tablosu**, İlk Dünya / Turun Yarısı / Tur Şampiyonu başarımları.

## Şekil Duvarları (18–26. bölümler) — Halka, Yıldız, Damla, Üçgen, Dikdörtgen, Zikzak, Bomba, Kalp, Yılan

Dokuz bölümde üstteki duvar 4 piksellik **minik hücrelerden** kuruludur ve tek bir **şeklin hattını** çizer; şeklin içi boştur. Kapalı biçimlerde top, alttaki **kapıdan** (orta 7 hücre = 28 px; topun çapı 16 px) içeri girer ve duvarı içeriden öğütür. Hepsinde şeklin altında üç küp (▲ ateş · +3 top · ×3 çoğaltma), çelik yok. Meydan panelindeki ayrı düğmelerle pratik yapılır; kazanılınca toplar sahaya saçılır.

**Kapalı biçimler** — top alt ortadan içeri girer:

- **⭕ Halka (18):** yarıçapı 27, kalınlığı 8 hücre olan daire hattı; kapı dairenin altındadır.
- **⭐ Yıldız (19):** beş köşeli yıldız hattı (dış yarıçap 31, iç yarıçap 15); kapı alt çukurun dibindedir.
- **💧 Damla (20):** altı yuvarlak (yarıçap 24), yukarı doğru 34 hücrede sivrilen damla; kapı alttadır.
- **🔺 Üçgen (21):** tabanı 68 hücre geniş, 58 hücre yüksek üçgen hattı; kapı tabanın ortasındadır.
- **⬛ Dikdörtgen (22):** 112 × 44 hücrelik çerçeve; kapı kısa kenarın (tabanın) ortasındadır, öteki üç kenar kapalıdır.
- **💥 Bomba (24):** yarıçapı 25, ortası 10 hücrelik boşluk olan dolu daire; boşluktan gövdenin altına inen 7 hücrelik kanal kapıdır. Sağ üstte koyu bir **fitil** şeridi yükselir.
- **❤ Kalp (25):** kalp eğrisinin hattı; kapı, alt V'nin topa daraldığı satırdan başlar.

**Açık biçimler** — girilecek kapı yoktur, top biçimin arasında dolaşır:

- **⚡ Zikzak (23):** üç ince yatay zikzak şerit (üçgen dalga; genlik 11 hücre, kalınlık 4–5); aralarındaki kanallar 14 hücre genişliğindedir.
- **🐍 Yılan (26):** kalınlığı 20 hücre dolayında tek bir S şeridi; iki yanı da açıktır, kuyruğu çatallıdır.

## H Duvarı, Ejder Arenası, Labirent (27–29. bölümler)

Üçü de piksel duvar altyapısındadır; her birinin kendi rengi, duvarı ve küpleri var. Üçünde de raket **turuncu**dur. Küpler: **+3** üç top ekler · **×3** tüm topları üçe katlar · **▲** ateş topu · **↔** yeşil daire, geniş raket · **sayı** daire: yazdığı sayı × 100 puan · **−** eksi: raket 8 sn küçülür · **★** yıldız: +1 can.

- **🧱 H Duvarı (27):** yeşil tuğla ızgarası (3384 hücre) içinde gri çelikten bir **H**; üstte açık koridor, toplar beyaz. H'nin kolları arasındaki iki cepte topun kırduğu hücreler **zincir reaksiyonu** başlatır. Duvarın altında **siyah siluet düşmanlar** devriye gezer: top onlardan seker, siluet paramparça olur (150 puan; bölümde en çok 12 kez gelirler).
- **🐉 Ejder Arenası (28):** yeşil kareli zemin, kırmızı üst çizgi, üstte sarı tuğla bandı; altta iç içe iki L'den **beyaz labirent duvarları**, odaları sarı tuğlalarla dolu, toplar sarı. Sol altta **SSJ Goku ile Frieza** sürekli dövüşür (yumruk, yara, kıvılcım). Kırılan her tuğla alttaki **gökkuşağı Ki barını** doldurur; dolunca **Kamehameha** en çok tuğla kalan şeridi yakar.
- **🌀 Labirent (29):** gri çelik **çerçeve**, sol altta labirent/tünel duvarları, sağ üstte oda; içi kırmızı tuğla ızgarası (2604 hücre). Raket **ince**dir (9 px), toplar beyaz. Alt kenarın ortasındaki kapıdan giren top, hemen içindeki **yeşil ×3** küpünü düşürür ve **zincir reaksiyonu** başlar; ceplerde pembe sayı ve kahverengi eksi vardır. Hepsi bitince **"Congratulations You win!"** ve 3 yıldız.

## Mozaik Duvar & Adalar Duvarı (16–17. bölüm)

Mikro Duvar'ın küçük parçalı iki kardeşi — üstteki dikdörtgenler çok sayıda minik parçaya bölünür:

- **🧩 Mozaik Duvar (16):** duvar 28 px'lik **fayanslara** ayrılır; her fayans tek tondan mavi (küçük parça görünümü), bazıları çelik, aralarında boşluklar salınım yapar. Top fayans fayans öğütür, boşluklardan içeri sızar. Küpler: ▲ ateş · +3 top · ×3 çoğaltma.
- **💠 Adalar Duvarı (17):** ~120 küçük **elmas tuğla takımı** boşluklar arasında serpilir; her dördüncünün **çelik çekirdeği** vardır — çevresinden kırmak gerekir. Top adaların arasında serbestçe dolaşır. Küpler: ▲ ateş · +3 top · ×3 çoğaltma.
- İkisinde de kazanınca toplar sahaya saçılır. Meydan panelinden **🧩 Mozaik Duvar'ı oyna** ve **💠 Adalar Duvarı'nı oyna** düğmeleriyle her zaman pratik yapılır.

## Görsel kalite paketi (üstteki ögeler)

- **Sprite kalitesi:** parlak tuğla gövdesi 4 duraklı degrade + AO katmanı + iç gölge; piksel hücrelerde boşluğa bakan kenar AO'su (açık üst / koyu alt).
- **Isıl zincir:** yanan hücreler enerjiye göre beyaz sıcak → sarı → turuncu boyanır ve hale taşır; kırılan korlar turuncu iz bırakır.
- **Top ışık kaynağı:** topun çevresine yumuşak radyal ışık düşer (ateş topu turuncu; top fırtınasında kapalı).
- **Şok dalgaları:** kırılmalarda genişleyip sönen halkalar; zincir reaksiyonunda mavi şok; komşu tuğlalar titrer (hız sınırlı, hareket azaltmada kapalı).
- **Şekil kodu (Ayarlar → Görünüm):** renk körü dostu — her tuğlaya koyu kontur, 2 vuruşluga tek çapraz, 3 vuruşluga çapraz çift desen.

## Görsel cila

Kartlar (menü, duraklatma, bölüm sonu, oyun sonu) belirdiğinde üstlerinden bir kez **ışık süpürmesi** geçer; toplar azken yumuşak bir **parıltı halesi** taşır; piksel duvarların altında **gölge** ve hücrelerde tam **bevel** vardır; yıldızlı/kar arka planlar raketi izleyen hafif **paralaksla** derinlik kazanır.

## Lanetler (engeller)

Oyun sırasında rastgele aralıklarla bir **lanet** gelir: ekranın ortasında 1.2 sn önceden "⚠ AD" diye duyurulur, sonra başlar; HUD'da kalan süresiyle mor etiket olarak durur. Lanet aktifken kırılan her tuğla **×1.5 puan** verir. Oyun sonunda **atlatılan lanet** sayısı gösterilir. Can kaybında ve bölüm geçişinde tüm lanetler silinir, her can/bölüm başında kısa bir nefes payı vardır; bölüm ilerledikçe sıklaşırlar.

**⚙️ Ayarlar → Lanetler**: **Kapalı** · **Az** (~26 sn'de bir, aynı anda 1) · **Normal** (~16 sn, aynı anda 2) · **Kâbus** (~8 sn, aynı anda 3, süreler ×1.25, grup kısıtı yok). Kâbus dışında aynı gruptan (görüş / kamera / fizik / raket) aynı anda tek lanet olur.

| Lanet | Süre | Etkisi |
|---|---|---|
| Görünmez raket | 8 sn | Raket yalnızca vuruşta ve 1.6 sn'de bir anlık belirir |
| Hayalet top | 7 sn | Top rakete yaklaşana kadar yalnızca ara ara görünür |
| Karanlık | 9 sn | Ekran kararır, yalnızca topların ve raketin çevresi aydınlık |
| Elektrik kesintisi | 8 sn | Ekran düzenli aralıklarla tamamen kararır |
| Sis | 10 sn | Sahanın ortasını kalın bir sis bandı kaplar |
| Ayna dünya | 8 sn | Görüntü yatay aynalanır (kontroller değişmez!) |
| Sarhoş kamera | 8 sn | Ekran sallanır, döner, yakınlaşıp uzaklaşır |
| Rüzgar | 9 sn | Top sürekli bir yana itilir |
| Ağır yerçekimi | 8 sn | Yukarı giden top yavaşlar, düşen hızlanır, yön aşağı bükülür |
| Nabız | 8 sn | Top hızı dalga dalga artıp azalır |
| Buzlu raket | 9 sn | Raket kayar: hedefi geçer, geç durur |
| Yarık raket | 8 sn | Raketin ortasında boşluk; top oradan düşer |
| Sahte toplar | 8 sn | Gerçeğinden ayırt edilemeyen 3 top: raketten geçer, tuğla kırmaz |
| Meteor yağmuru | 8 sn | Yukarıdan meteorlar düşer; rakete değerse sersemletir (lazer vurur) |
| Daralan duvarlar | 10 sn | Yan duvarlar 110 px içeri kapanır |
| Gezgin bariyerler | 12 sn | Sahada kayan iki kırılmaz bariyer |
| ZIK ZIK top | 8 sn | Topun uçuş yolu dalgalanır; nişan almak zorlaşır |
| Tavan çöküyor | anlık | Tüm tuğlalar bir sıra aşağı iner |
| Düşen duvar | 12 sn | Duvar ~4 sn'de bir sıra iner; bitirmeden düşersek raket tehlikede |
| Diriliş | anlık | Kırılmış 3 tuğla geri gelir |
| Zırhlanma | anlık | Tuğlalar +1 dayanıklılık kazanır (en çok 3) |
| UFO baskını | anlık | Geçen UFO kötü kapsül bırakır; 2 vuruşta düşer, +750 ve iyi kapsül |

## Rekabet (⚔ Rekabet paneli)

**Oyuncu adı** liderlik tablosunda ve maçlarda görünür.

**Dereceli lig:** panelin en üstünde rütbe kartın durur: lig, puan (**LP**), sonraki lige kalan puan, en yüksek puanın (zirve) ve dereceli galibiyetlerin. **🏅 Dereceli maç** 3 bot ve 3 dakikalık bir kapışma başlatır. Botların puanı seninkine yakındır (biri ~110 LP zayıf, biri denk, biri ~110 LP güçlü), güçleri de puanlarından türetilir: 900 LP = Çaylak, 1250 = Usta, 1600 = Efsane, arası yumuşak geçiş, 2000'e kadar daha da güçlenir. Kazandıkça rakipler zorlaşır, kaybettikçe kolaylaşır.

- **Puan:** çok oyunculu Elo. Her rakiple ikili karşılaştırma yapılır: önünde bitirdiğin rakip kazandırır, arkanda kaldığın kaybettirir; güçlü rakibi geçmek çok, zayıfı geçmek az kazandırır. Denk 4 kişilik maçta 1. ≈ +20, 4. ≈ −20 LP.
- **Yerleştirme:** ilk 5 dereceli maçta puan iki kat hızlı oynar (K = 64, sonra 40). Herkes 1000 LP (Bronz) başlar.
- **Ligler:** 🥉 Bronz (<1100) · 🥈 Gümüş (1100) · 🥇 Altın (1250) · 💠 Platin (1400) · 💎 Elmas (1550) · 👑 Usta (1700) · 🔥 Efsane (1850). Lig atlayınca ya da düşünce ekranda duyurulur.
- **Terk:** bitmemiş dereceli maçı bırakmak (yeni maç başlatmak, odadan ayrılmak, sayfayı kapatıp açmak) son sıra sayılır. Oda sahibiyle bağlantı koparsa maç puansız biter.
- Dereceli maçta rakip kartlarında ve sonuç ekranında herkesin ligi ve puanı, sonuç ekranında da kazandığın/kaybettiğin puan görünür. Menüde rekorunun yanında ligin yazar.
- **Botlarla kapışma** bölümündeki ayarlı maçlar dostluk maçıdır: puanı değiştirmez, istatistiklere ve başarımlara sayılır.

**Kapışma kuralları:** herkes aynı anda, 3 canla ve normal hızla başlar (3-2-1 geri sayım). Maç 2 / 3 / 5 dakika sürer; süre bitince en yüksek skor, ya da son ayakta kalan kazanır (elenenler elenme sırasına göre dizilir). Tuğla kırdıkça **saldırı enerjisi** dolar (tuğla +1, 5+ combo'da +2, bölüm +6, boss +12, ÇILGIN MOD +5); 10'a ulaşınca seçtiğin hedefe (**Lider / Rastgele / Son sıradaki**) otomatik bir **lanet** gider. Gelen saldırı ekranda "⚔ Ad: LANET" diye duyurulur; **KALKAN** hakkın varsa saldırıyı engeller, aynı anda 3 lanet varsa saldırı boşa gider. Kapışmada rastgele lanetler kapalıdır, lanetler rakiplerden gelir. Tuvalin yanında canlı rakip kartları (sıra, skor, can, bölüm ilerlemesi, lanetli durumu, saldırı akışı), HUD'da kalan süre, sıran ve saldırı enerjisi çubuğu görünür.

**Botlarla (dostluk):** 1–7 bot; seviye **Çaylak** (~700 puan/dk, 3 dakikayı ~%26 ihtimalle bitirir) · **Usta** (~2000/dk) · **Efsane** (~4250/dk, zor) · **Karışık**. Botlar fiziksiz ama istatistiksel olarak gerçekçi oynar: tuğla kırar, combo yapar (raket vuruşunda sıfırlanır gibi), bölüm atlar, can kaybeder, birbirlerine ve sana saldırır; lanetlendiklerinde 8 sn yavaşlar ve daha çok can kaybeder. Bot maçında duraklatınca maç saati de durur.

**Arkadaşlarla (çevrim içi, sunucusuz):** oyunlar WebRTC veri kanalıyla doğrudan bağlanır.
1. Oda sahibi **🏠 Oda kur** → **➕ Davet kodu oluştur** (her arkadaş için ayrı kod, ~650 karakter, sıkıştırılmış) → kodu mesajla gönderir.
2. Arkadaş **🔗 Odaya katıl** → davet kodunu yapıştırır → **Cevap kodu oluştur** → cevap kodunu geri gönderir.
3. Oda sahibi cevap kodunu yapıştırıp **Bağla**'ya basar; lobide isimler görünür. İstenirse **Ek bot** ekleyip **⚔ Maçı başlat**.

Oda sahibi **Dereceli: Açık** seçerse (varsayılan) maç herkes için derecelidir: her oyuncu bağlanırken kendi puanını getirir (lobide ligiyle görünür), maç sonunda herkes kendi puan değişimini aynı formülle hesaplar. Ek botların puanı seviyelerinden gelir (Çaylak 900, Usta 1250, Efsane 1600).

En çok 4 insan (oda sahibi merkezdedir, botları da o çalıştırır). Skorlar saniyede 4 kez eşitlenir; çevrim içi maçta duraklatma yoktur; elenen oyuncu maç bitene kadar izler; bağlantısı kopan oyuncu elenmiş sayılır. Bağlantı kurulurken adres öğrenmek için Google'ın genel STUN sunucusu (`stun.l.google.com`) kullanılır, oyun verisi oradan geçmez. Çok sıkı ağlarda (simetrik NAT) doğrudan bağlantı kurulamayabilir.

**Liderlik tablosu:** bu cihazda, **Klasik** ve **Kapışma** için ayrı ilk 10 (ad, skor, bölüm, kapışma sırası, tarih; `bb_leaderboard`). Oyun sonu ekranında tablodaki yerin gösterilir.

## Kariyer (🏅 Kariyer paneli)

Araç çubuğundaki **🏅 Kariyer** (ya da Rekabet panelindeki **📊 Kariyer ve başarımlar**) açar. Hepsi bu cihazda saklanır (`bb_career`); **Kariyeri sıfırla** (iki tıkla onaylı) puanı, sayaçları, geçmişi ve başarımları siler.

- **Rütbe kartı:** lig, LP, sonraki lige ilerleme çubuğu, yerleştirme durumu, zirve puan.
- **21 sayaç:** klasik oyun, kırılan tuğla, en iyi combo, en uzak bölüm, yenilen boss, ÇILGIN MOD, atlatılan lanet, yakalanan kapsül, oynama süresi, kapışma, galibiyet (yüzdesiyle), podyum (ilk 3), en uzun galibiyet serisi (şu anki seriyle), dereceli maç ve galibiyet, çevrim içi maç, gönderilen saldırı, kalkanla engellenen saldırı, dramaturg görevi, yeni tür tuğla, yenilen piksel duvar. Sayaçlar oyun sırasında canlı artar; klasik oyunlar da kapışmalar da sayılır.
- **Son maçlar:** son 20 kapışma: tarih, mod (🏅 dereceli / 🤖 botlar / 🌐 çevrim içi), sıra (🏆 kazandın, 🏳 yarıda kaldı), skor, LP değişimi.
- **Başarımlar:** 32 başarım. Açıldığı anda tuvalin üstünde bildirim çıkar (tam ekranda da), kısa bir melodi çalar; birden çok başarım açılırsa bildirimler sırayla gelir. Kilitli başarımlar panelde soluk görünür, açılanın üstüne gelince açıldığı tarih yazar.

| | Başarım | Nasıl açılır |
|---|---|---|
| 🧱 | İlk Tuğla | İlk tuğlanı kır |
| 🏗️ | Yıkım Ekibi | Toplam 1.000 tuğla kır |
| 🔗 | Zincirleme | 20 combo yap |
| ★ | Çılgın | ÇILGIN MOD'a gir |
| 👹 | Boss Avcısı | Bir boss yen |
| ⚙️ | İmparator Düştü | Demir İmparator'u yenip 11. bölüme ulaş |
| 🌀 | Labirentin Sonu | 11. bölümü de bitir |
| 💯 | 50.000 Kulübü | Tek oyunda 50.000 puan topla |
| 🔮 | Lanet Avcısı | Toplam 50 lanet atlat |
| 💊 | Kapsül Bağımlısı | Toplam 100 kapsül yakala |
| 🧬 | Yeni Nesil | Yeni türden bir tuğla kır |
| 🎨 | Çeşitlilik Ustası | Yeni türlerden toplam 100 tuğla kır |
| 🧱 | İlk Duvar | Bir piksel duvar kazan |
| 👑 | Duvarlar Kralı | 10 piksel duvar kazan |
| 🌍 | İlk Dünya | Kampanyada bir dünyayı bitir |
| 🗺️ | Turun Yarısı | Kampanyada 4 dünyayı bitir |
| 👑 | Tur Şampiyonu | Kampanyayı baştan sona bitir |
| ⚔ | İlk Kapışma | Bir kapışmayı bitir |
| 🏆 | İlk Zafer | Bir kapışmayı kazan |
| 📈 | Seri Galip | 3 kapışmayı üst üste kazan |
| 🚀 | Durdurulamaz | 5 kapışmayı üst üste kazan |
| 🎪 | Kalabalığın Kralı | 8 kişilik bir maçı kazan |
| 🤖 | Makine Avcısı | Efsane güçte (1600+ LP) bot olan bir maçı kazan |
| ✨ | Kusursuz | Hiç can kaybetmeden bir kapışmayı kazan |
| 💓 | Son Nefes | Tek canın kalmışken bir kapışmayı kazan |
| 🌐 | Sokakların Kralı | Arkadaşlarınla oynanan bir maçı kazan |
| 💣 | Sabotajcı | Toplam 50 saldırı gönder |
| 🛡 | Kalkan Duvarı | 10 saldırıyı kalkanla engelle |
| 🎖 | Yerleşti | 5 yerleştirme maçını tamamla |
| 🥇 | Altın Lig | Altın lige yüksel |
| 💎 | Elmas Lig | Elmas lige yüksel |
| 🔥 | Efsane Lig | Efsane lige yüksel |

## Meydan okuma (🎯 paneli)

Araç çubuğundaki **🎯 Meydan** düğmesi iki şeyi bir arada açar:

- **🔥 Hayatta Kalma:** tek can, sonsuz koşu — top sürenle hızlanır (en çok ×1.8), puan ×1.5, pakt ve son top bahsi yok; skorlar kendi liderlik tablosuna yazılır. 🎯 Meydan panelinden başlatılır.
- **Günlük meydan okuma:** her gün **tek deneme**, o güne özel **tohumdan üretilmiş simetrik haritalarla**. Koşu **1 can**, **Kabus** lanet yoğunluğu ve **+%15 top hızı** ile başlar. Deneme başladığı anda kullanılmış sayılır; sayfayı yenilemek yeni deneme açmaz. Bugünkü skor, günlük en iyi ve üst üste oynanan gün serisi `bb_daily` içinde saklanır. Seri, dün de oynandıysa artar; bir gün atlanırsa 1'e döner. Yerel tarih kullanılır.
- **Bölüm seçimi (pratik):** klasik oyunda ulaştığın en ileri bölüme kadar (1 her zaman açık) bölüm seçebilirsin. Seçilen bölüm **pratik koşu** olarak başlar; rekor, liderlik tablosu, kariyer sayaçları ve başarımlar sayılmaz.
- **🌀 Tünel Fırtınası:** 13. bölüm kilitli olsa bile bu düğmeyle her zaman pratik olarak oynanır.

**Koşu özeti:** oyun sonu ekranı skorun yanında bölüm, süre, kırılan tuğla, en iyi combo, toplanan kapsül, atlatılan lanet ve yenilen boss sayılarını gösterir. Günlük koşuda ayrıca günlük en iyi ve seri; pratik koşuda “PRATİK” etiketi görünür.

## Bölüm editörü (✏️ Editör paneli)

Araç çubuğundaki **✏️ Editör** düğmesi kendi bölümünü çizdiğin paneli açar (`js/editor.js`).

- **Izgara:** oyundaki gibi 10 sütun, en çok 12 sıra. Paletten tuğla seç (1/2/3 vuruş, kırılmaz, patlayan, elektrik, altın, çoğaltan, yenilenen, kalkanlı, ikiz, buz, virüs, şifacı, silgi), tıkla ya da sürükle; sağ tık siler. Dokunmatikte parmakla sürüklenir.
- **Araçlar:** **↔** sıra sonunda o sırayı kaydırır (`>` işareti) · **🪞 Ayna** çizileni sağ yarıya yansıtır · **↶ Geri al** (60 adım) · **🧹 Temizle** · **🎲 Rastgele** (yordamsal harita üreteciyle).
- **Boss:** TUĞLA KRAL ya da DEMİR İMPARATOR seçilirse ilk 5 sıra boss'a ayrılır ve kilitlenir. **Şablon:** 1–11. bölümlerden biri düzenlenebilir kopya olarak açılır.
- **▶ Test et:** bölüm tek bölümlük **pratik koşu** olarak oynanır (rekor, liderlik, kariyer, pakt, hayalet ve son top bahsi kapalı). Bölüm bitince oyun sonu kartı çıkar; menüye dönünce editör yeniden açılır.
- **💾 Kaydet / 🗑 Sil:** bu cihazda ada göre en çok 30 bölüm (`bb_mylevels`).
- **Paylaş:** **📤 Kodu al** → `BBL1:` kodu (base64url JSON: ad, boss, satırlar); **🔗 Bağlantı** → oyunun adresi + `#bbl=…`. Bağlantıyla açılan oyun bölümü doğrudan editöre yükler ve adres çubuğundaki kodu temizler. Kodlar yüklenirken her satır doğrulanır (10 karakter, bilinen tuğla harfleri, en çok 12 sıra).

## Erişilebilirlik ve performans (2026-11)

- **Klavye:** menülerin tamamı klavyeyle gezilir. Odaktaki düğme 3 px vurgu çerçevesiyle görünür; Enter/boşluk düğmeye basar, oyunu başlatmaz. Panel açılınca odak panelin ilk denetimine geçer, **Tab** panelin içinde döner, **Esc** kapatınca odak paneli açan düğmeye döner. Lanet Paktı kartları **1 / 2 / 3** ile seçilir, **0** pakt yok. Son Top Bahsi açılınca odak "devam" düğmesindedir.
- **Ekran okuyucu:** paneller `aria-modal`; görünmez bir `aria-live` bölgesi ekrandaki büyük duyuruları (bölüm, boss, ÇILGIN MOD, son top bahsi) ve oyun sonu skorunu okutur.
- **Renk körü dostu** (⚙️ Ayarlar): tuğla dayanıklılık renkleri temadan bağımsız Okabe-Ito paletine geçer (açık mavi / sarı / kızıl; parlaklıkları da ayrık) ve her tuğlada kalan vuruş noktacıkları görünür.
- **Parlama ve yanıp sönme: Azaltılmış** (`prefers-reduced-motion` açıksa varsayılan): müzik flaşı kapanır, ÇILGIN MOD renkleri 10 kat yavaş döner, sersemleme/boss öfkesi/tünel tutuşması gibi hızlı yanıp sönmeler sabit renk ya da yavaş nabız olur. Hareket azaltma tercihinde panel animasyonları ve CSS geçişleri de kapanır.
- **Grafik kalitesi** (`js/perf.js`): Otomatik / Yüksek / Düşük. Düşükte tuval 1× piksel yoğunluğunda çizilir, top izi/gölgesi/halesi ve parıltılar kapanır, parçacıklar yarıya iner. Otomatikte oyun sırasında ~2.5 sn boyunca 45 FPS'nin altına düşülürse oyun bir kez düşük kaliteye geçer ve bildirir (geri dönmez, titreşmesin).
- **Top sprite önbelleği:** parlak küre top her renk/yarıçap için bir kez çizilip kopyalanır. 300 topluk fırtınada top çizimi ~18 ms'den ~5 ms'ye, toplam kare çizimi ~27 ms'den ~13 ms'ye indi (başsız Chromium ölçümü).
- **Dokunmatik:** "Parmağı izler" (varsayılan) ya da "Kaydırarak": raket parmağın altına zıplamaz, parmağın kaydığı kadar (×1.5) gider; tuvalin her yerinden oynanır, parmak raketi örtmez. Dokunmatikle oynarken ekrandaki ipuçları "dokun" olarak değişir.

## Sesler

Web Audio ile sentezlenir; her yüzeyin kendi sesi vardır: yan duvar (tok), tavan (tink), tuğla kırma (combo ile incelen pop), dayanıklı tuğla (clack), kırılmaz tuğla (metalik clank), patlama (güm), kapsüller, kayıp, bölüm/oyun sonu melodileri. Kaos sürümüyle: tampon (boing), falso (vızıltı), portal, SMASH, yıldırım, lazer, altın, kötü kapsül, kalkan, kara delik uğultusu ve fırlatma, ÇILGIN MOD arpeji, boss kükremesi/isabet/mermi, sersemleme. Rekabetle: geri sayım, saldırı, başarım melodisi.

- **Raket sesi** (⚙️ Ayarlar → Raket sesi): 🎲 Rastgele, Pop, Bip, Lazer, Tık, Bas, Zil, Boing, Pluck, 8-bit — seçince önizleme çalar; oyunda her vuruşta küçük rastgele ton farkıyla çalar.
- **🔊 Sesler açık/kapalı** düğmesi tüm oyun seslerini susturur (`bb_muted`), seçim kalıcıdır.

## Arka plan medyası

Oyunun altındaki **Arka plan** çubuğundan kendi dosyanı seç:

- **🎬 Video**: video oyunun arkasında oynar (tuval yarı saydam olur), sesi duyulur.
- **🎵 Müzik**: seçtiğin müzik döngüde çalar.
- **Ses sürgüsü** arka plan medyasının sesini ayarlar; **✕ Kapat** ikisini de kaldırır.

Tarayıcı sesi ancak ilk tıklama/tuştan sonra çalmaya izin verir; sayfaya bir kez tıklamak yeterli.

## Müzikle senkron efektler

Arka plana müzik (ya da sesli video) koyunca ses gerçek zamanlı analiz edilir (Web Audio frekans analizi): bas / orta / tiz enerjisi, **vuruş** (bas kendi ortalamasının belirgin üstüne çıkınca), **tiz vuruş** (hi-hat) ve vuruş aralıklarının ortancasından **BPM**. Analiz ses seviyesinden bağımsızdır: müziği kısınca efektler zayıflamaz. Medya çubuğunda vuruşla atan bir nokta, şarkının profil adı ve BPM'i görünür.

**Efektler:** bas vuruşunda kamera tekmesi · şok dalgası halkaları · tuğla dansı (sütun sütun zıplama + basla nefes alma, yalnızca görüntü) · ekolayzer çubukları · spektrum halkası · vuruş flaşı · renk nabzı · yıldız hızlanması (yıldızlar çizgiye döner) · ışın şovu · hi-hat'lerle parıltı yağmuru · aurora · top ve raket neon haleleri. Duvar bölgeleri de vuruşla parlar.

**Her şarkıya özel:** dosya adı + boyutundan bir tohum çıkar (şarkının renk tonu ve bir imza efekti). İlk 8 saniye dinlendikten sonra şarkının karakteri belirlenir ve kendi efekt setini alır:

| Karakter | Ne zaman | Efektler |
|---|---|---|
| Bas Fırtınası | bas ağır | kamera tekmesi, şok dalgası, tuğla dansı, ekolayzer, renk nabzı |
| Hız Treni | hızlı (≥135 BPM) ve yüksek enerji | flaş, ışın şovu, yıldız hızı, kamera tekmesi, ekolayzer |
| Kristal Yağmur | tizler parlak | parıltı yağmuru, spektrum halkası, neon hale, tuğla dansı |
| Gece Sakinliği | sakin, yavaş | aurora, neon hale, renk nabzı, spektrum halkası |
| Neon Dalga | ortalar baskın | ışın şovu, şok dalgası, spektrum halkası, neon hale, tuğla dansı |

Her profile tohumdan bir ek efekt ve bir sıfat eklenir ("Antik Bas Fırtınası · 129 BPM" gibi), aynı karakterdeki şarkılar da birbirinden ayrışır. Profil kaydedilir (`bb_song_profiles`, en çok 60 şarkı); aynı şarkı tekrar açılınca anında gelir.

**⚙️ Ayarlar → Müzik:** Müzik efektleri **Kapalı / Hafif / Tam** (vuruş flaşı yalnızca Tam'da ve düşük yoğunlukta; ışığa duyarlıysan Hafif) · **Şarkıya özel tema** (açıkken her şarkı kendi tohumundan bir tema üretir).

## Temalar ve efektler

Her tema 13 renkten oluşur (sayfa, tahta, 3 tuğla, kırılmaz, patlayan, raket, top, yazı, soluk yazı, vurgu, arka plan efekti) ve tahtayı, tuğlaları, ekranları, hatta tuvalin altındaki çubuk etiketlerini boyar. Seçim kalıcıdır (`bb_theme_cur`).

- **28 hazır tema:** Gece, Gün Batımı, Orman, Neon, Gameboy, Buz, Şeker, Klasik, Lav, Okyanus, Synthwave, Matrix, Sakura, Çöl, Uzay, Kahve, Altın, Lavanta, Vampir, Kağıt (açık), Pastel (açık), Amber, Sonbahar, Aurora, Siberpunk, Turkuaz, Gül Bahçesi, Derin Deniz. **🎨** düğmesi veya **T** ile sırayla geçilir (kayıtlı temalar da sıraya girer).
- **Sonsuz rastgele tema:** **🎲 Tema** düğmesi veya **R**. Her tema bir tohumdan üretilir (analog, üçlü, tamamlayıcı, bölünmüş, dörtlü veya tek renk şeması); yazı tahtaya karşı en az 7:1, tuğlalar en az 2.4:1 kontrastla okunaklı kalacak şekilde ayarlanır; %20'si açık zeminlidir. Her birine isim verilir ("Zümrüt Rüya #4242" gibi), aynı tohum hep aynı temayı üretir.
- **🖌️ Tema stüdyosu:** tüm hazır ve kayıtlı temaların renk önizlemeli galerisi, yenilenebilir 8 rastgele öneri, 13 rengin her biri için renk seçici (canlı önizleme), tema adı, **💾 Kaydet** / **🗑 Sil** (en çok 60 kayıtlı tema, `bb_custom_themes`), **📤 Kodu al** / **📥 Yükle** ile `BB1:...` paylaşım kodu. Hazır ya da rastgele bir temayı düzenlemek onu bozmaz, kaydedince senin temana dönüşür.
- **Otomatik tema** (Ayarlar → Görünüm): her bölümde yeni rastgele tema.

## Görünüm ayarları

**⚙️ Ayarlar → Görünüm** (hepsi kalıcı, "Görünümü varsayılana döndür" ile sıfırlanır):

- **Top şekli:** Daire, Kare, Elmas, Yıldız, Halka (şekil topla birlikte döner; çarpışma her zaman daire)
- **Top izi:** Normal, Uzun, Gökkuşağı, Kapalı
- **Raket:** Parlak (degrade, gölge, vurgu renginde uç kapakları), Köşeli, Neon, Gökkuşağı (akan renkler)
- **Tuğla stili:** Parlak (varsayılan: degrade gövde, cam parlaması, gölge), Düz, Yuvarlak, 3D (ışık/gölge kenarlı), Cam (yarı saydam), Neon (parlayan çerçeve)
- **Tuğla rengi:** Dayanıklılığa göre ya da Gökkuşağı (sıra sıra renk; dayanıklılık parlaklığa yansır)
- **Arka plan:** Yıldızlar, Kar, Kabarcık, Matrix yağmuru, Synthwave ızgara, Kapalı
- **Parçacık:** Az, Normal, Çok, Aşırı (×0.4 – ×4)

Efektler: yıldız alanı, tuğlaların bölüm başında satır satır belirmesi, her isabette tuğla/raket parlaması, raket kıvılcımları, kırılen tuğladan yükselen "+puan" yazıları, parçacıklar, dönen parçalar, top izi, mikro ekran sarsıntısı.

## Görsel cila

- **Tuğlalar** renk/stil/tür başına bir kez önceden çizilen sprite'lardır (hızlı ve keskin). Özel tuğlaların ikonları: kırılmaz = perçinli fırçalanmış metal, patlayan = fitili kıvılcım saçan bomba, elektrik = şimşek (üstünde ara ara kıvılcım yayı), altın = para + kayan parıltı, çoğaltan = ikiz top.
- **Tuğla animasyonları:** bölüm başında sıra sıra "pop" ile belirir, vuruşta esner, ara ara rastgele bir tuğlada parıltı çakar.
- **HUD:** skor/rekor (skor sayacı gerçeğe doğru tık tık işleyerek artar), combo hapı (combo arttığı an zıplar), kalan süresini çubukla gösteren efekt hapları, bölüm rozeti (boss bölümünde degrade can çubuğu), çizilmiş kalpler (tek can kalınca nabız atar). Oyun sırasında rekorunu ilk geçtiğin an 🏆 duyurusu düşer ve ses çalar.
- **Top ve raket** zemine gölge düşürür; daire top parlak küre gibi çizilir. Kapsüller parlak hap görünümünde, hafifçe süzülür.
- **Ekranlar:** menü, duraklatma, bölüm sonu ve oyun sonu degrade başlıklı kartlarda; her ekran değişiminde kart büyüyerek belirir. Menüdeki gösterge gerçek tuğla görselleriyle çizilir. Skor yazıları kenarlıklı ve büyüyerek belirir; her bölüm "BÖLÜM N" duyurusuyla başlar.
- **HiDPI:** tuval ekranın piksel yoğunluğunda (en çok 2×) çizilir, yüksek çözünürlüklü ekranlarda bulanıklaşmaz.
- **Sayfa arayüzü** temaya uyar: düğmeler, paneller, kenarlıklar ve vurgu rengi temadan gelir; tema değişince mobil tarayıcı çubuğu da (theme-color) birlikte boyanır. Paneller karartma üzerine yumuşakça büyüyerek açılır, son top bahsi kartı da öyle. Tuval pencereye sığar (genişliği hem pencere genişliğine hem yüksekliğine göre ayarlanır), tam ekran desteklenir.
- **Erişilebilirlik ve dokunma:** klavye ile gezerken odaklanan öğe vurgu renginde halkayla gösterilir; sistemde "hareketi azalt" tercihi açıksa arayüz animasyonları kısılır. Düğmeler çift dokunma yakınlaştırmasına karşı korumludur; oyun alanında yanlışlıkla metin seçilmez (kod kutuları hariç).
