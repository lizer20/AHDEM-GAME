// Kartlar. deste: parti | hukumet ve dis (yalnızca iktidar) | muhalefet ve dismuh (yalnızca muhalefet). bekle: yeniden çıkana kadar geçecek ay.
import { ortaklar, hukumetVar, oyuncuHizipleri, iktidarSandalye } from './motor.js';
import { PARTILER, GRUPLAR } from './partiler.js';
import { adaKur, konferansAc, pay, ilerlenebilir, TUR_SINIRI } from './kibris.js';
import { sizinki } from './yerel.js';
const kisa = p => PARTILER[p].kisa;
// En kırgın ve en uzun süredir aranmayan gruplar
const ihmal = S => Object.keys(GRUPLAR).sort((a, b) => (S.grup[a] - (S.ay - S.grupIlgi[a]) * 2) - (S.grup[b] - (S.ay - S.grupIlgi[b]) * 2));
const catiAday = S => Object.keys(S.iliski).filter(p => p !== 'BGS' && S.sandalye[p] > 0 && S.sandalye[p] <= 25 && S.iliski[p] >= 60 && !S.hukumet.uyeler.includes(p));

export const KARTLAR = [
/* ---- parti ---- */
{ id: 'miting', deste: 'parti', ad: 'Miting', simge: 'megafon', bekle: 4, metin: 'Teşkilat bir meydan ayarladı. Hoparlörler hazır, kürsüye çıkacak sizsiniz. Bu defa kime sesleneceksiniz?', secenek: [
  { ad: 'Fabrika bölgesinde işçiye', etki: { kay: -1, oy: { isci: 2 } }, sonuc: 'Vardiya çıkışı meydan doldu.' },
  { ad: 'Kasabada köylüye', etki: { kay: -1, oy: { koylu: 1.5 } }, sonuc: 'Traktörlerle geldiler, traktörlerin üstünden dinlediler.' },
  { ad: 'Çarşıda esnafa', etki: { kay: -1, oy: { esnaf: 2.1 } }, sonuc: 'Kepenkler bir saatliğine indi.' },
  { ad: 'Üniversite önünde gençliğe', etki: { kay: -1, ger: 1, oy: { genc: 2.1 } }, sonuc: 'Sloganlar konuşmanızdan uzun sürdü.' }] },
{ id: 'orgut', deste: 'parti', ad: 'Örgüt gezisi', simge: 'el', bekle: 6, metin: 'İl ve ilçe başkanları genel merkezin yüzünü görmek istiyor. Aylardır kimse aramamış.', secenek: [
  { ad: 'Doğu illerini dolaş', etki: { mer: 4, oy: { koylu: .8 } }, sonuc: 'On günde dokuz il. Her sofrada aynı soru: "Ne zaman iktidar?"' },
  { ad: 'Yeni ocaklar ve şubeler aç', etki: { kay: -2, oy: { koylu: 1.2, isci: 1, esnaf: 1, genc: 1 } }, sonuc: 'Tabelalar asıldı, sobalar kuruldu.' },
  { ad: 'Üye kaydı kampanyası', etki: { kay: 2 }, sonuc: 'Aidatlar kasaya, isimler deftere yazıldı.' }] },
{ id: 'hizip', deste: 'parti', ad: 'Hizipler arası denge', simge: 'terazi', bekle: 6, metin: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat)[0]; return `En huzursuz grup: ${h.ad}. ${h.aciklama}`; }, secenek: S => { const h = oyuncuHizipleri(S); return [
  { ad: `${h[1].ad} ile uzlaş`, etki: { kay: -1 }, ek: [[h[1].ad, 14], [h[2].ad, -3]], yap: S => { const h = oyuncuHizipleri(S); h[1].sadakat = Math.min(100, h[1].sadakat + 14); h[2].sadakat -= 3; }, sonuc: 'İsteklerinin bir kısmı parti programına girdi.' },
  { ad: `${h[2].ad} ile uzlaş`, etki: { kay: -1 }, ek: [[h[2].ad, 14], [h[1].ad, -3]], yap: S => { const h = oyuncuHizipleri(S); h[2].sadakat = Math.min(100, h[2].sadakat + 14); h[1].sadakat -= 3; }, sonuc: 'İsteklerinin bir kısmı parti programına girdi.' },
  { ad: 'Hepsini aynı sofraya oturt', etki: { kay: -2, mer: 7 }, sonuc: 'Yemek soğudu, kavga da.' }]; } },
{ id: 'bagis', deste: 'parti', ad: 'Parti kasası', simge: 'para', bekle: 7, metin: 'Seçim borçları duruyor, kâğıt fiyatı ikiye katlandı. Para bulmanın birkaç yolu var, hepsinin bir bedeli de.', secenek: [
  { ad: 'İş adamlarından bağış iste', etki: { kay: 4, dem: -1, oy: { isci: -.8 } }, yon: [.7, 0], sonuc: 'Çekler geldi. Kartvizitler de.' },
  { ad: 'Halktan küçük bağış topla', etki: { kay: 2, mer: 1 }, sonuc: 'Makbuzlar beşer onar lirayla doldu.' },
  { ad: 'Sendika ve derneklerden destek al', etki: { kay: 3, oy: { tuccar: -1 } }, yon: [-.7, 0], sonuc: 'Dayanışma geceleri düzenlendi.' }] },
{ id: 'ideoloji', deste: 'parti', ad: 'Parti çizgisi', simge: 'kitap', bekle: 12, metin: 'Programın yenilenmesi isteniyor. Seçilecek dil, hem grubunuzu hem seçmeninizi etkileyecek.', secenek: [
  { ad: 'Demokratik sol ve halkçılık', p: ['CHP'], etki: { oy: { isci: 1.6, genc: 1.2, tuccar: -1.2 } }, yon: [-1.4, -.4], sonuc: '"Toprak işleyenin, su kullananın" sözü yeniden duvarlarda.' },
  { ad: 'Devletin ve düzenin partisi', p: ['CHP'], etki: { oy: { memur: 1.6 }, ord: 3 }, yon: [.6, -.3], sonuc: 'Eski kuşak gülümsedi.' },
  { ad: 'Büyük Türkiye ve kalkınma', p: ['AP'], etki: { oy: { koylu: 1, tuccar: 1.6 } }, yon: [.9, .1], sonuc: 'Baraj, yol, elektrik: tek nefeste sayıldı.' },
  { ad: 'Milliyetçi muhafazakâr birlik', p: ['AP'], etki: { oy: { esnaf: 1.3, koylu: .8, memur: -.8 }, ger: 2, il: { MSP: 4, MHP: 6 } }, yon: [.4, 1.2], sonuc: 'Sağdaki komşular kulak kabarttı.' },
  { ad: 'Millî Görüş ve maneviyat', p: ['MSP'], etki: { oy: { koylu: 1.4, esnaf: 1, memur: -1.2 }, ord: -3 }, yon: [0, 1.4], sonuc: 'Salonda tekbir sesleri yükseldi.' },
  { ad: 'Ağır sanayi, adil bölüşüm', p: ['MSP'], etki: { oy: { isci: 1.4, esnaf: 1.2 } }, yon: [-.4, .7], sonuc: '"Montaj değil, motor" sözü tuttu.' },
  { ad: 'Çizgi aynı kalsın', etki: { mer: 3 }, sonuc: 'Kitapçığın yalnızca kapağı değişti.' }] },
{ id: 'yayin', deste: 'parti', ad: 'Parti yayını', simge: 'gazete', bekle: 8, metin: 'Kendi sesinizi duyurmak için bir gazete, bir plak ya da bir bülten çıkarabilirsiniz.', secenek: [
  { ad: 'Günlük gazeteye ortak ol', etki: { kay: -3, oy: { memur: 1.4, esnaf: 1, isci: 1 } }, sonuc: 'İlk sayı öğlene kadar tükendi.' },
  { ad: 'Seçim plağı bastır', etki: { kay: -1, oy: { genc: 1.2, koylu: .7 } }, sonuc: 'Minibüslerde artık sizin şarkınız çalıyor.' },
  { ad: 'Köylere duvar bülteni yolla', etki: { kay: -1, oy: { koylu: 1.2 } }, sonuc: 'Kahvelerin en görünür köşesine asıldı.' }] },
{ id: 'genclik', deste: 'parti', ad: 'Gençlik kolları', simge: 'yumruk', bekle: 9, metin: 'Gençlik kollarınız büyüyor ama öfkeleri de büyüyor. Kimileri eğitim istiyor, kimileri sokak.', secenek: [
  { ad: 'Eğitim kampı kur', etki: { kay: -1, ger: -3, oy: { genc: 1.1 } }, sonuc: 'Akşamları saz, gündüzleri iktisat dersi.' },
  { ad: 'Sokakta daha görünür olsunlar', etki: { ger: 5, oy: { genc: 2.2, esnaf: -.6 } }, sonuc: 'Duvarlar bir gecede boyandı.' },
  { ad: 'Şiddete karışanı ihraç et', etki: { ger: -5, dem: 2, oy: { genc: -.8 }, mer: 1 }, sonuc: 'Listeyi kendiniz imzaladınız.' }] },
{ id: 'sendika', deste: 'parti', ad: 'Sendikalarla görüş', simge: 'fabrika', bekle: 4, metin: 'İki konfederasyonun da kapısı açık, ama ikisi de yanındakini kimin ziyaret ettiğine bakıyor.', secenek: [
  { ad: 'Türk-İş yönetimini ziyaret et', etki: { kay: -1, grup: { turkis: 18, disk: -6 } }, sonuc: 'Ankara\'daki binada uzun bir öğle yemeği yendi.' },
  { ad: 'DİSK genel merkezine git', etki: { kay: -1, grup: { disk: 18, turkis: -5, tusiad: -7 } }, sonuc: 'Temsilciler kurulu sizi ayakta dinledi.' },
  { ad: 'İkisine de aynı mektubu yaz', etki: { grup: { turkis: 6, disk: 6, tusiad: -4 } }, sonuc: 'Mektup kibar bulundu. Ziyaret bekliyorlardı.' }] },
{ id: 'odalar', deste: 'parti', ad: 'Meslek odalarını dolaş', simge: 'para', bekle: 4, metin: 'Sanayi, esnaf ve ziraat odaları randevu bekliyor. Takvimde yalnız birine tam gün ayrılabiliyor.', secenek: [
  { ad: 'TÜSİAD üyeleriyle buluş', etki: { kay: -1, grup: { tusiad: 18, disk: -8 } }, sonuc: 'Sanayiciler dosyalarla geldi.' },
  { ad: 'Esnaf birliklerine git', etki: { kay: -1, grup: { esnafk: 18, tusiad: -4 } }, sonuc: 'Kefalet kooperatifinde çaylar tazelendi.' },
  { ad: 'Ziraat Odalarını gez', etki: { kay: -1, grup: { ziraat: 18, tusiad: -4 } }, sonuc: 'Tarla başında gübre hesabı yapıldı.' },
  { ad: 'Hepsine birer saat ayır', etki: { kay: -2, grup: { tusiad: 7, esnafk: 7, ziraat: 7 } }, sonuc: 'Her yerde saate bakıldı ama gelmeniz not edildi.' }] },
{ id: 'dernek', deste: 'parti', ad: 'Dernek kongreleri', simge: 'kitap', bekle: 4, metin: 'Öğretmen, memur ve gençlik dernekleri aynı hafta kongrede. Kürsüye kimin çıkacağı merak ediliyor.', secenek: [
  { ad: 'Öğretmen kongresinde konuş', etki: { kay: -1, grup: { tobder: 18, esnafk: -5 } }, sonuc: 'Salon doluydu, soru önergesi gibi sorular geldi.' },
  { ad: 'Gençlik kurultayına katıl', etki: { kay: -1, grup: { ogrenci: 18, esnafk: -5 } }, sonuc: 'Konuşma iki kez sloganla kesildi.' },
  { ad: 'İkisine de temsilci yolla', etki: { grup: { tobder: 6, ogrenci: 6 } }, sonuc: 'Selamınız okundu.' }] },
{ id: 'kuskun', deste: 'parti', ad: 'Küskünleri dinle', simge: 'el', bekle: 5, metin: S => `Genel merkezin kapısında bekleyenler birikti. En uzun süredir aranmayan çevre: ${GRUPLAR[ihmal(S)[0]].ad}.`, secenek: S => { const [a, b] = ihmal(S); return [
  { ad: `${GRUPLAR[a].ad} ile oturup konuş`, etki: { kay: -1, huz: -3, grup: { [a]: 16 } }, sonuc: 'Sitemler bitince iş konuşulabildi.' },
  { ad: `${GRUPLAR[b].ad} ile oturup konuş`, etki: { kay: -1, huz: -3, grup: { [b]: 16 } }, sonuc: 'Geç kalınmıştı, ama kapı kapanmamış.' },
  { ad: 'Vekilleri tek tek dinle', etki: { kay: -2, huz: -10, mer: 4 }, sonuc: 'Üç gece sürdü. Herkesin bir defteri varmış.' }]; } },
{ id: 'kadin', deste: 'parti', ad: 'Kadın kolları', simge: 'megafon', bekle: 9, metin: 'Kadın kolları aylardır ev ev dolaşıyor. Şimdi kendilerinin de dinlenmesini istiyorlar.', secenek: [
  { ad: 'Mahalle toplantıları düzenle', etki: { kay: -1, oy: { isci: 1.2, memur: .8 } }, sonuc: 'Bir apartman dairesine kırk kişi sığdı. Konuşulan tek konu çarşı fiyatıydı.' },
  { ad: 'Listelerde yer sözü ver', etki: { mer: -4, dem: 2, oy: { memur: 1.3, genc: .6 } }, yon: [-.3, -.4], sonuc: 'Alkış uzun sürdü. Bazı il başkanları alkışa katılmadı.' },
  { ad: 'Kermes ve yardım gecesi yapsınlar', etki: { kay: 2, mer: 1 }, sonuc: 'Börekler bitti, kasa doldu, söz hakkı yine gelecek aya kaldı.' }] },
{ id: 'koyodasi', deste: 'parti', ad: 'Köy odası sohbeti', simge: 'ev', bekle: 7, metin: 'Yol bozuk, soba yanıyor, muhtar sizi bekliyor. Bu odada verilen söz bütün ilçeye yayılır.', secenek: [
  { ad: 'Yol ve elektrik sözü ver', etki: { dem: -1, oy: { koylu: 1.7 } }, sonuc: 'Muhtar sözü deftere yazdı, tarihini de ekledi.' },
  { ad: 'Söz verme, dert dinle', etki: { kay: -1, oy: { koylu: .9 }, grup: { ziraat: 9 } }, sonuc: 'Tutulan notlar üç sayfa etti. "Bu da ötekilere benzemiyor" dediler.' },
  { ad: 'İki küs aileyi barıştır', etki: { kay: 1, mer: 2, ger: -1 }, sonuc: 'Kahveler içildi, iki ailenin oyu da tartışmalı kaldı.' }] },
{ id: 'belediye', deste: 'parti', ad: 'Belediye başkanları', simge: 'ev', bekle: 8, kosul: S => S.ay >= 3 && (!S.yerel?.sonuc || sizinki(S).length > 0), metin: 'Yeni seçilen belediye başkanlarınız ellerinde faturalarla geldi. Çöp, su, otobüs, hepsi para istiyor.', secenek: [
  { ad: 'Ucuz ekmek fabrikasını destekle', etki: { kay: -2, oy: { isci: 1.6, memur: 1.1 }, grup: { esnafk: -6 } }, yon: [-.5, 0], sonuc: 'İlk ekmekler sıcak çıktı, fırıncılar odası soğuk karşıladı.' },
  { ad: 'Dolmuş ve pazar yerini düzene koy', etki: { kay: -1, oy: { esnaf: 1.4 }, grup: { esnafk: 8 } }, sonuc: 'Pazarcıya tezgâh, dolmuşçuya durak bulundu.' },
  { ad: 'Borcu borçla kapatsınlar', etki: { kay: 1, dem: -1, mer: -2 }, sonuc: 'Başkanlar boş dosyayla geldi, boş dosyayla döndü.' }] },
{ id: 'kahvalti', deste: 'parti', ad: 'Gazetecilerle kahvaltı', simge: 'gazete', bekle: 7, metin: 'Ankara temsilcileri masada. Soruların yarısı ülkeye, yarısı partinizin içine dair.', secenek: [
  { ad: 'Bütün soruları yanıtla', etki: { dem: 2, mer: -3, oy: { memur: 1.2 } }, sonuc: 'Ertesi gün üç ayrı manşet çıktı, üçü de sizden alıntıydı.' },
  { ad: 'Parti içindeki dedikoduyu yalanla', etki: { mer: 5, kay: -1, huz: -3 }, sonuc: 'Dedikodu bitti. Yerine yenisi henüz bulunamadı.' },
  { ad: 'Kulaktan kulağa bir haber sızdır', etki: { kay: 2, dem: -2, il: { AP: -2, CHP: -2 } }, sonuc: 'Haber "güvenilir bir kaynaktan" diye çıktı. Kaynağı herkes biliyordu.' }] },
{ id: 'kurultay', deste: 'parti', ad: 'Kongre takvimi', simge: 'kabine', bekle: 11, metin: 'İl kongreleri yaklaşıyor. Delege listeleri bugünden kavga sebebi.', secenek: [
  { ad: 'Listeleri genel merkez yazsın', etki: { mer: -5, dem: -2, kay: 3 }, sonuc: 'Kongreler sessiz geçti. Sessizlik herkesi biraz tedirgin etti.' },
  { ad: 'Delegeler serbestçe yarışsın', etki: { kay: -1, mer: 3, dem: 2 }, sonuc: 'Bir ilde sandalye uçtu, ötekilerde yalnızca laf.' },
  { ad: 'Genç isimlere yer aç', etki: { kay: -1, oy: { genc: 1.3 }, grup: { ogrenci: 8 } }, yon: [-.3, -.2], sonuc: 'Yönetim kurulunda yaş ortalaması on yıl düştü.' }] },
/* ---- hükümet ---- */
{ id: 'ekonomi', deste: 'hukumet', ad: 'Ekonomi paketi', simge: 'para', bekle: 6, metin: S => `Enflasyon %${S.enf.toFixed(0)}, döviz rezervi ${Math.round(S.dov)} milyon dolar. Kurmaylarınız üç ayrı reçete getirdi.`, secenek: [
  { ad: 'Para musluğunu kıs', etki: { enf: -2.4, buy: -.6, huk: -.6 }, yon: [.7, 0], sonuc: 'Kredi faizleri arttı, fiyatlar bir ölçüde durdu.' },
  { ad: 'Lirayı ayarla', etki: { dovA: 15, dov: 130, enf: 1.2, huk: -1 }, yon: [.6, 0], sonuc: 'Kur ayarı cuma gecesi açıklandı.' },
  { ad: 'Fiyatları denetle', etki: { enf: -1.1, buy: -.3, dovA: -5, oy: { isci: 1, tuccar: -1.4 } }, yon: [-.8, 0], sonuc: 'Etiketler donduruldu. Bazı mallar da vitrinden kayboldu.' },
  { ad: 'Yatırımı hızlandır', etki: { but: -1, buy: .9, isz: -.1, dov: -60, huk: .7 }, yon: [-.3, .2], sonuc: 'Temel atma takvimi doldu.' }] },
{ id: 'doviz', deste: 'hukumet', ad: 'Döviz arayışı', simge: 'dunya', bekle: 7, kosul: S => S.dov < 1500, metin: 'Merkez Bankası Başkanı önünüze ince bir dosya koydu. İnce olması iyiye işaret değil.', secenek: [
  { ad: 'IMF ile masaya otur', etki: { dov: 380, but: 1, buy: -.7, abd: 4, huk: -1.4 }, yon: [1.2, -.2], sonuc: 'Niyet mektubu imzalandı. Şartlar gazetelere sızdı.' },
  { ad: 'İşçi dövizine özel faiz ver', etki: { dovA: 13, but: -.4 }, sonuc: 'Gurbetçi kuyruğu bu defa banka önünde.' },
  { ad: 'Arap ülkelerinden kredi iste', etki: { dov: 240, abd: -3, kay: -1 }, yon: [-.1, .5], sonuc: 'Çöl sıcağında uzun bir görüşme, serin bir imza.' }] },
{ id: 'ortak', deste: 'hukumet', ad: 'Koalisyon yemeği', simge: 'kabine', bekle: 4, kosul: S => ortaklar(S).length > 0, metin: S => 'Ortakların durumu: ' + ortaklar(S).map(p => `${kisa(p)} ${Math.round(S.hukumet.sadakat[p])}/100`).join(', ') + '. Küçük kırgınlıklar büyümeden konuşmak gerek.', secenek: [
  { ad: 'Dertlerini dinle', etki: { ortak: 7 }, sonuc: 'Üç saat konuştular, siz not aldınız.' },
  { ad: 'Kadro ve ödenek ver', etki: { ortak: 16, but: -.5, dem: -2 }, sonuc: 'Genel müdürlük odalarında tabelalar değişti.' },
  { ad: 'Protokolü hatırlat, sert çık', etki: { ortak: -6, mer: 6 }, sonuc: 'Grubunuz memnun. Ortak ise hesabı ödemeden kalktı.' }] },
{ id: 'asayis', deste: 'hukumet', ad: 'Asayiş toplantısı', simge: 'kalkan', bekle: 5, metin: 'İçişleri Bakanlığında harita açık. Valiler telefonda, herkes sizden bir işaret bekliyor.', secenek: [
  { ad: 'Silah toplama seferberliği', etki: { ger: -4.5, but: -.2, kay: -1 }, sonuc: 'Kamyonla silah toplandı. Kamyonla da kaldı.' },
  { ad: 'Polisi yeniden eğit', etki: { ger: -3, dem: 3, but: -.3 }, yon: [-.2, -.2], sonuc: 'Yeni okul açıldı, eski alışkanlıklar direniyor.' },
  { ad: 'Dernekleri kapat', etki: { ger: -8, dem: -7, ord: 4, oy: { genc: -1.4 } }, yon: [.6, .5], sonuc: 'Kapılara mühür vuruldu.' }] },
{ id: 'ordu', deste: 'hukumet', ad: 'Millî Güvenlik Kurulu', simge: 'kalkan', bekle: 7, metin: S => `Komutanların tavrı ${S.ord > 60 ? 'rahat' : S.ord > 38 ? 'mesafeli' : 'soğuk'}. Kurul gündeminde iç güvenlik ve modernleşme var.`, secenek: [
  { ad: 'Savunma ödeneğini artır', etki: { ord: 10, but: -.7 }, sonuc: 'Komutanlar teşekkür etti.' },
  { ad: 'Terfi listesine karışma', etki: { ord: 4, dem: -1 }, sonuc: 'Teamül bozulmadı.' },
  { ad: 'Sivil denetimi güçlendir', etki: { ord: -8, dem: 7 }, yon: [-.5, -.4], sonuc: 'Kurulda çay içilmedi.' }] },
{ id: 'koylu', deste: 'hukumet', ad: 'Tarım desteği', simge: 'bugday', bekle: 7, metin: 'Tohum, gübre, mazot: hepsinin fiyatı arttı. Seçmenin yarıya yakını köyde.', secenek: [
  { ad: 'Gübreye destek ver', etki: { but: -.8, oy: { koylu: 1.9 } }, sonuc: 'Torbalar kooperatiften dağıtıldı.' },
  { ad: 'Kooperatifleri büyüt', etki: { but: -.3, oy: { koylu: .8, tuccar: -.7 } }, yon: [-.8, 0], sonuc: 'Aracının payı azaldı, sesi yükseldi.' },
  { ad: 'Traktör kredisini aç', etki: { dov: -70, buy: .2, oy: { koylu: 1.1, tuccar: .4 } }, yon: [.4, .1], sonuc: 'Bayiler önünde sıra var.' }] },
{ id: 'kadro', deste: 'hukumet', ad: 'Devlet kadroları', simge: 'kitap', bekle: 9, metin: 'Binlerce kadro boş. Partiniz "bizden olsun" diyor, bürokrasi "liyakat" diyor.', secenek: [
  { ad: 'Partilileri yerleştir', etki: { mer: 7, kay: 2, dem: -5, oy: { memur: -1.6 } }, sonuc: 'Genel merkezin önündeki kuyruk eridi.' },
  { ad: 'Sınavla al', etki: { dem: 4, mer: -4, oy: { memur: 1.7, genc: .7 } }, sonuc: 'Liste asıldı, itiraz eden çıkmadı.' }] },
{ id: 'yatirim', deste: 'hukumet', ad: 'Temel atma töreni', simge: 'fabrika', bekle: 6, metin: 'Dört ilden heyet geldi, hepsi fabrika istiyor. Ödenek bir taneye ancak yeter.', secenek: [
  { ad: 'Doğuya dokuma fabrikası', etki: { but: -.4, buy: .2, oy: { koylu: 1, isci: .7 } }, sonuc: 'Kurban kesildi, temel atıldı.' },
  { ad: 'Batıda sanayi bölgesi', etki: { but: -.3, buy: .5, oy: { tuccar: 1.3, isci: 1.2 } }, yon: [.5, -.1], sonuc: 'Bacalar iki yıla kalmaz tüter.' },
  { ad: 'Dördünün de temelini at', etki: { but: -.8, oy: { koylu: 1.4, esnaf: .8 }, dem: -2 }, sonuc: 'Dört tören, dört kurdele. Ödenek yine bir tane.' }] },
{ id: 'gecekondu', deste: 'hukumet', ad: 'Gecekondu dosyası', simge: 'ev', bekle: 8, metin: 'Büyük kentlerin yarısı gecekondu. Mahalle heyeti tapu istiyor, belediye yıkım ekibini bekletiyor.', secenek: [
  { ad: 'Tapu dağıt', etki: { but: -.3, dem: -1, oy: { isci: 1.9, memur: -.5 } }, yon: [-.3, .1], sonuc: 'Tapusunu alan duvarını o akşam badana etti.' },
  { ad: 'Yol, su ve okul götür', etki: { but: -.8, ger: -2, oy: { isci: .9, genc: .6 } }, sonuc: 'Musluktan su aktığı gün mahallede bayram vardı.' },
  { ad: 'Kaçak yapıyı yık', etki: { ger: 5, ord: 2, oy: { isci: -1.6, memur: .9 } }, yon: [.5, .2], sonuc: 'Dozer önünde saatlerce beklendi. Yıkılan duvar hafta sonu yeniden örüldü.' }] },
{ id: 'toplusozlesme', deste: 'hukumet', ad: 'Toplu sözleşme masası', simge: 'terazi', bekle: 7, metin: 'Kamu işçisinin sözleşmesi bitti. Sendika yüksek bir rakam yazdı, Maliye ise yazının altına soru işareti koydu.', secenek: [
  { ad: 'İstenen zammı ver', etki: { but: -.9, enf: .8, oy: { isci: 2 }, grup: { turkis: 12, tusiad: -8 } }, yon: [-.8, 0], sonuc: 'İmza töreninde alkış vardı, Maliye Bakanı yoktu.' },
  { ad: 'Ortada buluş', etki: { kay: -1, but: -.4, grup: { turkis: 5 } }, sonuc: 'Sabaha karşı el sıkışıldı, iki taraf da biraz kızgın.' },
  { ad: 'Grevi ertele', etki: { ger: 4, dem: -4, oy: { isci: -1.5, tuccar: 1.3 }, grup: { disk: -12, tusiad: 9 } }, yon: [.8, .2], sonuc: 'Erteleme kararı Resmî Gazete\'de, tepkisi fabrika kapısında yayımlandı.' }] },
{ id: 'karaborsa', deste: 'hukumet', ad: 'Karaborsayla mücadele', simge: 'bavul', bekle: 7, kosul: S => S.enf > 22, metin: 'Tüp, yağ ve ampul tezgâh altında. Herkes kimin sakladığını biliyor ama kimse adını söylemiyor.', secenek: [
  { ad: 'Depoları bastır', etki: { enf: -.6, oy: { isci: 1.3, tuccar: -1.5 }, grup: { esnafk: -7 } }, yon: [-.5, .1], sonuc: 'Depolardan iki vapur dolusu mal çıktı. Gazeteciler önceden oradaydı.' },
  { ad: 'İthalatı aç, rafı doldur', etki: { dov: -170, enf: -1.3, oy: { memur: 1 } }, yon: [.5, 0], sonuc: 'Kuyruklar kısaldı, döviz defteri de.' },
  { ad: 'Kooperatif mağazaları kur', etki: { but: -.4, oy: { isci: .7, esnaf: -.8 } }, yon: [-.6, 0], sonuc: 'İlk mağazanın önünde, mal olmasına rağmen kuyruk oldu.' }] },
{ id: 'ogretmen', deste: 'hukumet', ad: 'Okullar açılırken', simge: 'kitap', bekle: 9, metin: 'Köyde öğretmen yok, kentte sınıflar yetmiş kişilik. Bakanlıkta atama listeleri masa masa dolaşıyor.', secenek: [
  { ad: 'Köylere öğretmen ata', etki: { but: -.5, oy: { koylu: 1.1 }, grup: { tobder: 7 } }, sonuc: 'Lojmanı olmayan okula bile bir bavulla gelen oldu.' },
  { ad: 'Meslek okulu aç', etki: { kay: -1, buy: .2, oy: { isci: .8, tuccar: .7 } }, yon: [.2, .2], sonuc: 'Torna tezgâhı sınıfa sığmadı, duvar yıkıldı.' },
  { ad: 'Yakın isimleri müdür yap', etki: { kay: 2, mer: 4, dem: -3, grup: { tobder: -12 } }, sonuc: 'Tabelalar aynı kaldı, odalardaki isimler değişti.' }] },
{ id: 'hastane', deste: 'hukumet', ad: 'Hastane kuyruğu', simge: 'el', bekle: 8, metin: 'Sigorta hastanesinin önünde sabah ezanında sıra var. Doktorlar az, ilaç pahalı.', secenek: [
  { ad: 'Yeni hastane ve sağlık ocağı', etki: { but: -.7, oy: { koylu: .8, isci: 1 } }, sonuc: 'Ocağın sobasını köylü yaktı, ilk muayene bedava oldu.' },
  { ad: 'İlaç fiyatlarını düşür', etki: { enf: -.3, oy: { memur: 1, tuccar: -.9 } }, yon: [-.5, 0], sonuc: 'Kutular ucuzladı, bazı kutular da bulunmaz oldu.' },
  { ad: 'Bütün günlük çalışmayı zorunlu kıl', etki: { kay: -1, dem: 1, oy: { koylu: .5, memur: -1.1 } }, yon: [-.4, -.1], sonuc: 'Muayenehane tabelaları tek tek indi, homurtular kaldı.' }] },
/* ---- muhalefet ---- */
{ id: 'gensoru', deste: 'muhalefet', ad: 'Gensoru', simge: 'kursu', bekle: 8, kosul: S => hukumetVar(S), metin: S => `${S.hukumet.ad} ${iktidarSandalye(S)} vekile dayanıyor. Düşürmek için 226 oy bulmalısınız. Önerge reddedilirse grubunuz yıpranır.`, secenek: [
  { ad: 'Önergeyi ver, oylamaya git', etki: { kay: -1 }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'oyuncu', tutum: 'evet', hedef: 1 }) },
  { ad: 'Şimdilik imza topla', etki: { kay: 2, il: { DP: 3, CGP: 3, MSP: 2 } }, sonuc: 'Defterde isimler çoğalıyor.' }] },
{ id: 'kursu', deste: 'muhalefet', ad: 'Meclis kürsüsü', simge: 'megafon', bekle: 4, metin: 'Gündem dışı söz sırası sizde. On dakikanız, kalabalık bir basın locanız var.', secenek: [
  { ad: 'Hayat pahalılığını anlat', etki: { oy: { isci: 1.1, memur: 1.3, esnaf: .7 }, huk: -.5 }, sonuc: 'Sıra kapakları iki dakika vuruldu.' },
  { ad: 'Sokaktaki şiddeti sorgula', etki: { ger: -1, oy: { esnaf: 1.3, koylu: .7 }, huk: -.3 }, sonuc: 'İçişleri Bakanı cevap hakkı istedi.' },
  { ad: 'Özgürlükleri savun', etki: { dem: 3, oy: { genc: 1.1, memur: .8 } }, yon: [-.6, -.7], sonuc: 'Tutanak kâtibi bile başını kaldırdı.' }] },
{ id: 'golge', deste: 'muhalefet', ad: 'İktidara hazırlık', simge: 'kitap', bekle: 9, metin: 'Uzmanlarınız alternatif bir program üzerinde çalışıyor. Hangi alan öne çıksın?', secenek: [
  { ad: 'Ekonomi programı', etki: { kay: -1, oy: { tuccar: 1.5, memur: 1.3, isci: .7 } }, sonuc: 'İstanbul ve Ankara\'da iki kalabalık toplantı.' },
  { ad: 'Toplumsal barış programı', etki: { kay: -1, ger: -3, oy: { memur: 1, genc: .8 } }, sonuc: 'Barolardan ve odalardan destek geldi.' },
  { ad: 'Köy kalkınma programı', etki: { kay: -1, oy: { koylu: 1.6 } }, sonuc: 'Muhtarlar metni satır satır tartıştı.' }] },
{ id: 'transfer', deste: 'parti', ad: 'Vekil transferi', simge: 'el', bekle: 6, metin: 'Teşkilatın elinde partisinden memnun olmayan vekillerin listesi var. Hangi kapıyı çalacaksınız?',
  secenek: S => Object.keys(S.iliski).filter(p => S.sandalye[p] > 3).sort((a, b) => S.sandalye[b] - S.sandalye[a]).slice(0, 5).map(p => ({ ad: p === 'BGS' ? 'Bağımsızları davet et' : `${PARTILER[p].kisa} sıralarından vekil çek`, etki: { kay: -3, dem: -2 }, sonuc: '', yap: (S, A) => {
    const n = A.vekilTasi(S, p, S.parti, Math.min(S.sandalye[p] - 1, 1 + Math.floor(A.rast(S) * (p === 'BGS' ? 3 : 5)))); if (p !== 'BGS') A.iliskiDegis(S, S.parti, p, -10);
    A.haber(S, `${n} ${p === 'BGS' ? 'bağımsız vekil' : PARTILER[p].kisa + ' vekili'} ${PARTILER[S.parti].kisa} sıralarına geçti.`, 'hukumet'); S.ekran = { tur: 'sonuc', baslik: 'Yeni rozetler takıldı', metin: `${n} vekil grubunuza katıldı. Artık ${S.sandalye[S.parti]} vekilsiniz.${p === 'BGS' ? '' : ' Eski partileri bunu unutmayacak.'}`, etki: { kay: -3, dem: -2 } };
  } })).concat([{ ad: 'Listeyi yırt', etki: { dem: 2, mer: 2 }, sonuc: 'Transfer yapmadınız, saygı topladınız.' }]) },
{ id: 'cati', deste: 'parti', ad: 'Birleşme çağrısı', simge: 'el', bekle: 8, kosul: S => catiAday(S).length > 0, metin: 'Küçük bir partiyi kendi çatınıza davet edebilirsiniz. İlişkiniz 60 ve üstündeyse kapı açıktır; kabul etme ihtimali ilişkiyle artar.',
  secenek: S => catiAday(S).slice(0, 4).map(p => ({ ad: `${PARTILER[p].kisa} ile birleş (${S.sandalye[p]} vekil, ilişki ${Math.round(S.iliski[p])})`, etki: { kay: -4 }, sonuc: '', yap: (S, A) => {
    const ok = A.rast(S) < (S.iliski[p] - 45) / 50, n = S.sandalye[p]; if (ok) A.birles(S, p, S.parti); else A.iliskiDegis(S, S.parti, p, -3);
    S.ekran = { tur: 'sonuc', baslik: ok ? 'Tek çatı altında' : 'Teklif geri çevrildi', metin: ok ? `${n} vekil grubunuza katıldı. Artık ${S.sandalye[S.parti]} vekilsiniz.` : `${PARTILER[p].ad} tabelasını indirmeye razı olmadı.`, etki: { kay: -4 } };
  } })).concat([{ ad: 'Çağrıyı ertele', etki: { mer: 1 }, sonuc: 'Dosya rafa kalktı.' }]) },
{ id: 'arabulucu', deste: 'parti', ad: 'Arabuluculuk', simge: 'el', bekle: 5, metin: 'Ortak olmasını istediğiniz iki parti birbirine küsse kabine kurulmaz. Hangi iki lideri aynı sofraya oturtacaksınız?',
  secenek: S => Object.entries(S.arasi).map(([c, v]) => [c.split('|'), v]).filter(([c]) => !c.includes(S.parti) && !c.includes('TBP') && c.every(p => S.sandalye[p])).sort((a, b) => a[1] - b[1]).slice(0, 4)
    .map(([[a, b], v]) => ({ ad: `${PARTILER[a].kisa} ile ${PARTILER[b].kisa} arasını bul (şimdi ${Math.round(v)})`, etki: { kay: -1 }, yap: (S, A) => A.iliskiDegis(S, a, b, 12), sonuc: `${PARTILER[a].lider} ile ${PARTILER[b].lider} aynı masada çay içti. Aradaki buz biraz çözüldü.` }))
    .concat([{ ad: 'Kimsenin arasına girme', etki: { mer: 1 }, sonuc: 'Herkes kendi kavgasıyla baş başa kaldı.' }]) },
{ id: 'kulis', deste: 'muhalefet', ad: 'Kulis çalışması', simge: 'el', bekle: 4, metin: 'Hükûmetler kulislerde kurulur, kulislerde yıkılır. Kimin masasına oturacaksınız?', secenek: S => Object.keys(S.iliski).filter(p => p !== 'BGS' && p !== 'TBP').sort((a, b) => S.sandalye[b] - S.sandalye[a]).slice(0, 4).map(p => ({ ad: `${PARTILER[p].ad} ile görüş`, etki: { il: { [p]: 9 } }, sonuc: `${PARTILER[p].lider} sizi kapıda karşıladı.` })) },
{ id: 'mahkeme', deste: 'muhalefet', ad: 'Anayasa Mahkemesi', simge: 'terazi', bekle: 12, kosul: S => Object.values(S.yasalar).some(y => y.sahibi && y.sahibi !== S.parti), metin: 'Hükûmetin çıkardığı son yasalardan birinde usul hatası bulundu. Dava açma süresi bitmek üzere.', secenek: [
  { ad: 'İptal davası aç', etki: { kay: -1, dem: 3, oy: { memur: 1 }, huk: -.4 }, sonuc: 'Mahkeme dosyayı esastan görüşmeye karar verdi.' },
  { ad: 'Dosyayı pazarlıkta kullan', etki: { kay: 2, dem: -1 }, sonuc: 'Telefonlar kısa sürede çaldı.' }] },
{ id: 'arastirma', deste: 'muhalefet', ad: 'Meclis araştırması', simge: 'yasa', bekle: 8, kosul: S => hukumetVar(S), metin: 'Komisyon odasında üç çuval evrak var. Hangi dosyanın peşine düşeceğinizi siz seçeceksiniz.', secenek: [
  { ad: 'Kredi ve teşvik dosyaları', etki: { kay: -1, huk: -.8, oy: { esnaf: 1, memur: .7 }, grup: { tusiad: -7 } }, yon: [-.4, 0], sonuc: 'Tablolar uzundu, aynı adreslerin tekrar ettiği hemen görüldü.' },
  { ad: 'Cezaevleri ve işkence iddiaları', etki: { dem: 4, ord: -2, oy: { genc: 1.3 } }, yon: [-.6, -.5], sonuc: 'Komisyon tutanağı gazetelerde günlerce yayımlandı.' },
  { ad: 'Köy yatırımlarının akıbeti', etki: { oy: { koylu: 1.5 }, mer: 1 }, sonuc: 'Haritada görünen dört köprüden ikisi yerinde bulunamadı.' }] },
{ id: 'yuruyus', deste: 'muhalefet', ad: 'Büyük yürüyüş', simge: 'yumruk', bekle: 9, metin: 'Örgüt başkente yürümek istiyor. Kalabalık büyük olacak, kalabalığın ne yapacağı ise belli değil.', secenek: [
  { ad: 'Yürüyüşe sen de katıl', etki: { kay: -2, ger: 4, huk: -.8, oy: { isci: 1.8, genc: 1.4 } }, sonuc: 'Yol boyu balkonlardan karanfil atıldı.' },
  { ad: 'Kapalı salonda toplan', etki: { kay: -1, dem: 1, oy: { memur: 1.1, esnaf: .7 } }, sonuc: 'Salon doldu, dışarıda kalanlar hoparlörden dinledi.' },
  { ad: 'Örgütü vazgeçir', etki: { mer: -4, ord: 3, ger: -3 }, sonuc: 'Otobüsler geri döndü. Pankartlar depoda bekliyor.' }] },
{ id: 'catlak', deste: 'muhalefet', ad: 'Koalisyondaki çatlak', simge: 'kabine', bekle: 7, kosul: S => S.hukumet.uyeler.length > 1 && hukumetVar(S), metin: S => `${S.hukumet.ad} içinde ortakların arası her hafta biraz daha açılıyor. Küçük ortaklar koridorda sizinle konuşmaktan çekinmiyor.`,
  secenek: S => { const o = S.hukumet.uyeler.filter(p => p !== S.hukumet.basbakan && p !== S.parti), b = S.hukumet.basbakan, p = o.sort((x, y) => S.sandalye[y] - S.sandalye[x])[0] || b; return [
    { ad: `${kisa(p)} ile gizli görüş`, etki: { kay: -1, il: { [p]: 10, [b]: -5 }, huk: -.3 }, sonuc: 'Görüşme arka kapıdan yapıldı. Akşam olmadan duyuldu.' },
    { ad: 'Anlaşmazlığı kürsüde sergile', etki: { huk: -.9, il: { [p]: -4 }, oy: { memur: .9 } }, sonuc: 'İki bakanın çelişen sözlerini arka arkaya okudunuz.' },
    { ad: 'Kendi hâline bırak', etki: { kay: 1, mer: 1 }, sonuc: 'Çatlak, siz dokunmadan da büyüyor.' }]; } },
{ id: 'dertbirosu', deste: 'muhalefet', ad: 'Dert dinleme bürosu', simge: 'gazete', bekle: 7, metin: 'Meclis\'teki odanıza her gün torbayla mektup geliyor. Cevap yazacak üç kişi var.', secenek: [
  { ad: 'Emekli ve memur mektupları', etki: { kay: -1, oy: { memur: 1.7 } }, sonuc: 'Her mektuba imzalı cevap gitti. Bazıları çerçevelendi.' },
  { ad: 'Köyden gelen mektuplar', etki: { kay: -1, oy: { koylu: 1.3 }, grup: { ziraat: 8 } }, sonuc: 'Zarflardan çiğ süt fiyatı, kurumuş çay yaprağı ve bir fotoğraf çıktı.' },
  { ad: 'Hepsini bakanlığa havale et', etki: { huk: -.3, mer: 1 }, sonuc: 'Torbalar bakanlık kapısına yığıldı, fotoğrafı ertesi gün çıktı.' }] },
/* ---- dış siyaset, muhalefet: söz söyler, imza atmaz ---- */
{ id: 'm_abd', deste: 'dismuh', ad: 'Üsler tartışması', simge: 'dunya', bekle: 8, metin: S => S.ambargo ? 'Silah ambargosu sürüyor, meydanlarda üsler konuşuluyor. Masada siz yoksunuz ama mikrofon sizde.' : 'Amerikan üsleri yine gündemde. Pazarlığı hükûmetler yapar, muhalefete hesap sormak düşer.', secenek: [
  { ad: 'Üslerin hesabını sor', etki: { oy: { genc: 1.2, isci: .7 }, abd: -2, huk: -.3, ord: -1 }, yon: [-.6, .1], sonuc: 'Soru önergeniz Meclis\'e sunuldu, büyükelçilik bir nüshasını istedi.' },
  { ad: 'Büyükelçiyle görüş', etki: { kay: 2, abd: 2, oy: { genc: -.7 } }, yon: [.5, -.1], sonuc: 'Çay içildi, nezaketle dinlendiniz, hiçbir şey imzalanmadı.' },
  { ad: 'Ortak tutuma destek ver', etki: { huk: .4, ord: 1, mer: -2, il: { CHP: 3, AP: 3, CGP: 2 } }, sonuc: 'Dış politikada tek ses çağrınız alkışlandı, kendi grubunuz alkışı kısa tuttu.' }] },
{ id: 'm_aet', deste: 'dismuh', ad: 'Ortak Pazar kürsüsü', simge: 'kursu', bekle: 9, metin: 'Ortak Pazar takvimi yine tartışmada. Kürsü boş, broşürler hazır.', secenek: [
  { ad: 'Yerli sanayiyi savun', etki: { oy: { esnaf: 1.4, isci: .7, tuccar: -.8 }, aet: -2, huk: -.3 }, yon: [-.5, .6], sonuc: 'Küçük atölyeler konuşmanızı duvara astı.' },
  { ad: 'Avrupalı kardeş partilerle buluş', etki: { kay: -1, aet: 2, dem: 1, oy: { tuccar: 1.2, memur: .8 } }, yon: [.3, -.7], sonuc: 'Brüksel\'de dosyalar, İstanbul\'da fotoğraflar çoğaldı.' },
  { ad: 'Genel görüşme iste', etki: { kay: 2, huk: -.3, il: { MSP: 2, DP: 2, CGP: 2 } }, sonuc: 'Önerge gündeme alınmayı beklerken kulisler hareketlendi.' }] },
{ id: 'm_yunan', deste: 'dismuh', ad: 'Ege genel görüşmesi', simge: 'gemi', bekle: 8, metin: S => `Ege'de gerginlik ${Math.round(S.yun)}/100. Kıta sahanlığı ve hava sahası konusunda grubunuz sizden söz bekliyor.`, secenek: [
  { ad: 'Yumuşaklığı sert eleştir', etki: { yun: 3, ger: 1, huk: -.4, oy: { koylu: .7, esnaf: .7, genc: .7 } }, yon: [.2, .7], sonuc: 'Konuşmanız Atina gazetelerine de manşet oldu.' },
  { ad: 'Yunan muhataplarla görüş', etki: { kay: -1, yun: -3, aet: 2, oy: { memur: 1.2, tuccar: .7, koylu: -.6 } }, yon: [0, -.7], sonuc: 'İki taraf da görüşmenin yararlı olduğunu, bağlayıcı olmadığını açıkladı.' },
  { ad: 'Genel görüşme iste', etki: { dem: 1, kay: 1, mer: 2, huk: -.2 }, sonuc: 'Kıta sahanlığı ilk kez bazı sıralarda haritadan arandı.' }] },
{ id: 'm_kibris', deste: 'dismuh', ad: 'Kıbrıs dosyası', simge: 'ada', bekle: 9, kosul: S => S.kibris !== 'gergin', metin: 'Kıbrıs meselesi henüz kapanmadı. Ankara ne yapacağını tartışıyor, siz de ne diyeceğinizi.', secenek: [
  { ad: 'Millî davada destek ver', etki: { huk: .4, ord: 2, mer: -1, il: { CHP: 3, AP: 3, MSP: 3 } }, sonuc: 'Parti farkı gözetmediğinizi açıkladınız, basın bunu haber saydı.' },
  { ad: 'Diplomasi eksiğini eleştir', etki: { huk: -.5, ord: -1, oy: { memur: 1.4, genc: 1.2 } }, yon: [-.2, -.5], sonuc: 'Kürsüde harita açtınız, hükûmet sıralarından itiraz yükseldi.' },
  { ad: 'Adadaki Türklere heyet gönder', etki: { kay: -1, mer: 2, oy: { koylu: .8, esnaf: .8, genc: .5 } }, yon: [0, .4], sonuc: 'Heyetiniz Lefkoşa\'dan selam ve uzun bir ihtiyaç listesiyle döndü.' }] },
{ id: 'm_basin', deste: 'dismuh', ad: 'Yabancı basınla söyleşi', simge: 'televizyon', bekle: 8, metin: 'Londra\'dan bir televizyon ekibi geldi. Sorular Ankara\'da sorulmayacak kadar açık.', secenek: [
  { ad: 'Demokrasi vurgusu yap', etki: { aet: 3, dem: 1, oy: { memur: .8, genc: .7 } }, yon: [-.2, -.6], sonuc: 'Yayın kısaydı, adınızı doğru söylemeleri bile haber oldu.' },
  { ad: 'Dışarıya ülkeyi şikâyet etme', etki: { ord: 2, huk: .3, oy: { koylu: .9, esnaf: .6 } }, yon: [.1, .4], sonuc: '"İç meseleyi içeride konuşuruz" sözünüz alkış topladı.' },
  { ad: 'Söyleşiyi geri çevir', etki: { kay: 1, aet: -1 }, sonuc: 'Ekip ertesi gün rakibinizle görüştü.' }] },
{ id: 'm_sinir', deste: 'dismuh', ad: 'Sınır köyleri', simge: 'bavul', bekle: 9, metin: 'Sınırda mayın tarlası, kaçak çay ve geçim derdi yan yana. Köylüler heyetinizi bekliyor.', secenek: [
  { ad: 'Sınır ticareti serbest olsun de', etki: { ord: -2, oy: { koylu: 1.5, tuccar: .6 } }, sonuc: 'Köy meydanında alkış, karakolda sessizlik vardı.' },
  { ad: 'Kaçakçılığa karşı sert konuş', etki: { ord: 2, oy: { koylu: -.8, memur: 1.2 } }, yon: [.2, .3], sonuc: 'Gümrük memurları telgrafla teşekkür etti.' },
  { ad: 'Mayınlı arazi için önerge ver', etki: { kay: -1, dem: 1, mer: 2, grup: { ziraat: 9 } }, sonuc: 'Önerge komisyona gitti, arazi şimdilik olduğu gibi duruyor.' }] },
{ id: 'm_gurbet', deste: 'dismuh', ad: 'Gurbetçilerle buluşma', simge: 'bavul', bekle: 10, metin: 'Almanya\'daki işçiler bir salon tutmuş. Dertleri pasaport, gümrük, okul ve döviz; beklentileri büyük.', secenek: [
  { ad: 'Salon salon dolaş', etki: { kay: -2, oy: { isci: 1.6, koylu: 1 } }, sonuc: 'Köye yazılan mektuplarda adınız geçti.' },
  { ad: 'Bağış ve aidat topla', etki: { kay: 2, mer: 1, oy: { isci: -.6 } }, sonuc: 'Kasaya mark girdi, soru cevap kısmı kısa tutuldu.' },
  { ad: 'Alman sendikalarıyla görüş', etki: { kay: -1, aet: 2, oy: { isci: 1.1, memur: .6, tuccar: -.6 } }, yon: [-.6, -.2], sonuc: 'Frankfurt\'ta iki tercümanla uzun bir toplantı. Dertler bu defa Almanca da anlatıldı.' }] },
{ id: 'm_petrol', deste: 'dismuh', ad: 'Petrol faturası', simge: 'petrol', bekle: 9, metin: S => S.petrol ? 'Petrol pahalandı, benzin kuyruğunda herkesin bir fikri var. Sizinkini de soruyorlar.' : 'Devletin dışarıdan alımları kabarıyor, petrol faturası başta. Kürsü için hazır malzeme.', secenek: [
  { ad: 'Alım politikasını eleştir', etki: { huk: -.5, oy: { esnaf: 1.1, memur: .9, koylu: .7 } }, sonuc: 'Rakamlarınız manşete çıktı, küsuratı tartışıldı.' },
  { ad: 'Yerli kaynak kampanyası aç', etki: { kay: -1, oy: { isci: 1.2, genc: 1.1, tuccar: -.8 } }, yon: [-.7, .2], sonuc: '"Kendi petrolümüz" afişleri asıldı, kuyu sayısı aynı kaldı.' },
  { ad: 'Arap elçilerini ziyaret et', etki: { kay: 2, abd: -1, oy: { memur: -.6 } }, yon: [0, .7], sonuc: 'Kahveler acıydı, iyi dilekler boldu.' }] },
/* ---- dış ilişkiler, yalnızca hükûmet ---- */
{ id: 'abd', deste: 'dis', ad: 'Washington hattı', simge: 'dunya', bekle: 8, metin: S => `Amerika ile ilişkiler ${S.abd > 60 ? 'sıcak' : S.abd > 38 ? 'ılık' : 'soğuk'}. ${S.ambargo ? 'Silah ambargosu sürüyor.' : 'Üsler ve yardım konusu masada.'}`, secenek: [
  { ad: 'Yakınlaş', etki: { abd: 9, ssc: -4, dov: 60 }, yon: [.7, -.1], sonuc: 'Büyükelçi akşam yemeğine kaldı.' },
  { ad: 'Ambargoyu kaldırmaları için bastır', goster: S => S.ambargo > 0, kosul: S => S.abd >= 58, engel: 'Amerika ile ilişkinin en az 58 olması gerekir.', etki: { ambargo: 0, kay: -2, ord: 6, abd: 4, huk: 1.2 }, sonuc: 'Kongre az farkla oyladı: ambargo kalkıyor.' },
  { ad: 'Üsleri pazarlık konusu yap', etki: { abd: -7, ssc: 4, oy: { genc: 1.2 }, ord: -1 }, yon: [-.8, .2], sonuc: 'Pentagon\'da ışıklar geç söndü.' }] },
{ id: 'aet', deste: 'dis', ad: 'Ortak Pazar', simge: 'dunya', bekle: 9, metin: '"Onlar ortak, biz pazar" diyenler ile "Avrupa\'dan kopmayalım" diyenler karşı karşıya.', secenek: [
  { ad: 'Uyum takvimini hızlandır', etki: { aet: 9, dovA: -3, oy: { tuccar: 1.2, esnaf: -.8 } }, yon: [.8, -.9], sonuc: 'Brüksel memnun.' },
  { ad: 'İşçilere serbest dolaşım iste', etki: { aet: 2, oy: { isci: 1.2 } }, sonuc: 'Dosya kabul edildi, cevap gelmedi.' },
  { ad: 'Yükümlülükleri dondur', etki: { aet: -11, dovA: 6, oy: { esnaf: 1.4, isci: .7 } }, yon: [-.6, .9], sonuc: 'Yerli sanayici rahatladı.' }] },
{ id: 'yunan', deste: 'dis', ad: 'Atina ile temas', simge: 'gemi', bekle: 8, metin: S => `Ege'de gerginlik ${Math.round(S.yun)}/100. Kıta sahanlığı, hava sahası ve adalar dosyası açık.`, secenek: [
  { ad: 'Zirve öner', etki: { yun: -11, aet: 3, abd: 3, kay: -1 }, yon: [0, -.4], sonuc: 'Brüksel\'de kısa bir zirve, uzun bir el sıkışma.' },
  { ad: 'Lahey\'e birlikte gitmeyi öner', etki: { yun: -7, dem: 1, ord: -2 }, sonuc: 'Hukukçular haritaları açtı.' },
  { ad: 'Donanmayı göster', etki: { yun: 10, ord: 5, huk: .7, aet: -3 }, sonuc: 'Tatbikat radyodan canlı anlatıldı.' }] },
{ id: 'kibris', deste: 'dis', ad: 'Kıbrıs masası', simge: 'ada', bekle: 9, kosul: S => ['harekat1', 'harekat2', 'kanton'].includes(S.kibris) && S.ay > 11, metin: S => `Adanın yaklaşık yüzde ${pay(S) ?? 30} kadarı Türk yönetiminde. ${S.kibris === 'kanton' ? 'Anlaşma kâğıt üzerinde, uygulaması sizden para ve sabır istiyor.' : 'Kalıcı bir anlaşma yok, Lefkoşa\'dan her hafta yeni bir ihtiyaç listesi geliyor.'}`, secenek: [
  { ad: 'Yeniden masaya otur, teklif ver', goster: S => S.kibris.startsWith('harekat'), etki: { kay: -2, ord: -2 }, not: 'Yeni bir teklif hazırlarsınız. Kabul edilirse kalıcı anlaşma imzalanır.', sonuc: '', yap: S => { adaKur(S); S.ada.tur = TUR_SINIRI - 1; S.ada.karsi = null; konferansAc(S); } },
  { ad: 'Harekâtı yeniden başlat', goster: S => S.kibris.startsWith('harekat') && ilerlenebilir(S), etki: { kay: -1, aet: -3, yun: 4 }, not: 'Sonraki adımda birliklerin nerede duracağını seçersiniz. Bedeli 1974 yazındakinden ağırdır.', sonuc: 'Genelkurmay haritaları yeniden açtı. Çıkarma gemileri Mersin\'de toplanıyor.', yap: S => { adaKur(S); S.kuyruk.unshift('kibris_harekat'); } },
  { ad: 'Kuzeye su, yol ve kredi götür', etki: { but: -.6, ord: 3, huk: .5, aet: -2 }, sonuc: 'İlk boru hattı Mersin\'den gemiyle geldi.' },
  { ad: 'Birliklerin bir bölümünü çek', etki: { ord: -7, abd: 5, aet: 4, yun: -6 }, yon: [-.1, -.4], sonuc: 'Çıkarma gemileri bu defa dönüş için yanaştı.' },
  { ad: 'Lefkoşa\'yı ziyaret et', etki: { kay: -1, yun: 4, oy: { koylu: .9, esnaf: .9 } }, yon: [0, .3], sonuc: 'Yol boyunca bayraklar asıldı. Atina bir nota gönderdi.' }] },
{ id: 'almanya', deste: 'dis', ad: 'Bonn hattı', simge: 'bavul', bekle: 9, metin: 'Almanya yeni işçi almıyor. İçerideki işçilerin aile, emeklilik ve kesin dönüş sorunları birikti.', secenek: [
  { ad: 'Aile birleşimi için bastır', etki: { kay: -1, oy: { isci: 1.3, koylu: .7 }, aet: -2 }, sonuc: 'Sirkeci\'den kalkan trenlerde bu defa çocuklar da vardı.' },
  { ad: 'Dönüş yapanlara fabrika kredisi', etki: { but: -.4, buy: .3, dovA: 4, oy: { isci: .7 } }, yon: [-.2, .2], sonuc: 'İşçi şirketleri kuruldu. Bir kısmının yalnızca tabelası vardı.' },
  { ad: 'Askerî yardım iste', etki: { ord: 5, aet: 2, oy: { genc: -.7 } }, yon: [.4, 0], sonuc: 'Kullanılmış ama çalışır durumda bir liste geldi.' }] },
{ id: 'balkan', deste: 'dis', ad: 'Balkan komşuları', simge: 'el', bekle: 9, metin: 'Sofya ile Bükreş görüşmek istiyor. Elektrik, göç, kamyon yolları: hepsi birbirine bağlı.', secenek: [
  { ad: 'Elektrik alımı anlaşması yap', etki: { dov: -60, buy: .4, ssc: 3 }, sonuc: 'Sınırdan ilk akım geçtiği gece Trakya karanlıkta kalmadı.' },
  { ad: 'Parçalanmış aileler için göç anlaşması', etki: { kay: -1, but: -.2, oy: { koylu: .9, esnaf: .7 } }, sonuc: 'Kapıkule\'de bavullar, kucaklaşmalar ve uzun formlar.' },
  { ad: 'Balkan zirvesine katıl', etki: { yun: -6, aet: 2, kay: -1 }, yon: [-.1, -.3], sonuc: 'Aile fotoğrafında kimse komşusuna bakmadı ama hepsi geldi.' }] },
{ id: 'tahran', deste: 'dis', ad: 'Tahran ile pazarlık', simge: 'petrol', bekle: 9, metin: 'Petrol geliri artan İran büyük siparişler veriyor. Kamyonlar sınırda, liman sırası haftalar sürüyor.', secenek: [
  { ad: 'Transit taşımadan pay al', etki: { dovA: 9, but: -.2 }, sonuc: 'Kamyon konvoyu Erzurum\'a kadar uzadı, yollar biraz daha çöktü.' },
  { ad: 'Ortak sanayi kredisi iste', etki: { dov: 190, kay: -2, ssc: -3 }, yon: [.3, 0], sonuc: 'Kredi sözü alındı, ilk dilimi geldi, ikincisi için beklenecek.' },
  { ad: 'Kültür ve ulaşım anlaşması yap', etki: { aet: -1, abd: 3, oy: { tuccar: .9 } }, sonuc: 'Demiryolu hattı haritada tamamlandı, arazide biraz yolu var.' }] },
{ id: 'sovyet', deste: 'dis', ad: 'Moskova ile ticaret', simge: 'fabrika', bekle: 9, metin: 'Kuzey komşu ucuz kredi ve ağır sanayi tesisi öneriyor. Karşılığı narenciye, fındık ve biraz da iyi niyet.', secenek: [
  { ad: 'Anlaşmayı genişlet', etki: { ssc: 10, abd: -5, buy: .3, dov: 80 }, yon: [-.7, -.1], sonuc: 'Gemiler dolusu portakal Odesa yolunda.' },
  { ad: 'Yalnızca ticaret yap', etki: { ssc: 5, dovA: 3 }, sonuc: 'Siyaset konuşulmadı, fındık konuşuldu.' }] },
{ id: 'arap', deste: 'dis', ad: 'Petrol diplomasisi', simge: 'petrol', bekle: 9, metin: 'Petrol faturasını hafifletmenin yolu Bağdat\'tan, Trablus\'tan ve Riyad\'dan geçiyor.', secenek: [
  { ad: 'Boru hattını hızlandır', etki: { dovA: 13, but: -.4, kay: -1 }, sonuc: 'Kerkük\'ten Yumurtalık\'a ilk borular döşendi.' },
  { ad: 'Vadeli petrol al', etki: { dov: 230, dovA: -3 }, yon: [0, .5], sonuc: 'Fatura gelecek seneye yazıldı.' },
  { ad: 'İslam Konferansı\'na üst düzey katıl', etki: { dovA: 6, abd: -2, aet: -2, ord: -2, oy: { koylu: .6, esnaf: .6 } }, yon: [0, 1], sonuc: 'Aile fotoğrafında ön sıradaydınız.' }] },
];
export const KART = Object.fromEntries(KARTLAR.map(k => [k.id, k]));
