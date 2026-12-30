# Güvenoyu 1973-1977

AHDEM için hazırlanan, tarayıcıda oynanan tek kişilik Türkçe siyaset oyunu. CHP, AP veya MSP'nin başında koalisyon kurulur, güvenoyu alınır, yasa çıkarılır.

## Siteye koyma

`oyun/` klasörünü olduğu gibi sitenin kök dizinine kopyalayın. Oyun `https://ahdem.online/oyun/` adresinde açılır. Derleme, sunucu kodu ve veritabanı gerekmez; oyunlar oyuncunun tarayıcısına kendiliğinden kaydedilir.

## Bilgisayarda deneme

`index.html` çift tıklanınca çalışmaz, küçük bir sunucu gerekir:

```bash
python3 -m http.server 8000 -d oyun
```

Sonra `http://localhost:8000` adresini açın.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `oyun/js/partiler.js` | Partiler, kanatlar, danışmanlar, bakanlıklar, seçmen kesimleri |
| `oyun/js/yasalar.js` | Yasalar ve etkileri |
| `oyun/js/olaylar.js` | Gazete olayları |
| `oyun/js/kartlar.js` | Kartlar |
| `oyun/js/metinler.js` | Sonlar, yardım, kitaplık, fotoğraf kaynakları |
| `oyun/js/motor.js` | Kurallar (arayüzden bağımsız) |
| `oyun/js/arayuz.js`, `oyun/oyun.css` | Ekranlar ve görünüm |

## Test

```bash
npm test
```

Denge ayarını görmek için botlara oyun oynatır:

```bash
node test/denge.js 100
```

## Fotoğraflar

Wikimedia Commons'tan alındı. Yapımcı ve lisanslar oyundaki Kitaplık bölümünde ve `metinler.js` içinde yazar.

## Yazı tipi

Başlıklar ITC Benguiat için hazırlandı. Yazı tipi ücretli lisanslı olduğundan depoda yoktur; yerine ücretsiz Fraunces görünür. Lisanslı dosyayı ekleme adımı `oyun/oyun.css` dosyasının başında yazar.

## Müzik

`oyun/ses/` içindeki şarkılar dönemin seçim şarkılarıdır; liste `oyun/js/ses.js` dosyasındadır. Kayıtların telif durumu araştırılmadı.

## Portreler

Portrelerin çoğu TBMM Albümü 2. cildinden (1950-1980) alındı, kaynaklar `oyun/js/metinler.js` içinde. Kullanım izni henüz alınmadı; oyun duyurulmadan önce netleştirilmeli.
