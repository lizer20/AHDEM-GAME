// Olaylar. ay: ilk çıkabileceği ay (0 = Ekim 1973), pencere: kaç ay bekleyebileceği.
// ek: motorun dışında, yap içinde olan etkinin ekranda görünen karşılığı [ad, miktar, tür]. not: sonucu sayıya dökülemeyen seçenek için tek cümle. gelis: iktidardayken olayın kendi getirdiği etki.
// iktidar / muhalefet: oyuncunun konumuna göre seçenekler. gidis: oyuncu muhalefetteyken kendiliğinden olan etki.
import { PARTILER, BAKANLIKLAR } from './partiler.js';
import { YASA } from './yasalar.js';
import { kanatDerdi, ayril, altSinir } from './baski.js';
import { iktidarda, basbakanMi, ortaklar, hukumetVar, iktidarSandalye, tarih, oyuncuHizipleri, partiTepkisi, ERKEN_SON } from './motor.js';
import { DUZENLER, TUR_SINIRI, EN_COK, adaKur, konferansAc, karsiKabul, harekatYap, kaos, pay, savasAyi, gecHarekat, hatlar, ilerlenebilir } from './kibris.js';
import { KOSK, PARTI_OLAYLARI } from './partiye.js';
import { KAMPANYA_OLAYLARI } from './genel.js';
import { RADYO_OLAYLARI } from './radyo.js';
import { SENATO_OLAYLARI } from './senato.js';
import { KURULTAY_OLAYLARI } from './kurultay.js';
import { ORDU_OLAYLARI } from './ordu.js';
import { ZINCIR } from './zincir.js';
import { hatirla } from './hafiza.js';
import { yerelKur, yerelAc, sandikAc, sizinki } from './yerel.js';
const kisa = p => PARTILER[p].kisa;
function kanatKop(S, A, pay) {
  const b = S.bloklar.find(x => x.id === S.bayrak.kanat); if (!b) return;
  const n = Math.min(Math.max(1, Math.round(b.n * pay)), S.sandalye[S.parti] - altSinir(S));
  if (n < 1) { S.ekran = { tur: 'sonuc', baslik: 'Kimse gidemedi', metin: 'Grup o kadar küçüldü ki ayrı bir parti kuracak kadar imza çıkmadı.' }; return; }
  b.sadakat = 0; const h = A.blokKop(S, S.parti, n); b.sadakat = 55;
  S.ayrilik.kopma ??= S.ay; S.ayrilik.sayi++; S.huzursuz = Math.max(0, S.huzursuz - 18);
  S.ekran = { tur: 'sonuc', baslik: 'Kanat koptu', metin: `${h.n} vekil ayrılıp ${PARTILER[h.hedef].ad} sıralarına oturdu. Grubunuz ${S.sandalye[S.parti]} vekile indi. Bir gün dönebilirler.` };
}

// Bir kanadın derdi için verilen söz: o grup ya da kesim kazanılır, karşı taraf biraz küser
const KARSI = { turkis: 'disk', disk: 'tusiad', tusiad: 'disk', esnafk: 'tusiad', ziraat: 'tobder', tobder: 'esnafk', ogrenci: 'esnafk' };
function soz(d, k) {
  if (!d) return {};
  return d.tur === 'grup' ? { grup: { [d.id]: Math.round(16 * k), [KARSI[d.id]]: -Math.round(7 * k) } } : { oy: { [d.id]: 2 * k, [d.id === 'tuccar' ? 'isci' : 'tuccar']: -1 * k } };
}

export const OLAYLAR = [
/* ---- 1973 ---- */
{ id: 'secim_sonucu', simge: 'sandik', ust: 'KİMSE TEK BAŞINA YETMİYOR', ad: 'Sandıktan koalisyon çıktı',
  metin: S => `14 Ekim gecesi sayım bitti: CHP 185, AP 149, MSP 48, DP 45, CGP 13, MHP 3, TBP 1, bağımsızlar 6. Hükûmet için güvenoyunda kabullerin retleri geçmesi gerekiyor ve bütün gözler ${KOSK[S.parti]}. Naim Talu hükûmeti yeni kabine kurulana kadar vekâleten görevde.`,
  secenek: [
    { ad: 'Halka teşekkür mitingi düzenle', etki: { oy: { koylu: .8, isci: .8 }, mer: 2 }, sonuc: 'Meydan doldu. Kürsüden inerken aklınızda tek soru vardı: kiminle?' },
    { ad: 'Hemen Meclis kulisine in', etki: { kay: 2 }, sonuc: 'Kulislerde çay bardakları boşaldı, defterinize yeni isimler yazıldı.' },
    { ad: 'Partiyi topla, muhasebe yap', etki: { mer: 6 }, sonuc: 'Kapalı toplantı uzun sürdü ama kimse kapıyı çarpıp çıkmadı.' }] },
{ id: 'bogaz_koprusu', simge: 'gemi', ust: 'İKİ KITA KARADAN BİRLEŞTİ', ad: 'Boğaziçi Köprüsü açıldı',
  metin: 'Cumhuriyet\'in 50. yılında, 30 Ekim günü Cumhurbaşkanı Korutürk Boğaziçi Köprüsü\'nü hizmete açtı. Asya ile Avrupa ilk kez karayoluyla bağlandı. Herkes köprüden bir pay çıkarmak istiyor.',
  secenek: [
    { ad: 'Cumhuriyet\'in eseri diye kutla', etki: { ger: -2, oy: { memur: 1, koylu: -.5 } }, sonuc: 'Ortak gurur dili tuttu. Köylü "bizim yol ne olacak" diye sordu.' },
    { ad: 'Sıra Anadolu yollarında de', etki: { oy: { koylu: 1.1, tuccar: -.7 } }, sonuc: 'Kasabalar alkışladı. İstanbul\'un iş çevreleri sözünüzü not etti.' },
    { ad: '"Zengine köprü" diye eleştir', etki: { ger: 2, oy: { isci: 1, genc: .7, tuccar: -1.1, esnaf: -.6 } }, yon: [-.6, 0], sonuc: 'Gecekondularda karşılık buldu. Bayram gününde eleştiriyi yakıştırmayan da çok oldu.' }] },
{ id: 'petrol_krizi', ay: 1, pencere: 0, simge: 'petrol', ust: 'VARİL FİYATI ALDI BAŞINI GİDİYOR', ad: 'Petrol krizi dünyayı sardı',
  metin: 'Arap ülkelerinin petrol kısıntısı bütün hesapları altüst etti. Varil fiyatı katlanıyor, benzinciler önünde kuyruklar başladı. Hazinede işçi dövizleriyle biriken 2 milyar dolar var, ama bu fiyatla ne kadar dayanacağı meçhul.',
  iktidar: [
    { ad: 'Tasarruf çağrısı yap', etki: { petrol: 1, dov: 80, buy: -.3, oy: { memur: .5, esnaf: -.4 } }, sonuc: 'Vitrin ışıkları erken söndü. Çağrı ciddi bulundu ama sevilmedi.' },
    { ad: 'Petrol üreticisi ülkelerle dostluğu savun', etki: { petrol: 1, abd: -4 }, yon: [-.2, .5], sonuc: 'Bağdat ve Trablus\'tan sıcak mesajlar geldi.' },
    { ad: 'Fiyatlar halka yansıtılmasın de', etki: { petrol: 1, but: -.9, oy: { koylu: .8, isci: .8, esnaf: .6 } }, sonuc: 'Vatandaş rahatladı. Hesabı Hazine ödeyecek.' }],
  gidis: { petrol: 1, but: -.4 },
  muhalefet: [
    { ad: 'Tasarrufa destek ver', etki: { huk: .3, oy: { memur: .8, esnaf: -.3 } }, sonuc: 'Parti binasında da ışıklar erken söndü. Çağrınız ciddi bulundu.' },
    { ad: 'Petrol üreticileriyle dostluğu savun', etki: { abd: -2, il: { MSP: 2 }, oy: { esnaf: .4 } }, yon: [-.2, .5], sonuc: 'Bağdat ve Trablus elçiliklerinden sıcak mesajlar geldi.' },
    { ad: 'Fiyatlar halka yansımasın de', etki: { huk: -.3, oy: { koylu: 1, isci: .7, esnaf: 1.2 } }, sonuc: 'Meydan alkışladı. Hesabı kimin ödeyeceğini kimse sormadı.' }] },
{ id: 'yerel_hazirlik', ay: 1, pencere: 0, simge: 'kabine', ust: 'GÖZLER BELEDİYELERDE', ad: 'Adayları kim belirleyecek?',
  metin: 'Yerel seçim 9 Aralık\'ta. İl başkanları adaylarını sıraya dizdi, genel merkezin elinde başka bir liste var. Seçeceğiniz yol, gelecek ay sandığa hangi isimlerle gidileceğini belirleyecek.',
  secenek: [
    { ad: 'Önseçim yap, teşkilat seçsin', etki: { mer: 4, dem: 1 }, not: 'Yerel seçimde her şehirde az bir katkı sağlar.', sonuc: 'Sandıklar parti binalarına kuruldu. Kaybeden adayların çoğu kazananı kutladı.', yap: S => { yerelKur(S).yontem = 'onsecim'; } },
    { ad: 'Listeyi genel merkezde yaz', etki: { mer: -3, kay: 1 }, not: 'Yerel seçimde İstanbul, Ankara ve İzmir\'de güç katar.', sonuc: 'Üç büyük kentin adayları bir gecede belli oldu. Bazı il başkanları haberi gazeteden öğrendi.', yap: S => { yerelKur(S).yontem = 'merkez'; } },
    { ad: 'Tanınmış isimleri ikna et', etki: { kay: -2, oy: { memur: .7 } }, not: 'Yerel seçimde bütün şehirlerde güç katar.', sonuc: 'Bir mimar, bir doktor, bir de eski futbolcu aday oldu.', yap: S => { yerelKur(S).yontem = 'isim'; } }] },
{ id: 'almanya_isci', ay: 1, pencere: 2, simge: 'bavul', ust: 'GURBET KAPISI KAPANDI', ad: 'Almanya işçi alımını durdurdu',
  metin: 'Batı Almanya yabancı işçi alımını durdurduğunu açıkladı. Sırada bekleyen yüz binlerce kişi evine döndü. İşçi dövizleriyle ayakta duran ekonomi için tatsız bir haber.',
  iktidar: [
    { ad: 'Yurt içinde iş seferberliği başlat', etki: { isz: -.2, but: -.5, oy: { isci: 1.3 } }, yon: [-.6, .1], sonuc: 'İş ve İşçi Bulma Kurumu önündeki kalabalık umutla dinledi.' },
    { ad: 'Yeni ülkelerle anlaşma ara', etki: { isz: -.1, dovA: 12, kay: -1 }, sonuc: 'Libya ve Suudi Arabistan işçi almaya hazır görünüyor.' },
    { ad: 'Gurbetçinin birikimini sanayiye çağır', etki: { dovA: 2, buy: .2, oy: { esnaf: .9 } }, yon: [.2, .4], sonuc: 'İşçi şirketleri birer birer kuruluyor. Hepsi fabrika kurabilecek mi, zaman gösterecek.' }],
  gidis: { isz: .2, dovA: -3 }, gelis: { isz: .3, dovA: -4 },
  muhalefet: [
    { ad: 'Dönen işçiye iş iste', etki: { huk: -.3, oy: { isci: 1.3 } }, yon: [-.6, .1], sonuc: 'İş ve İşçi Bulma Kurumu önündeki kalabalık sizi umutla dinledi.' },
    { ad: 'Gurbetçi derneklerini ziyaret et', etki: { kay: -1, oy: { isci: .9, koylu: .7 } }, sonuc: 'Köln\'de salon doldu. Herkesin elinde bir dilekçe vardı.' }] },
{ id: 'yerel_secim', ay: 2, pencere: 0, simge: 'sandik', ust: 'BELEDİYELER İÇİN GERİ SAYIM', ad: 'Yerel seçime günler kaldı',
  metin: '9 Aralık\'ta belediye başkanları ve il genel meclisleri seçiliyor. Genel seçimden yalnızca sekiz hafta sonra herkes yeniden meydanda. Büyük kentlerde yarış çekişmeli, Anadolu\'da küçük partiler ve bağımsızlar sürpriz peşinde.',
  secenek: [
    { ad: 'Kampanyayı kendin yönet', etki: {}, not: 'Şehirleri, söylemi ve ittifakı siz seçersiniz. Beklenenden iyi sonuç kazandırır, kötü sonuç kaybettirir.', sonuc: '', yap: yerelAc },
    { ad: 'İl başkanlarına bırak', etki: { kay: 1, mer: -3 }, not: 'Kampanya yapmadan sandığa gidilir.', sonuc: '', yap: (S, A) => sandikAc(S, A, false) }] },
{ id: 'inonu', ay: 2, pencere: 0, simge: 'kurdele', ust: 'İSMET PAŞA\'YI KAYBETTİK', ad: 'İnönü toprağa verildi',
  metin: 'Kurtuluş Savaşı komutanı, ikinci Cumhurbaşkanı ve CHP\'nin eski genel başkanı İsmet İnönü 25 Aralık\'ta hayata veda etti. Devlet töreniyle Anıtkabir\'e defnedildi. Dost düşman herkes tabutunun arkasında yürüdü.',
  secenek: [
    { ad: 'Birlik çağrısı yap', etki: { ger: -4, ord: 5, il: { CHP: 3, AP: 3, CGP: 4 } }, sonuc: 'Bir günlüğüne de olsa Meclis tek ses oldu.' },
    { ad: 'Demokrasiye geçişteki rolünü an', etki: { dem: 3, oy: { memur: 1 } }, sonuc: 'Konuşmanız radyodan bütün yurda ulaştı.' },
    { ad: 'Sessizce saygını sun', etki: { ord: 2, kay: 1 }, sonuc: S => S.parti === 'CHP' ? 'Kortejde ailenin arkasında yürüdünüz, tek söz söylemediniz. Eski partililer bunu unutmadı.' : 'Kortejde en arkada yürüdünüz. Gören gördü.' }] },
/* ---- 1974 ---- */
{ id: 'zamlar', ay: 5, pencere: 2, simge: 'para', ust: 'ZAM YAĞMURU', ad: 'KİT ürünlerine zam kapıda',
  metin: 'Şekerden çimentoya, kâğıttan demire devlet fabrikaları zararına satış yapıyor. Maliye "ya zam ya para basmak" diyor. Çarşı pazar diken üstünde.',
  iktidar: [
    { ad: 'Zammı bir defada yap', etki: { enf: 1.8, but: 1.6, huk: -1.2 }, yon: [.6, 0], sonuc: 'Etiketler bir gecede değişti. Kıyamet koptu ama Hazine nefes aldı.' },
    { ad: 'Zammı aylara yay', etki: { enf: .8, but: .5, huk: -.4 }, sonuc: 'Acı ilaç damla damla verildi.' },
    { ad: 'Zam yok, Hazine karşılasın', etki: { but: -1.4, huk: .9 }, yon: [-.6, 0], sonuc: 'Alkışlar yükseldi. Merkez Bankası matbaası mesaiye kaldı.' }],
  gidis: { enf: 1.2, but: .8, huk: -.8 },
  muhalefet: [
    { ad: 'Boş file ile kürsüye çık', etki: { oy: { isci: 1, memur: 1.2, esnaf: .5 } }, sonuc: 'Fotoğrafınız bütün gazetelerin birinci sayfasında.' },
    { ad: 'Çare öner, sorumlu görün', etki: { kay: 1, ord: 1, oy: { memur: .7 } }, sonuc: 'İş çevreleri ve bürokrasi notunu aldı.' }] },
{ id: 'dc10', ay: 5, pencere: 0, simge: 'kurdele', ust: 'PARİS\'TE UÇAK FACİASI', ad: 'Paris yakınlarında 346 ölü',
  metin: 'THY\'nin Paris-Londra seferini yapan DC-10 uçağı 3 Mart\'ta kalkıştan az sonra Ermenonville ormanına düştü. Kurtulan yok. Kargo kapısının havada açıldığı söyleniyor.',
  secenek: [
    { ad: 'Yapımcı şirketten hesap sorulsun', etki: { abd: -3, oy: { memur: .6, genc: .4 } }, sonuc: 'Soruşturma dosyası Atlantik\'in iki yakasında birden açıldı.' },
    { ad: 'Yas ilan edilsin, inceleme beklensin', etki: { ger: -2, abd: 1 }, sonuc: 'Bayraklar yarıya indi.' }] },
{ id: 'kita_sahanligi', ay: 7, pencere: 1, simge: 'gemi', ust: 'EGE\'DE SULAR ISINIYOR', ad: 'Çandarlı gemisi denize açılıyor',
  metin: 'Yunanistan Ege\'de petrol buldu, kıta sahanlığının tamamına sahip çıkıyor. Ankara\'da ise Çandarlı araştırma gemisinin donanma eşliğinde Ege\'ye açılması konuşuluyor.',
  iktidar: [
    { ad: 'Gemiyi savaş gemileriyle gönder', etki: { yun: 12, ord: 5, huk: 1, aet: -3 }, sonuc: 'Çandarlı rıhtımdan mehterle uğurlandı. Atina alarmda.' },
    { ad: 'Önce Atina\'yla masaya otur', etki: { yun: -7, aet: 4, ord: -2 }, sonuc: 'İki bakan el sıkıştı. Harita üzerinde ise kimse geri adım atmadı.' }],
  gidis: { yun: 10, ord: 3 },
  muhalefet: [
    { ad: 'Millî davada hükûmetin yanındayız', etki: { ord: 3, ger: -2, il: { CHP: 3, AP: 3 } }, sonuc: 'Dış meselede tek cephe görüntüsü verildi.' },
    { ad: 'Hükûmeti geç kalmakla suçla', etki: { yun: 3, oy: { koylu: .6, genc: .6 } }, sonuc: 'Kürsü sert, manşet büyüktü.' }] },
{ id: 'af_catlagi', ay: 7, pencere: 2, simge: 'terazi', kosul: S => hukumetVar(S) && !S.yasalar.af, ust: 'KİM AFFEDİLECEK?', ad: S => ['CHP', 'MSP'].every(p => S.hukumet.uyeler.includes(p)) ? 'Genel afta ortaklık çatladı' : 'Genel af Meclisi böldü',
  metin: S => `Cumhuriyet'in 50. yılı için dar kapsamlı bir af Meclisten geçti. Düşünce suçları sayılan 141 ve 142. maddelerden hüküm giyenler kapsam dışında kaldı. ${['CHP', 'MSP'].every(p => S.hukumet.uyeler.includes(p)) ? (S.parti === 'CHP' ? 'Ortağınız MSP\'den bir grup vekil bu maddelerde sizden ayrı oy kullandı.' : S.parti === 'MSP' ? 'Sizin sıralarınızdan bir grup vekil bu maddelerde ortağınız CHP\'den ayrı oy kullandı.' : 'MSP\'den bir grup vekil bu maddelerde ortağı CHP\'den ayrı davrandı.') + ' Koalisyonda güven sorunu konuşuluyor.' : 'Sağ oylar kapsamı daralttı, sol ise "yarım af" diyor.'} Şimdi gözler Anayasa Mahkemesi'nde.`,
  gidis: { ger: -1, dem: 1 },
  iktidar: [
    { ad: 'Affın genişletilmesini savun', etki: { dem: 4, ord: -6, ger: 1, oy: { genc: 1.4, esnaf: -.7 } }, yon: [-.6, -.6], sonuc: 'Cezaevi kapılarında bekleyen aileler sizi alkışladı. Kışlada ve muhafazakâr sıralarda yüzler asıldı.' },
    { ad: 'Sonucu kabul et, sözü mahkemeye bırak', etki: { ortak: 5, ord: 2, oy: { genc: -1 } }, sonuc: 'Kavga büyümedi. Gençlik kolları "bizi yarı yolda bıraktınız" dedi.' },
    { ad: 'Dar affı asayiş adına savun', etki: { ord: 4, dem: -3, oy: { esnaf: .9, koylu: .5, genc: -1.3, memur: -.5 } }, yon: [.4, .6], sonuc: 'Kasaba kahvelerinde onay gördü. Üniversitelerde adınız protestoyla anıldı.' }],
  muhalefet: [
    { ad: 'Dar affı yeterli bul', etki: { ord: 3, oy: { koylu: .7, esnaf: .7, genc: -1.1 } }, yon: [.4, .5], sonuc: 'Taşra memnun. Amfiler sizi unutmayacak.' },
    { ad: 'Kalanlar için Anayasa Mahkemesini işaret et', etki: { dem: 3, ord: -3, oy: { genc: 1, memur: .4, esnaf: -.5 } }, yon: [-.4, -.4], sonuc: 'Hukukçular arkanızda. Karar gelene kadar tartışma sürecek.' }] },
{ id: 'hashas', ay: 8, pencere: 1, simge: 'cicek', ust: 'AFYON KÖYLÜSÜ KARAR BEKLİYOR', ad: 'Haşhaş ekimi serbest kalsın mı?',
  metin: '1971\'de Amerika\'nın ısrarıyla konan ekim yasağı Afyon, Uşak ve Isparta köylüsünü perişan etti. Söz verilen tazminat eline geçmedi. Washington ise "yasak kalkarsa yardım kesilir" diyor.',
  iktidar: [
    { ad: 'Yasağı kaldır, ekim serbest', etki: { hashas: 'serbest', abd: -14, oy: { koylu: 2.4, genc: .8 }, huk: .6 }, sonuc: 'Afyon\'da davul zurna çalındı. Amerikan Büyükelçisi istişare için ülkesine çağrıldı.' },
    { ad: 'Çizilmeden toplama şartıyla kaldır', etki: { hashas: 'denetimli', abd: -5, oy: { koylu: 1.1 }, but: -.2, kay: -1 }, sonuc: 'Kapsül usulü ile hem köylü ekti, hem kaçakçının önü kesildi. Washington homurdandı.' },
    { ad: 'Yasağı sürdür', etki: { abd: 7, oy: { koylu: -2.2, genc: -1 } }, yon: [.4, 0], sonuc: 'Washington teşekkür etti. Afyon etmedi.' }],
  gidis: { hashas: 'serbest', abd: -12, huk: .5 },
  muhalefet: [
    { ad: 'Afyon\'a git, köylüyle konuş', etki: { oy: { koylu: 1.4 }, kay: -1 }, sonuc: 'Köy odasında çaylar tazelendi, defterler doldu.' },
    { ad: 'Müttefiklik zarar görmesin de', etki: { abd: 3, oy: { tuccar: 1, koylu: -.5 } }, sonuc: 'Büyükelçilikte memnuniyetle okundu.' }] },
{ id: 'kibris_darbe', ay: 9, pencere: 0, simge: 'ada', ust: 'KIBRIS\'TA DARBE!', ad: 'Enosis tehlikesi kapıda',
  metin: '15 Temmuz sabahı Atina\'daki cuntanın desteklediği Rum Millî Muhafız Ordusu, Makarios\'u devirdi. Başa EOKA\'cı Nikos Sampson geçti. Adadaki Türkler can derdinde. Garanti Antlaşması Türkiye\'ye müdahale hakkı tanıyor. Bütün memleket radyo başında.',
  iktidar: [
    { ad: 'Garantör hakkını kullan: harekât', etki: { kibris: 'harekat1', huk: 4.5, ord: 14, yun: 30, abd: -10, aet: -4, dov: -120, ger: -6 }, sonuc: '20 Temmuz sabahı uçaklar havalandı, birlikler Girne kıyısına çıktı. Üç gün sonra ateşkes sağlandı. Atina\'da cunta, adada Sampson düştü.' },
    { ad: 'Londra\'yı ortak müdahaleye zorla', etki: { kibris: 'diplomasi', kay: -2, ord: -4, abd: 5, aet: 7, yun: 6, huk: -.8 }, sonuc: 'İngiltere önce oyaladı, sonra üslerinden baskı kurdu. Sampson çekildi, eski düzen yarım yamalak geri geldi. Çok kişi "fırsat kaçtı" diyor.' },
    { ad: 'Birleşmiş Milletler\'e başvur, bekle', etki: { kibris: 'statuko', ord: -18, abd: 6, yun: 5, huk: -4, ger: 5 }, sonuc: 'New York\'ta karar metinleri yazıldı. Kışlalarda ve kahvelerde ise öfke büyüyor.' }],
  gidis: { kibris: 'harekat1', huk: 4, ord: 12, yun: 30, abd: -10, aet: -4, dov: -120, ger: -5 },
  muhalefet: [
    { ad: 'Hükûmete açık destek ver', etki: { mer: 3, ord: 4, oy: { memur: 1.2, koylu: .6 }, il: { CHP: 5, AP: 5, MSP: 4, CGP: 4 } }, sonuc: 'Türk birlikleri 20 Temmuz\'da adaya çıktı. Meclis ayakta alkışladı, siz de.' },
    { ad: 'Destekle, ama hazırlıkları sorgula', etki: { oy: { genc: .7, memur: .6 }, ord: -2 }, sonuc: 'Harekât başarıyla sürerken sorularınız biraz soğuk karşılandı.' }] },
{ id: 'kibris_ikinci', ay: 10, pencere: 0, simge: 'ada', kosul: S => S.kibris === 'harekat1', ust: 'CENEVRE\'DE SİNİRLER GERGİN', ad: 'Masa mı, ikinci harekât mı?',
  metin: S => iktidarda(S) ? 'Birlikler adanın yaklaşık yüzde 7\'sinde, dar bir köprü başında sıkışmış durumda. Cenevre\'de masa kuruldu: Ankara ayrı bir Türk bölgesi istiyor, karşı taraf zaman. Komutanlar "beklemek tehlikeli" diyor. Masaya hangi haritayla oturulacağına siz karar vereceksiniz.' : 'Cenevre\'de görüşmeler tıkandı. Ankara iki bölgeli bir düzen istiyor, karşı taraf zaman. Köprü başındaki birlikler dar bir alanda sıkışmış durumda. Komutanlar "beklemek tehlikeli" diyor.',
  iktidar: [
    { ad: 'Cenevre\'ye git, teklifini masaya koy', etki: {}, not: 'Adanın ne kadarını, hangi düzende istediğinizi siz belirlersiniz. Kabul edileceğinin güvencesi yok.', sonuc: '', yap: konferansAc },
    { ad: 'Masayı bekleme, harekâtı sürdür', etki: { ord: 3, aet: -3 }, not: 'Sonraki adımda birliklerin nerede duracağını seçersiniz.', sonuc: 'Dışişleri heyeti Cenevre\'den çağrıldı. Genelkurmay haritaları masaya serdi.', yap: S => { adaKur(S); S.kuyruk.unshift('kibris_harekat'); } },
    { ad: 'Ateşkes hattında kal', etki: { ord: -9, huk: -1, abd: 4, aet: 5, yun: -4 }, sonuc: 'Birlikler köprü başında kaldı. Batı memnun, komutanlar değil.', yap: S => { adaKur(S); } }],
  gidis: { kibris: 'harekat2', huk: 2, ord: 8, abd: -16, aet: -10, yun: 14, dov: -160 },
  muhalefet: [
    { ad: 'Askerin yanındayız', etki: { ord: 3, oy: { koylu: .5 } }, sonuc: 'Harekât iki günde Mağusa-Lefke hattında durdu.' },
    { ad: 'Dünyada yalnız kalmayalım', etki: { aet: 3, abd: 2, oy: { memur: .6, koylu: -.5 } }, sonuc: 'Harekât yapıldı. Uyarınız ileride hatırlanacak.' }] },
// Yalnızca konferans ve harekât adımlarından açılır
{ id: 'kibris_red', simge: 'ada', ust: 'TEKLİF REDDEDİLDİ', ad: 'Masada anlaşma çıkmadı',
  metin: S => `${S.ada?.itiraz || 'Karşı taraf teklifi geri çevirdi.'} ${S.ada?.karsi ? 'Ancak kapı büsbütün kapanmadı, önünüzde bir karşı teklif var.' : 'Karşı teklif de gelmedi.'} ${savasAyi(S) ? 'Telefonun öbür ucunda Ankara bekliyor: devam mı, pazarlık mı, yoksa yeter mi?' : 'Heyetiniz talimat bekliyor: harekât mı, pazarlık mı, yoksa yeter mi?'}`,
  secenek: S => [
    { ad: `Karşı teklifi kabul et: yüzde ${S.ada?.karsi?.oran}, ${DUZENLER[S.ada?.karsi?.duzen]?.ad.toLocaleLowerCase('tr')}`, goster: S => !!S.ada?.karsi, etki: {}, not: 'Kalıcı anlaşma imzalanır, dosya kapanır.', sonuc: '', yap: karsiKabul },
    { ad: 'Harekâta devam et', goster: ilerlenebilir, etki: { ord: 4, aet: -3 }, not: 'Sonraki adımda birliklerin nerede duracağını seçersiniz.', sonuc: 'Şifreli mesaj gece yarısı Ankara\'ya ulaştı. Birliklere hazırlık emri verildi.', yap: S => S.kuyruk.unshift('kibris_harekat') },
    { ad: 'Pazarlığa dön', etki: { kay: -1, ord: -3 }, kosul: S => (S.ada?.tur ?? 0) < TUR_SINIRI, engel: 'Heyetler yoruldu, bu masada yeni teklif verilemez. Öbür yollar açık.', not: S => `Yeni bir teklif hazırlarsınız. Bu masada en çok ${TUR_SINIRI} teklif verilebilir, ${S.ada?.tur ?? 0} teklif verdiniz.`, sonuc: '', yap: konferansAc },
    { ad: 'Yeter, bulunduğumuz hatta kalalım', etki: { ord: -7, huk: -.8, abd: 3, aet: 3 }, sonuc: S => `Anlaşma yok, ilerleme de yok. Ateşkes hattı adanın yaklaşık yüzde ${pay(S)} kadarını içeriyor.` }] },
{ id: 'kibris_harekat', simge: 'ada', ust: S => gecHarekat(S) ? 'BİRLİKLER YENİDEN HAREKETE GEÇİYOR' : 'İKİNCİ HAREKÂT', ad: 'Birlikler nerede dursun?',
  metin: S => `Denetimdeki alan adanın yaklaşık yüzde ${pay(S) ?? 7} kadarı. Genelkurmay yeni hatları çizdi. Daha geniş bir hat masada daha güçlü bir el demek, ama can kaybı, yerinden olanların sayısı ve dışarıdan gelecek tepki de onunla büyür.${gecHarekat(S) ? ' Ateşkesi bozmanın bedeli ilk günlerdekinden ağır, içerideki coşku ise daha az olur.' : ' Karar bu gece verilmeli.'}${kaos(S) ? ' Komutanlar bu kez açık konuşuyor: sokaklar yanıyor, kasa boş, kışla yorgun. Bu hâlde harekât kaybedilebilir.' : ''}`,
  iktidar: S => hatlar(S).map(h => ({ ad: h.ad, etki: h.etki, not: `Denetim adanın yaklaşık yüzde ${h.oran} kadarına çıkar. ${h.not}`, sonuc: h.sonuc, yap: (S, A) => { if (!harekatYap(S, A, h.oran, h.etki)) S.kuyruk.unshift('kibris_ateskes'); } })) },
{ id: 'kibris_ateskes', simge: 'ada', ust: 'DÜNYA ATEŞKES İSTİYOR', ad: 'Silahlar susacak mı?',
  metin: S => `Denetimdeki alan adanın yaklaşık yüzde ${pay(S) ?? 36} kadarı. Birleşmiş Milletler ateşkes çağrısını yineledi, Washington ve Londra telefonda. Sahada kazanılanı korumak, masaya taşımak ya da daha da ilerlemek mümkün.${kaos(S) ? ' Komutanlar bu kez açık konuşuyor: sokaklar yanıyor, kasa boş, kışla yorgun. Bu hâlde harekât kaybedilebilir.' : ''}`,
  iktidar: [
    { ad: 'Yeter, ateşkes ilan et', etki: { abd: 3, yun: -3, ger: -1 }, sonuc: 'Saat 18.00\'de silahlar sustu. Hat, bundan sonra haritalarda ince bir çizgi olarak kalacak.' },
    { ad: 'Ateşkes ilan et, masaya bu güçle dön', etki: { kay: -1, aet: 4, ord: -4 }, kosul: S => (S.ada?.tur ?? 0) < TUR_SINIRI, engel: 'Bu masada verilebilecek teklifler tükendi.', not: 'Yeni bir teklif hazırlarsınız.', sonuc: '', yap: konferansAc },
    { ad: 'İlerlemeyi sürdür', goster: S => !S.ada?.ek && (S.ada?.elde ?? 0) < EN_COK, etki: { ord: 3, abd: -11, aet: -9, yun: 10, dov: -120, ger: 2 }, not: 'Denetim yaklaşık 6 puan artar. Yalnızca bir kez yapılabilir.', sonuc: 'Birlikler birkaç köy ve tepe daha aldı. Her kilometrenin bedeli bir öncekinden ağır oldu.', yap: (S, A) => { adaKur(S); S.ada.ek = true; if (!harekatYap(S, A, S.ada.elde + 6, { ord: 3, abd: -11, aet: -9, yun: 10, dov: -120, ger: 2 })) S.kuyruk.unshift('kibris_ateskes'); } }] },
{ id: 'kibris_esir', ay: 12, pencere: 1, simge: 'ada', kosul: S => S.kibris.startsWith('harekat'), ust: 'LEFKOŞA\'DA OTOBÜSLER BEKLİYOR', ad: 'Esirler değişilecek',
  metin: 'İki tarafta da evine dönmeyi bekleyen esirler var. Denktaş ile Klerides, Birleşmiş Milletler gözetiminde değişim için anlaşmaya yakın. Yaralılar ve yaşlılar listenin başında.',
  iktidar: [
    { ad: 'Herkes aynı anda bırakılsın', etki: { aet: 4, yun: -5, ord: -3, oy: { memur: .6 } }, sonuc: 'Otobüsler iki yönden aynı saatte geçti. Aileler gece yarısına kadar listelerde isim aradı.' },
    { ad: 'Aşama aşama, karşılıklı ilerlensin', etki: { ord: 2, aet: -1, kay: 1 }, sonuc: 'Değişim haftalara yayıldı. Listeler her gece yeniden sayıldı.' },
    { ad: 'Güneyde kalan Türkler için güvence iste', etki: { kay: -1, oy: { koylu: .9, esnaf: .6 }, aet: -2 }, sonuc: 'Güneydeki köyler için gözetim sözü alındı, sözün tutulması izlenecek.' }],
  gidis: { yun: -4, aet: 2 },
  muhalefet: [
    { ad: 'Dönenleri karşılamaya git', etki: { kay: -1, oy: { koylu: 1, esnaf: .6 } }, sonuc: 'Kalabalığın içinde siyaset konuşulmadı.' },
    { ad: 'Kayıpların listesini iste', etki: { dem: 1, oy: { memur: .8 }, ord: -1 }, sonuc: 'Soru önergeniz uzun bir isim listesiyle verildi.' }] },
{ id: 'belediye_hazine', ay: 19, pencere: 2, simge: 'para', kosul: S => sizinki(S).length > 0, ust: 'BELEDİYE KASASINDA FARELER GEZİYOR', ad: 'Başkanlarınız maaş ödeyemiyor',
  metin: S => `${sizinki(S).slice(0, 3).map(c => c.ad).join(', ') || 'Şehir'} belediyesinde işçi aylıkları gecikti. Başkanlar Hazine payının eksik ve geç geldiğini söylüyor. ${iktidarda(S) ? 'Hazine artık sizin elinizde, gözler size çevrildi.' : 'Hükûmet ise "ayağınızı yorganınıza göre uzatın" diyor.'}`,
  iktidar: [
    { ad: 'Bütün belediyelerin payını öde', etki: { but: -.8, dem: 2, oy: { isci: 1, memur: .8 } }, sonuc: 'Parti ayrımı yapılmadı. Rakip belediye başkanları teşekkür telgrafı çekti.' },
    { ad: 'Yalnızca kendi başkanlarını kolla', etki: { but: -.3, dem: -3, mer: 4 }, sonuc: 'Aylıklar ödendi, öteki belediyeler kapınıza dayandı.' },
    { ad: 'Kendi yağlarıyla kavrulsunlar', etki: { but: .2, mer: -5, oy: { isci: -.9 } }, sonuc: 'Çöp kamyonları yakıtsız kaldı.' }],
  muhalefet: [
    { ad: 'Hükûmeti Meclis\'te sıkıştır', etki: { huk: -.6, oy: { isci: .8, memur: .5 } }, sonuc: 'Ödeme tablolarını kürsüden okudunuz. Gecikme hep aynı belediyelerdeydi.' },
    { ad: 'Parti kasasından destek çık', etki: { kay: -2, mer: 4, oy: { isci: 1.3 } }, sonuc: 'Aylıkların yarısı ödendi, öbür yarısı için söz verildi.' },
    { ad: 'Tasarruf iste', etki: { mer: -4, oy: { tuccar: .9, isci: -.6 } }, sonuc: 'Makam arabaları satıldı. Başkanlar memnun değil.' }] },
{ id: 'belediye_grev', ay: 30, pencere: 3, simge: 'yumruk', kosul: S => sizinki(S).length > 0, ust: 'ÇÖPLER SOKAKTA KALDI', ad: 'Temizlik işçileri greve çıktı',
  metin: S => `Partinizin yönettiği ${sizinki(S)[0]?.ad || 'bir şehir'} belediyesinde toplu sözleşme tıkandı. Kaldırımlarda çöp dağları var. İşçi de sizden bekliyor, mahalleli de.`,
  secenek: [
    { ad: 'İşçinin istediğini ver', etki: { kay: -2, oy: { isci: 1.5, esnaf: -.4 }, grup: { disk: 9 } }, yon: [-.6, 0], sonuc: 'Kamyonlar o gece çalıştı, belediye borcu biraz daha uzadı.' },
    { ad: 'Arabulucu ol', etki: { kay: -1, ger: -1, oy: { memur: .7 } }, sonuc: 'Üçüncü gecenin sonunda ortada bir rakam bulundu.' },
    { ad: 'Çöpü mahalleliyle topla', etki: { ger: 2, oy: { esnaf: 1.2, isci: -1.4 }, grup: { disk: -10 } }, yon: [.6, .2], sonuc: 'Esnaf küreğini alıp geldi. İşçi çadırından ıslık sesi yükseldi.' }] },
{ id: 'kibris_viyana', ay: 22, pencere: 1, simge: 'ada', kosul: S => S.kibris === 'harekat2', ust: 'VİYANA\'DA GÖÇ KONUŞULUYOR', ad: 'Güneydeki Türkler kuzeye geçebilecek mi?',
  metin: 'Denktaş ile Klerides üçüncü kez Viyana\'da. Güneyde kalan Türklerin kuzeye geçmesi, kuzeyde kalan Rumların ise kalma hakkı ve okul, doktor gibi ihtiyaçları masada.',
  iktidar: [
    { ad: 'Anlaşmayı destekle, geçişi düzenle', etki: { but: -.3, yun: -5, aet: 3, oy: { koylu: .7 } }, sonuc: 'Kafileler Birleşmiş Milletler gözetiminde kuzeye geçti. Boş evlerin anahtarları yeni sahiplerini bekliyordu.' },
    { ad: 'Gelenler için konut ve tarla programı aç', etki: { but: -.9, oy: { koylu: 1.5, esnaf: .7 } }, yon: [-.3, .3], sonuc: 'Anadolu\'dan malzeme taşındı, köylere yeni okul açıldı.' },
    { ad: 'Toprak konusu çözülmeden söz verme', etki: { yun: 4, ord: 4, aet: -3 }, yon: [0, .4], sonuc: 'Görüşme tutanağı kısa kaldı.' }],
  gidis: { yun: -3, but: -.2 },
  muhalefet: [
    { ad: 'Göçmenler için yardım topla', etki: { kay: -1, oy: { koylu: 1, esnaf: .7 } }, sonuc: 'Battaniye ve tencere dolu kamyonlar Mersin\'e indi.' },
    { ad: 'Kalıcı çözüm planını sor', etki: { oy: { memur: .8, genc: .6 }, huk: -.3 }, sonuc: 'Dışişleri Bakanı cevabı gelecek oturuma bıraktı.' }] },
{ id: 'zafer_secimi', ay: 11, pencere: 1, simge: 'sandik', kosul: S => iktidarda(S) && basbakanMi(S) && S.kibris.startsWith('harekat'), ust: 'RÜZGÂR ARKADAN ESİYOR', ad: 'Zafer sandığa taşınsın mı?',
  metin: 'Başbakanın posterleri kamyon camlarında, adı yeni doğan çocuklarda. Parti kurmayları "tam zamanı" diyor: istifa edip erken seçime gidilirse tek başına iktidar mümkün. Fakat Meclis seçim kararı vermezse ortada ne hükûmet kalır ne seçim.',
  secenek: [
    { ad: 'İstifa et, erken seçimi zorla', not: 'Meclis kabul ederse erken seçime gidilir. Etmezse hükûmetsiz kalırsınız. İhtimal düşük, siyasi güç artırır.', etki: { ortak: -10 }, sonuc: '', yap: (S, A) => {
      if (A.rast(S) < .22 + S.kaynak * .02) { A.haber(S, 'Meclis erken seçim kararı aldı.', 'hukumet'); A.secimYap(S); }
      else { A.hukumetDussun(S); S.ekran = { tur: 'sonuc', baslik: 'Meclis seçime yanaşmadı', metin: 'İstifa ettiniz ama diğer partiler sandıktan kaçtı. Erken seçim önergesi komisyonda uyutuldu. Şimdi hükûmet de yok, seçim de.', etki: { huk: 0 } }; } } },
    { ad: 'Ortaklıkla yola devam', etki: { ortak: 6, kay: 1 }, sonuc: 'Ortaklar rahat bir nefes aldı. Rüzgâr ise yavaş yavaş diniyor.' },
    { ad: 'Kabineyi genişlet, ortakları ödüllendir', etki: { ortak: 13, mer: -5, but: -.3 }, sonuc: 'Yeni devlet bakanlıkları kuruldu, grupta kaşlar çatıldı.' }] },
{ id: 'keban', ay: 11, pencere: 1, simge: 'baraj', ust: 'FIRAT IŞIK VERİYOR', ad: 'Keban Barajı üretime geçti',
  metin: 'Yıllardır beklenen dev baraj elektrik vermeye başladı. Ankara\'dan İstanbul\'a uzanan hat, karartmaları azaltacak. Kurdele kesmek isteyen çok.',
  iktidar: [
    { ad: 'Açılışı bütün partilerle yap', etki: { buy: .2, ger: -3, il: { AP: 6, CHP: 6, DP: 3 } }, sonuc: 'Aynı kurdeleyi beş ayrı makas kesti.' },
    { ad: 'Töreni partinin gövde gösterisine çevir', etki: { buy: .2, oy: { koylu: 1.2, isci: .5 }, il: { AP: -4, CHP: -4 } }, sonuc: 'Elazığ\'da meydan bayraktan görünmüyordu.' }],
  gidis: { buy: .4, huk: .3 },
  muhalefet: [
    { ad: 'Emeği geçen herkesi kutla', etki: { kay: 1, ger: -1 }, sonuc: 'Zarif bulundu.' },
    { ad: 'Sular altında kalan köyleri hatırlat', etki: { oy: { koylu: .9 } }, sonuc: 'Göç eden köylülerin tazminatı gündeme girdi.' }] },
{ id: 'ogrenci', ay: 13, pencere: 1, simge: 'kitap', ust: 'YURTLARDA KAVGA', ad: 'Üniversitede dersler durdu',
  metin: 'Ankara ve İstanbul\'da sağcı ve solcu öğrenciler karşı karşıya geldi. Yurtlar basıldı, yaralılar var. Rektörler polis çağırmakla dersleri tatil etmek arasında sıkıştı.',
  iktidar: [
    { ad: 'Kampüslere polis gönder', etki: { ger: -8, dem: -4, oy: { genc: -1.6, esnaf: .8 } }, yon: [.5, .5], sonuc: 'Kapılarda toplum polisi. Sessizlik var, huzur yok.' },
    { ad: 'İki tarafı aynı masaya çağır', etki: { ger: -4, dem: 3, kay: -1, oy: { genc: .8 } }, yon: [-.3, -.3], sonuc: 'Temsilciler isteksizce el sıkıştı. Bir dönem kazanıldı.' },
    { ad: 'Fakülteleri tatil et', etki: { ger: -5, oy: { genc: -.9, memur: -.6 } }, sonuc: 'Amfiler boşaldı, kavga ders zilini bekliyor.' }],
  gidis: { ger: 4, dem: -1, huk: -.4 },
  muhalefet: [
    { ad: 'Şiddetin her türlüsünü kına', etki: { ger: -3, dem: 1, oy: { memur: .6, genc: -.4 } }, sonuc: 'Açıklamanız iki tarafı da kızdırdı. Belki de doğrusu buydu.' },
    { ad: 'Kendi gençliğini savun', etki: { ger: 5, oy: { genc: 1.8 }, mer: 2 }, sonuc: 'Gençlik kolları sizi omuzlarda taşıdı.' }] },
{ id: 'kurultay74', ay: 14, pencere: 1, simge: 'kursu', ust: 'DELEGELER ANKARA\'DA', ad: 'Büyük kurultay toplandı',
  metin: S => `Spor salonu tıklım tıklım. ${kisa(S.parti)} delegeleri parti yönetimini ve gidişatı tartışıyor. Kanatlar kendi listelerini hazırlamış, kulislerde fısıltı eksik değil.`,
  secenek: S => { const h = oyuncuHizipleri(S); return [
    { ad: 'Tek listeyle git, güç bende kalsın', etki: { kay: 2 }, yap: S => { const h = oyuncuHizipleri(S); h[0].sadakat = Math.min(100, h[0].sadakat + 8); h[1].sadakat -= 9; h[2].sadakat -= 9; }, ek: [[h[0].ad, 8], [h[1].ad, -9], [h[2].ad, -9]], sonuc: 'Liste delinmedi. Salonun iki köşesi ise alkışlamadı.' },
    { ad: `${h[1].ad} ile anlaş`, etki: {}, ek: [[h[1].ad, 16], [h[2].ad, -4]], yap: S => { const h = oyuncuHizipleri(S); h[1].sadakat = Math.min(100, h[1].sadakat + 16); h[2].sadakat -= 4; }, sonuc: 'Yeni yönetim kurulunda dengeler değişti.' },
    { ad: `${h[2].ad} ile anlaş`, etki: {}, ek: [[h[2].ad, 16], [h[1].ad, -4]], yap: S => { const h = oyuncuHizipleri(S); h[2].sadakat = Math.min(100, h[2].sadakat + 16); h[1].sadakat -= 4; }, sonuc: 'Yeni yönetim kurulunda dengeler değişti.' },
    { ad: 'Çarşaf liste, delege seçsin', etki: { mer: 5, kay: -2, dem: 1 }, sonuc: 'Sabaha kadar oy sayıldı. Kaybedenler bile sonucu kabullendi.' }]; } },
/* ---- 1975 ---- */
{ id: 'ambargo', ay: 16, pencere: 0, simge: 'dunya', kosul: S => S.kibris === 'harekat2' || (S.abd < 32 && S.kibris === 'harekat1'), ust: 'MÜTTEFİK SİLAHI KESTİ', ad: 'Amerika\'dan silah ambargosu',
  metin: '5 Şubat\'tan itibaren Türkiye\'ye silah satışı ve askerî yardım durdu. Parası ödenmiş uçaklar bile teslim edilmiyor. Ordu yedek parça sıkıntısında, kamuoyu ayakta.',
  iktidar: [
    { ad: 'Üsleri kapat, tesislere el koy', etki: { ambargo: 1, abd: -12, ord: 4, ssc: 8, huk: 2 }, yon: [-.6, .3], sonuc: 'İncirlik\'in NATO görevi dışında bütün Amerikan tesisleri Türk komutasına geçti.' },
    { ad: 'Kongre\'yi ikna turuna çık', etki: { ambargo: 1, abd: 8, kay: -2, huk: -.3 }, yon: [.4, -.2], sonuc: 'Senatörlerin kapısı tek tek çalındı. Ambargo gevşeyecek gibi.' },
    { ad: 'Yerli harp sanayii kur', etki: { ambargo: 1, but: -.8, ord: 7, huk: .7, buy: .2 }, yon: [-.2, .4], sonuc: '"Kendi uçağını kendin yap" kampanyasına öğrenciler harçlığını yatırdı.' }],
  gidis: { ambargo: 1, abd: -6, ord: -2, huk: .4 },
  muhalefet: [
    { ad: 'Tam bağımsızlık mitingi yap', etki: { abd: -4, ssc: 2, oy: { genc: 1.4, isci: .7 } }, sonuc: 'Kızılay\'dan Tandoğan\'a yürüyüş saatler sürdü.' },
    { ad: 'Müttefikliği korumayı öner', etki: { abd: 4, oy: { tuccar: 1, memur: .4 } }, sonuc: 'Temkinli bir çizgi. Heyecan yaratmadı ama not edildi.' }] },
{ id: 'ktfd', ay: 16, pencere: 1, simge: 'ada', kosul: S => S.kibris === 'harekat2', ust: 'LEFKOŞA\'DA YENİ BAYRAK', ad: 'Kıbrıs Türk Federe Devleti ilan edildi',
  metin: 'Adanın kuzeyinde Rauf Denktaş başkanlığında federe devlet kuruldu. Amaç ileride iki kesimli bir federasyonun kanadı olmak. Batı tepkili, Ankara\'dan net bir söz bekleniyor.',
  iktidar: [
    { ad: 'Tam destek ver', etki: { ord: 3, huk: .8, yun: 5, aet: -4, abd: -3 }, sonuc: 'İlk kutlama telgrafı Ankara\'dan gitti.' },
    { ad: 'Federasyon görüşmesini teşvik et', etki: { yun: -5, aet: 4, abd: 3, ord: -2 }, sonuc: 'Viyana\'da toplumlararası görüşme için gün alındı.' }],
  gidis: { yun: 4, huk: .3 },
  muhalefet: [
    { ad: 'Lefkoşa\'ya heyet gönder', etki: { oy: { koylu: .5, memur: .4 }, kay: -1, ord: 2 }, sonuc: 'Heyetiniz Lefkoşa\'da çiçeklerle karşılandı.' },
    { ad: 'Hükûmetten açıklama iste', etki: { kay: 1 }, sonuc: 'Soru önergeniz gündeme alındı.' }] },
{ id: 'eurovision', ay: 17, pencere: 1, simge: 'plak', ust: 'STOCKHOLM\'DEN SELAM VAR', ad: 'Eurovision\'da ilk şarkımız',
  metin: 'Türkiye Eurovision Şarkı Yarışması\'na ilk defa katıldı. Semiha Yankı "Seninle Bir Dakika" ile sahnedeydi, sonuncu olduk. Siyaset bile bir akşam bunu konuştu.',
  secenek: [
    { ad: 'Sanatçıya telgraf çek', etki: { oy: { genc: .7, memur: .3 }, ger: -1 }, sonuc: 'Telgrafınız magazin ekinde çıktı. İlk defa bir gazete sizi övdü.' },
    { ad: 'TRT\'nin masrafını sor', etki: { oy: { koylu: .4, genc: -.5 }, kay: 1 }, sonuc: 'Kürsüde şarkı mırıldanan vekil oldu, tutanaklara geçti.' }] },
{ id: 'mc_guvenoyu', ay: 18, pencere: 3, simge: 'kabine', kosul: S => hukumetVar(S) && S.hukumet.basbakan === 'AP' && ['MSP', 'MHP', 'DP', 'YUP'].some(p => S.hukumet.uyeler.includes(p)), ust: 'CEPHE Mİ KURULDU?', ad: 'Milliyetçi Cephe güvenoyunda',
  metin: 'AP\'nin sağdaki ortaklarıyla kurduğu hükûmete artık herkes "Milliyetçi Cephe" diyor. Güvenoyu tartışmaları dinmedi: muhalefet bunu bir cepheleşme sayıyor, hükûmet ise "milletin çoğunluğu" diyor. Sokaktaki gerginlik Meclise de yansıdı.',
  iktidar: [
    { ad: 'Ortaklara yeni koltuk ver', etki: { ortak: 10, mer: -5, but: -.5 }, sonuc: 'Ortaklar memnun. Grubunuzdaki bekleyenler ise kapıda kaldı.' },
    { ad: 'Cepheyi komünizme karşı savun', etki: { ger: 5, oy: { koylu: .8, esnaf: 1, memur: -.8, genc: -1 } }, yon: [0, .8], sonuc: 'Meydanda coşku büyük, kampüste öfke de.' },
    { ad: '"Herkesin hükûmetiyiz" de', etki: { ger: -3, ortak: -6, oy: { memur: .7 } }, sonuc: 'Yumuşak dil not edildi. Ortaklar "bizden utanıyor musunuz" diye sordu.' }],
  muhalefet: [
    { ad: '"Cephe"ye karşı meydana çık', etki: { ger: 4, il: { AP: -6 }, oy: { memur: 1, genc: 1, esnaf: -.5 } }, yon: [-.3, -.5], sonuc: 'Meydan doldu. Meclisteki selamlaşmalar kısaldı.' },
    { ad: 'Erken seçim iste', etki: { kay: -1, oy: { isci: .8, koylu: .5 }, il: { AP: -3 } }, sonuc: 'Hükûmet duymazdan geldi, sözünüz kayda geçti.' },
    { ad: 'Diyalog kapısını açık tut', etki: { ger: -2, mer: -4, il: { AP: 6 } }, sonuc: 'Ankara\'da bir çay içildi. Kendi tabanınız bunu yumuşaklık saydı.' }] },
{ id: 'demirel_yumruk', ay: 19, pencere: 1, simge: 'yumruk', kosul: S => hukumetVar(S) && S.hukumet.basbakan === 'AP', ust: 'BAŞBAKANLIKTA SALDIRI', ad: S => S.parti === 'AP' ? 'Size yumrukla saldırdılar' : 'Demirel\'e yumruklu saldırı',
  metin: S => `13 Mayıs günü Başbakanlık'ta bir saldırgan ${S.parti === 'AP' ? 'size yumruk attı ve burnunuz kırıldı' : 'Başbakan Demirel\'e yumruk attı, Demirel\'in burnu kırıldı'}. Saldırgan yakalandı. Siyasetin dili yeniden tartışılıyor.`,
  iktidar: S => S.parti === 'AP' ? [
    { ad: 'Sargılı burunla sükûnet iste', etki: { ger: -4, mer: -3, oy: { memur: .6, koylu: .8 } }, sonuc: 'Fotoğraf bütün gazetelerde. Partinin sertleşelim diyenleri sustu ama unutmadı.' },
    { ad: 'Koruma ve polis yetkisini artır', etki: { ord: 2, dem: -4, ger: -2, oy: { genc: -.8 } }, yon: [.2, .4], sonuc: 'Ankara\'da her köşeye polis dikildi.' },
    { ad: 'Muhalefetin dilini suçla', etki: { mer: 5, ger: 5, il: { CHP: -7 }, oy: { esnaf: .6 } }, sonuc: 'Grup ayakta alkışladı. Meclisteki köprüler bir bir yıkılıyor.' }] : [
    { ad: 'Başbakanın yanında dur', etki: { ortak: 7, mer: -2 }, sonuc: 'Geçmiş olsun ziyaretiniz ortaklığa iyi geldi. Grubunuzda "bu kadar da sahiplenmeyin" diyenler var.' },
    { ad: 'Koruma açığının hesabını sor', etki: { ortak: -7, oy: { memur: .8 } }, sonuc: 'Soru yerindeydi, zamanı tartışıldı. Başbakanlık kırgın.' }],
  muhalefet: [
    { ad: 'Koşulsuz kına', etki: { ger: -3, mer: -3, il: { AP: 6 } }, sonuc: 'Geçmiş olsun telgrafınız radyoda okundu.' },
    { ad: 'Gerginlikten hükûmeti sorumlu tut', etki: { ger: 4, mer: 3, il: { AP: -7 }, oy: { genc: .7, memur: -.4 } }, sonuc: 'Taban coştu. "Zamanı mıydı" diyen de çok oldu.' }] },
{ id: 'dcm', ay: 19, pencere: 2, simge: 'para', ust: 'DÖVİZ GELSİN DE NASIL GELİRSE GELSİN', ad: 'Dövize çevrilebilir mevduat',
  metin: 'Bankalar yurt dışından borç para getirmeye hazır. Tek şartları var: kur riskini Hazine üstlensin. Kasa hızla dolar. Ama vadesi gelince ödenecek.',
  iktidar: [
    { ad: 'Kapıyı ardına kadar aç', etki: { dov: 900, dovA: -28, buy: .8, oy: { tuccar: 1.4 } }, yon: [.8, 0], sonuc: 'Dolarlar yağdı. Merkez Bankası\'ndaki bir uzman istifa mektubunu "vade" diye bitirdi.' },
    { ad: 'Sınırlı izin ver', etki: { dov: 280, dovA: -9, buy: .3 }, yon: [.3, 0], sonuc: 'Kasa biraz soluklandı.' },
    { ad: 'Reddet, tasarrufa git', etki: { buy: -.6, but: .5, dovA: 5, huk: -.4 }, sonuc: 'Sıkı günler başladı. Uzun vadede dua edecek çok olur.' }],
  gidis: { dov: 700, dovA: -22, buy: .5 },
  muhalefet: [
    { ad: 'Borç tuzağına karşı uyar', etki: { oy: { memur: .9 }, il: { CGP: 2 } }, sonuc: 'İktisat hocaları konuşmanızı derste okuttu.' },
    { ad: 'Ses çıkarma', etki: { kay: 1 }, sonuc: 'Bazen susmak da siyasettir.' }] },
{ id: 'trt', ay: 20, pencere: 2, simge: 'televizyon', kosul: S => !S.yasalar.trt, ust: 'EKRANIN BAŞINDA KİM OTURACAK?', ad: 'TRT Genel Müdürlüğü krizi',
  metin: 'Tek kanallı televizyonun başına kimin geçeceği devletin baş meselesi oldu. Danıştay kararları, vekâletler, gece yarısı atamaları… Akşam haberlerini bütün memleket izliyor.',
  iktidar: [
    { ad: 'Kendi adayını ata', etki: { dem: -5, huk: 1, kay: 1, oy: { memur: -1 } }, sonuc: 'Akşam haberleri bu akşam kırk dakika sürdü, otuz beşi sizin hakkınızdaydı.' },
    { ad: 'Danıştay kararına uy', etki: { dem: 5, oy: { memur: 1.2 }, ortak: -3 }, sonuc: 'Hukukçular memnun, ortaklar değil.' }],
  gidis: { dem: -4, huk: .4 },
  muhalefet: [
    { ad: 'Kararı Anayasa Mahkemesine taşı', etki: { dem: 3, kay: -1, oy: { memur: 1 } }, sonuc: 'Dilekçe kırk sayfa tuttu.' },
    { ad: 'Partilere ekranda eşit süre iste', etki: { oy: { genc: .4, koylu: .4 } }, sonuc: 'Haftada on dakika verdiler. Hiç yoktan iyidir.' }] },
{ id: 'helsinki', ay: 22, pencere: 1, simge: 'dunya', ust: 'AVRUPA AYNI SOFRADA', ad: 'Helsinki Nihai Senedi',
  metin: 'Doğu ile Batı, Helsinki\'de sınırların değişmezliği ve insan haklarına saygı metninde buluşuyor. Koridorlarda Atina heyetiyle göz göze gelmek de var.',
  iktidar: [
    { ad: 'İmzala, Yunan başbakanıyla da görüş', etki: { yun: -9, aet: 6, dem: 2, abd: 3 }, yon: [0, -.5], sonuc: 'Kısa bir görüşme, uzun bir fotoğraf. Ege\'de bir ay kimse kimseyi kovalamadı.' },
    { ad: 'İmzala, fazla ses etme', etki: { aet: 3, ssc: 3 }, sonuc: 'Metin çevrildi, arşive kondu.' }],
  gidis: { aet: 3, yun: -3 },
  muhalefet: [
    { ad: 'İnsan hakları taahhüdünü içeride hatırlat', etki: { dem: 3, oy: { memur: .7, genc: .5 } }, sonuc: 'Aynı maddeleri kürsüden tek tek okudunuz.' },
    { ad: 'İmzayı tebrik et', etki: { kay: 1 }, sonuc: 'Kibar bir gün.' }] },
{ id: 'lice', ay: 23, pencere: 0, simge: 'kurdele', ust: 'LİCE YERLE BİR', ad: 'Diyarbakır\'da deprem felaketi',
  metin: '6 Eylül öğle vakti Lice sarsıldı. İki binden fazla ölü var. İlçenin neredeyse tamamı yıkıldı, çadır ve battaniye yetişmiyor.',
  iktidar: [
    { ad: 'Bütün imkânları Lice\'ye yolla', etki: { but: -.9, dov: -40, huk: 1.2, oy: { koylu: .8 }, ger: -2 }, sonuc: 'Askerî uçaklar gece boyu indi kalktı. Çadır kent üç günde kuruldu.' },
    { ad: 'Dış yardımı kabul et, hızla konut yap', etki: { but: -.4, abd: 4, aet: 4, huk: .6 }, sonuc: 'Yabancı ekipler geldi. Prefabrik evler kış gelmeden bitmeli.' },
    { ad: 'Yardımı valiliğe bırak', etki: { huk: -2, oy: { koylu: -1.2 }, ger: 3 }, sonuc: 'Battaniyeler depoda kaldı. Fotoğraflar unutulmayacak.' }],
  gidis: { but: -.3, huk: -.3 },
  muhalefet: [
    { ad: 'Parti örgütüyle yardım topla', etki: { kay: -1, oy: { koylu: 1.2, isci: .5 }, ger: -1 }, sonuc: 'Kamyonların üstünde parti bayrağı yoktu. Halk yine de kimin gönderdiğini bildi.' },
    { ad: 'Geciken yardımın hesabını sor', etki: { oy: { koylu: .7 }, il: { AP: -3, CHP: -3 } }, sonuc: 'Meclis araştırması istediniz.' }] },
{ id: 'ara_secim', ay: 24, pencere: 0, simge: 'sandik', ust: 'SANDIKTAN İLK İŞARET', ad: 'Senato yenileme ve ara seçim',
  metin: '12 Ekim\'de Senato\'nun üçte biri ve boşalan vekillikler için sandık kuruluyor. Kazanan "millet bizimle" diyecek. Herkes 1977\'nin provasını izliyor.',
  secenek: [
    { ad: 'Bütün gücünle meydanlara çık', etki: { kay: -2, oy: { koylu: 1.6, isci: 1.4, esnaf: 1.2, genc: .8 } }, sonuc: 'On dört ilde yirmi iki miting. Sesiniz kısıldı, oylarınız kısılmadı.' },
    { ad: 'Adayları özenle seç', etki: { mer: 5, oy: { memur: .8 } }, sonuc: 'Yerel örgütler ilk defa kendilerine soruldu diye sevindi.' },
    { ad: 'Üzerinde durma', etki: { kay: 1, mer: -3, oy: { koylu: -.6 } }, sonuc: 'Sonuçlar gece yarısı geldi. Kimse sizi aramadı.' }] },
{ id: 'ambargo_gevsedi', ay: 24, pencere: 2, simge: 'dunya', kosul: S => S.ambargo > 0, ust: 'WASHINGTON\'DAN YARIM ADIM', ad: 'Ambargo kısmen gevşedi',
  metin: 'ABD Kongresi ambargoyu kısmen kaldıran yasayı kabul etti, Başkan Ford ekim başında imzaladı. Daha önce anlaşması yapılmış silahlar gelebilecek, silah satışı yeniden açılabilecek. Hibe yardımı yasağı ise sürüyor.',
  gelis: { abd: 4, ord: 3 }, gidis: { abd: 4, ord: 3 },
  iktidar: [
    { ad: '"Yetmez" de, taviz verme', etki: { abd: -6, ssc: 3, huk: .7, ord: -3 }, yon: [-.4, .3], sonuc: 'Meydanlarda beğenildi. Karargâh yedek parça listesini yeniden açtı.' },
    { ad: 'Adımı olumlu karşıla, masaya otur', etki: { abd: 7, ord: 4, kay: -1, oy: { genc: -1 } }, yon: [.4, 0], sonuc: 'Heyetler yeni bir anlaşma için hazırlığa başladı.' },
    { ad: 'Yerli silah sanayiine hız ver', etki: { but: -.6, ord: 2, buy: .2, abd: -2 }, yon: [-.2, .3], sonuc: 'Vakıf bağışları arttı. Hazine faturayı hesaplıyor.' }],
  muhalefet: [
    { ad: 'Tam kalkana kadar taviz yok de', etki: { abd: -3, oy: { genc: 1, isci: .6, tuccar: -.6 } }, yon: [-.4, .2], sonuc: 'Kürsüde sert bir konuşma. İş çevreleri huzursuz.' },
    { ad: 'Müttefiklik onarılsın de', etki: { abd: 3, ord: 2, oy: { tuccar: .8, genc: -.8 } }, yon: [.3, 0], sonuc: 'Ölçülü bulundu, gençlik kollarından ses yükseldi.' }] },
{ id: 'diplomatlar', ay: 24, pencere: 1, simge: 'kurdele', ust: 'BÜYÜKELÇİLERİMİZE HAİN KURŞUN', ad: 'Viyana ve Paris\'te suikast',
  metin: 'İki gün arayla Viyana Büyükelçisi Daniş Tunalıgil ve Paris Büyükelçisi İsmail Erez silahlı saldırıda hayatını kaybetti. Erez\'in şoförü Talip Yener de öldürüldü. Dışişleri yasta.',
  iktidar: [
    { ad: 'Ev sahibi ülkelerden güvence iste', etki: { aet: -3, ord: 2, huk: .4 }, sonuc: 'Paris ve Viyana\'ya sert birer nota verildi.' },
    { ad: 'Dış temsilciliklere koruma ekibi gönder', etki: { but: -.2, ord: 5, huk: .5 }, sonuc: 'Özel yetiştirilmiş ekipler yola çıktı.' }],
  gidis: { ord: -1 },
  muhalefet: [
    { ad: 'Acıyı paylaş, hükûmete destek ol', etki: { ger: -2, ord: 2 }, sonuc: 'Cenazede bütün liderler yan yanaydı.' },
    { ad: 'Koruma eksikliğini sorgula', etki: { oy: { memur: .6 } }, sonuc: 'Dışişleri Komisyonu olağanüstü toplandı.' }] },
{ id: 'hayali_ihracat', ay: 25, pencere: 2, simge: 'fabrika', ust: 'SANDIKLARDAN SUNTA ÇIKTI', ad: 'Hayalî ihracat iddiası',
  metin: 'Vergi iadesi almak için yurt dışına değersiz mal gönderildiği iddiası gazeteleri sardı. İktidara yakın iş adamlarının adı geçiyor. Müfettişler gümrükte sandık açıyor.',
  iktidar: [
    { ad: 'Meclis araştırmasını kabul et', etki: { dem: 4, huk: -.4, oy: { memur: 1.2 }, mer: -4 }, sonuc: 'Komisyon kuruldu. Bazı arkadaşlarınız artık selam vermiyor.' },
    { ad: 'İddiaları reddet', etki: { huk: -1.3, mer: 3, dem: -3 }, sonuc: 'Dosya kapanmadı, yalnızca çekmeceye kondu.' }],
  gidis: { huk: -1, dem: -2 },
  muhalefet: [
    { ad: 'Dosyayı kürsüden oku', etki: { oy: { memur: 1.2, isci: .8 }, huk: -.5, il: { AP: -5 } }, sonuc: 'Salonda sıra kapakları vuruldu. Ertesi gün gazete bayilerde kalmadı.' },
    { ad: 'Sessiz kal, karşılığını iste', etki: { kay: 3, dem: -2 }, sonuc: 'Kuliste bir borç defteri açıldı.' }] },
{ id: 'kosigin', ay: 26, pencere: 1, simge: 'dunya', ust: 'KUZEYDEN MİSAFİR VAR', ad: 'Sovyet Başbakanı Ankara\'da',
  metin: 'Kosigin, İskenderun Demir-Çelik\'in açılışı için geldi. Çantasında yeni kredi teklifleri var. Washington, ziyareti dürbünle izliyor.',
  iktidar: [
    { ad: 'Kredileri al, fabrikaları kur', etki: { ssc: 14, abd: -6, dov: 200, buy: .6, but: -.3 }, yon: [-.6, -.1], sonuc: 'Alüminyumdan rafineriye uzun bir liste imzalandı.' },
    { ad: 'Nazik ol, mesafeyi koru', etki: { ssc: 3, abd: 4 }, yon: [.4, .1], sonuc: 'Havyar ikram edildi, imza ertelendi.' }],
  gidis: { ssc: 9, abd: -3, dov: 100, buy: .2 },
  muhalefet: [
    { ad: 'Çok yönlü dış siyaseti savun', etki: { ssc: 3, oy: { genc: .6, memur: .4 } }, sonuc: 'Dış politika yazarları başlık attı.' },
    { ad: 'Komünizm tehlikesini hatırlat', etki: { ger: 2, abd: 3, oy: { koylu: .6, esnaf: .6 } }, yon: [.4, .5], sonuc: 'Kasaba kahvelerinde etkili oldu.' }] },
/* ---- 1976 ---- */
{ id: 'lockheed', ay: 28, pencere: 1, simge: 'ucak', ust: 'UÇAK ALIMINDA RÜŞVET Mİ VAR?', ad: 'Lockheed fırtınası Ankara\'da',
  metin: 'Amerikan Senatosu\'ndaki itiraflar dünyayı salladı: şirket birçok ülkede uçak satmak için komisyon dağıtmış. Listede Türkiye\'nin adı da geçiyor.',
  iktidar: [
    { ad: 'Soruşturma aç, belgeleri iste', etki: { dem: 4, ord: -6, abd: -3, oy: { memur: 1.2, genc: .6 } }, sonuc: 'Belgeler Washington\'dan geldi, isimler karartılmıştı.' },
    { ad: 'Konuyu orduyu yıpratmadan kapat', etki: { ord: 5, dem: -4, oy: { genc: -.8 } }, sonuc: 'Dosya "devlet sırrı" damgasıyla rafa kalktı.' }],
  gidis: { dem: -2, huk: -.5 },
  muhalefet: [
    { ad: 'Sonuna kadar git', etki: { dem: 3, ord: -4, oy: { genc: 1, memur: .8 } }, sonuc: 'Her hafta yeni bir soru önergesi verdiniz.' },
    { ad: 'Kurumlar yıpranmasın de', etki: { ord: 4, kay: 1 }, sonuc: 'Karargâhta takdirle karşılandı.' }] },
{ id: 'bir_mayis_76', ay: 31, pencere: 0, simge: 'yumruk', ust: 'YÜZ BİNLER TAKSİM\'DE', ad: '1 Mayıs yarım asır sonra meydanda',
  metin: 'DİSK\'in çağrısıyla işçiler Taksim Meydanı\'nı doldurdu. On yıllardır ilk defa bu ölçüde bir 1 Mayıs kutlanıyor. Davul, türkü ve pankart; olay yok.',
  iktidar: [
    { ad: 'İşçinin bayramını kutla', etki: { oy: { isci: 1.6, tuccar: -1 }, dem: 4 }, yon: [-1, -.4], sonuc: 'Mesajınız meydanda okundu.' },
    { ad: 'İzle, karışma', etki: { dem: 2, ger: -1 }, sonuc: 'Akşam meydanı işçiler kendileri süpürdü.' },
    { ad: 'Meydanı bir daha açma', etki: { dem: -5, ger: 4, oy: { isci: -2, esnaf: .8 } }, yon: [.8, .5], sonuc: 'Yasak kararı sendikaları kenetledi.' }],
  gidis: { dem: 1 },
  muhalefet: [
    { ad: 'İşçilerle birlikte yürü', etki: { oy: { isci: 1.8, genc: 1, esnaf: -.6 } }, yon: [-1, -.4], sonuc: 'Kol kola fotoğrafınız sendika gazetesinin kapağında.' },
    { ad: 'Gövde gösterisinden kaygı duy', etki: { oy: { esnaf: 1, tuccar: 1, isci: -1 } }, yon: [.6, .4], sonuc: 'Esnaf derneklerinden teşekkür geldi.' }] },
{ id: 'trabzonspor', ay: 31, pencere: 3, simge: 'top', ust: 'KUPA İSTANBUL\'DAN ÇIKTI', ad: 'Trabzonspor şampiyon',
  metin: 'Trabzonspor 1. Lig\'i kazanan ilk Anadolu kulübü oldu. Fenerbahçe, Galatasaray ve Beşiktaş\'ın saltanatı kırıldı. Karadeniz\'de bayram var, Anadolu "sıra bizde" diyor.',
  iktidar: [
    { ad: 'Trabzon\'a kutlama heyeti gönder', etki: { kay: -1, oy: { koylu: .8, esnaf: .9 } }, sonuc: 'Heyet meydanda horona durdu.' },
    { ad: 'Anadolu\'ya stat programı açıkla', etki: { but: -.7, oy: { genc: 1.2, koylu: .6 } }, sonuc: 'Her ilden stat talebi geldi. Maliye telefonları açmıyor.' }],
  muhalefet: [
    { ad: 'Trabzon\'da kutlamaya katıl', etki: { kay: -1, oy: { esnaf: 1, koylu: .8 } }, sonuc: 'Boynunuza bordo mavi atkı doladılar.' },
    { ad: 'Spor yatırımındaki eşitsizliği eleştir', etki: { oy: { genc: .8, tuccar: -.5 } }, sonuc: 'Anadolu kulüpleri dosya gönderdi. Bayram günü siyaset yapıyorsunuz diyen de oldu.' }] },
{ id: 'hora', ay: 34, pencere: 0, simge: 'gemi', ust: 'HORA DENİZDE, ATİNA AYAKTA', ad: 'Ege\'de savaşın eşiği',
  metin: 'Araştırma gemisi Sismik-1, halkın bildiği adıyla Hora, tartışmalı sularda sismik ölçüm yapıyor. Yunan muhalefeti "batırın" diye bağırıyor. İki donanma birbirini dürbünle izliyor.',
  iktidar: [
    { ad: 'Hora yoluna devam etsin', etki: { yun: 14, ord: 7, huk: 1.6, aet: -4 }, sonuc: 'Kasetçilerde Hora türküsü satılıyor. Atina, Güvenlik Konseyi\'ne koştu.' },
    { ad: 'Bern\'de anlaşma ara', etki: { yun: -12, aet: 6, abd: 4, ord: -3, huk: -.3 }, sonuc: 'Taraflar görüşme bitene kadar Ege\'de arama yapmama sözü verdi.' }],
  gidis: { yun: 9, ord: 3, huk: .8 },
  muhalefet: [
    { ad: 'Barış için Atina\'daki muhalefetle konuş', etki: { yun: -5, dem: 1, oy: { memur: .7, koylu: -.4 } }, sonuc: 'Cesur bulundu, tehlikeli diyen de oldu.' },
    { ad: 'Daha kararlı olun de', etki: { yun: 4, oy: { koylu: .8, genc: .5 } }, sonuc: 'Meydan coştu.' }] },
{ id: 'dgm', ay: 35, pencere: 1, simge: 'terazi', kosul: S => hukumetVar(S), ust: 'FABRİKALAR SUSTU', ad: 'DGM\'ye karşı genel yas',
  metin: 'Anayasa Mahkemesinin iptal ettiği Devlet Güvenlik Mahkemeleri yasası yeniden gündemde. DİSK üyesi işçiler iş bıraktı. Patronlar "bu siyasi grevdir" diyor.',
  iktidar: [
    { ad: 'Tasarıyı geri çek', etki: { dem: 5, ord: -5, ger: -4, oy: { isci: 1.4, genc: 1 } }, yon: [-.8, -.8], sonuc: 'Tezgâhlar yeniden döndü.' },
    { ad: 'Tasarının arkasında dur', etki: { dem: -5, ord: 6, ger: 7, buy: -.3, oy: { isci: -1.6, esnaf: 1 } }, yon: [.8, .8], sonuc: 'Binlerce işçi işten çıkarıldı. Karar Meclisin.' }],
  gidis: { ger: 5, dem: -1, buy: -.2 },
  muhalefet: [
    { ad: 'Direnişe destek ver', etki: { oy: { isci: 1.7, genc: 1.1, esnaf: -.7 }, ger: 2 }, yon: [-.8, -.7], sonuc: 'Fabrika kapısında alkışlandınız.' },
    { ad: 'Mahkemeleri savun', etki: { ord: 3, oy: { esnaf: 1.1, koylu: .5, isci: -1 } }, yon: [.7, .7], sonuc: 'Asayiş isteyenlerin sesi oldunuz.' }] },
{ id: 'caldiran', ay: 37, pencere: 0, simge: 'kurdele', ust: 'VAN KAR ALTINDA AĞLIYOR', ad: 'Çaldıran ve Muradiye\'de deprem',
  metin: '24 Kasım\'da Van\'ın Muradiye ve Çaldıran ilçeleri yıkıldı. Yaklaşık dört bin ölü var. Isı sıfırın altında yirmi derece, yollar kardan kapalı.',
  iktidar: [
    { ad: 'Orduyu ve bütün kamyonları seferber et', etki: { but: -.9, dov: -50, huk: 1, ord: 2, oy: { koylu: .7 } }, sonuc: 'Kar küreme araçlarının arkasından konvoylar geçti.' },
    { ad: 'Halkı Batı illerine taşı', etki: { but: -.5, huk: .3, ger: 1 }, sonuc: 'Trenler dolusu insan bilmediği şehirlere gitti.' },
    { ad: 'Bahara kadar çadır gönder', etki: { huk: -2, oy: { koylu: -1.4 } }, sonuc: 'Çadırlar kara dayanmadı.' }],
  gidis: { but: -.3, huk: -.4 },
  muhalefet: [
    { ad: 'Yardım kampanyası başlat', etki: { kay: -1, oy: { koylu: 1.1, genc: .5 } }, sonuc: 'İki günde altmış kamyon doldu.' },
    { ad: 'İmar affını ve ihmali sorgula', etki: { oy: { memur: .8 }, dem: 1 }, sonuc: 'Kerpiç evler yine yıkıldı, soru yine aynı.' }] },
{ id: 'kurultay76', ay: 38, pencere: 0, simge: 'kursu', ust: 'SEÇİMDEN ÖNCE SON HESAP', ad: 'Kurultayda aday kavgası',
  metin: 'Seçime aylar kaldı ve herkes listede iyi bir sıra istiyor. Kanatlar kontenjan pazarlığında. Küstürülen, seçim günü evde oturur.',
  secenek: [
    { ad: 'Ön seçim yap', etki: { mer: 7, dem: 2, kay: -1 }, sonuc: 'Delegeler bayram etti. Birkaç eski bakan listeye giremedi.' },
    { ad: 'Listeyi genel merkez yapsın', etki: { mer: -7, kay: 3 }, sonuc: 'Liste tek kalemden çıktı. Kapıda bekleyenler çoktu.' },
    { ad: 'Tanınmış isimleri partiye çağır', etki: { mer: -3, oy: { memur: 1.2, tuccar: .8, genc: .6 }, kay: -1 }, sonuc: 'Bir profesör, bir futbolcu ve emekli bir vali rozet taktı.' }] },
/* ---- 1977 ---- */
{ id: 'odtu_rektor', ay: 40, pencere: 1, simge: 'kitap', ust: 'ODTÜ\'DE BOYKOT', ad: 'Rektör Hasan Tan krizi',
  metin: '14 Şubat\'ta ODTÜ rektörlüğüne Prof. Dr. Hasan Tan atandı. Öğrenciler ve pek çok öğretim elemanı atamaya karşı çıkıyor, dersler boykotta. Kampüste gerilim yükseliyor.',
  gidis: { ger: 2 },
  iktidar: [
    { ad: 'Rektörün arkasında dur', etki: { ger: 5, dem: -3, oy: { genc: -1.5, esnaf: .9 } }, yon: [.3, .6], sonuc: 'Atama geri alınmadı. Boykotun sonu görünmüyor.' },
    { ad: 'Arabulucu heyet gönder', etki: { kay: -2, ger: -3, ortak: -3 }, sonuc: 'Heyet iki tarafı da dinledi. Kesin bir çözüm çıkmadı ama sinirler biraz yatıştı.' },
    { ad: 'Rektörü geri çek', etki: { dem: 4, ortak: -10, oy: { genc: 1.4, memur: .6, esnaf: -.8 } }, yon: [-.5, -.6], sonuc: 'Kampüste bayram. Ortaklar "geri adım" diye köpürdü.' }],
  muhalefet: [
    { ad: 'Boykota ve özerkliğe destek ver', etki: { ger: 2, oy: { genc: 1.5, memur: .6, esnaf: -.8 } }, yon: [-.5, -.5], sonuc: 'Kampüste adınız alkışlandı.' },
    { ad: 'Öğrenim hakkı ve can güvenliği de', etki: { ger: -2, oy: { koylu: .6, memur: .4, genc: -.7 } }, sonuc: 'Aileler rahatladı, boykotçular sizi taraf tutmamakla suçladı.' }] },
{ id: 'kibris_zirve', ay: 40, pencere: 1, simge: 'ada', kosul: S => S.kibris !== 'statuko', ust: 'LEFKOŞA\'DA TARİHÎ EL SIKIŞMA', ad: 'Denktaş ile Makarios masada',
  metin: 'İki lider yıllar sonra yüz yüze geldi. Bağımsız, bağlantısız, iki toplumlu bir federasyon için dört ilkede anlaşma ihtimali var. Ankara\'nın tavrı belirleyici.',
  iktidar: [
    { ad: 'Anlaşmayı destekle', etki: { yun: -10, aet: 6, abd: 6, huk: .3 }, yon: [0, -.4], sonuc: 'Dört ilke kâğıda geçti. Washington\'da ambargo yeniden tartışılıyor.' },
    { ad: 'Toprak konusunda geri adım yok', etki: { yun: 3, ord: 4, oy: { koylu: .7 } }, yon: [0, .4], sonuc: 'Harita çantadan çıkmadı.' }],
  gidis: { yun: -4 },
  muhalefet: [
    { ad: 'Çözümü destekle', etki: { yun: -2, aet: 2, oy: { memur: .5 } }, sonuc: 'Sorumlu muhalefet övgüsü aldınız.' },
    { ad: 'Taviz verilmesin de', etki: { oy: { koylu: .7 }, ord: 2 }, sonuc: 'Kıbrıs gazileri derneği sizi üye yaptı.' }] },
{ id: 'yetmis_cent', ay: 41, pencere: 1, simge: 'para', kosul: S => S.dov < 700, ust: 'KASADA PARA KALMADI', ad: 'Döviz bitti, transferler durdu',
  metin: 'Merkez Bankası dış ödemeleri yapamıyor. Akaryakıt tankeri limanda para bekliyor. Bakanlıklarda "yetmiş sente muhtacız" sözü fısıldanıyor.',
  iktidar: [
    { ad: 'Devalüasyon yap', etki: { dov: 280, dovA: 11, enf: 4, huk: -2 }, yon: [.8, 0], sonuc: 'Lira bir gecede değer kaybetti. İhracatçı memnun, mutfak değil.' },
    { ad: 'Kısa vadeli borç bul', etki: { dov: 450, dovA: -25, kay: -1 }, sonuc: 'Zürih\'ten para geldi. Faizi de peşinden.' },
    { ad: 'İthalatı kıs, karneye geç', etki: { dovA: 30, buy: -1.2, huk: -.9, ger: 4 }, yon: [-.7, 0], sonuc: 'Margarin ve ampul tezgâh altına indi.' }],
  gidis: { dov: 300, enf: 2, huk: -1.6 },
  muhalefet: [
    { ad: 'Kuyruktaki vatandaşla konuş', etki: { oy: { isci: 1.3, memur: 1, esnaf: 1 } }, sonuc: 'Üç saat kuyrukta beklediniz. Kimse protokol yapmadı.' },
    { ad: 'Kurtuluş programını açıkla', etki: { kay: -1, oy: { memur: 1.4, tuccar: 1.4 } }, sonuc: 'Kırk sayfalık program iki günde tükendi.' }] },
{ id: 'secim_karari', ay: 42, pencere: 0, simge: 'sandik', ust: 'SANDIK ÖNE ALINDI', ad: 'Seçim 5 Haziran\'da',
  metin: 'Meclis seçimlerin 5 Haziran\'da yapılmasını kararlaştırdı. Meydanlar kuruluyor, minibüslere hoparlör takılıyor. Seçim bildirgesinin kapağında ne yazacak?',
  secenek: [
    { ad: 'Düzen değişecek', etki: { oy: { isci: 2.2, genc: 1.6, koylu: .8, tuccar: -2 }, ger: 2 }, yon: [-1.2, -.3], sonuc: 'Afişler bir gecede bütün gecekonduları sardı.' },
    { ad: 'Huzur ve istikrar', etki: { oy: { esnaf: 2, memur: 1, koylu: 1.2, genc: -.8 }, ger: -2 }, yon: [.8, .3], sonuc: 'Kasaba meydanları sakin ama kalabalıktı.' },
    { ad: 'Önce ahlak ve maneviyat', etki: { oy: { koylu: 1.9, esnaf: 1.1, memur: -1.2, genc: -1.2 } }, yon: [0, 1.3], sonuc: 'Cuma çıkışlarında bildiriler elden ele dolaştı.' },
    { ad: 'Köprü, baraj, fabrika', etki: { oy: { koylu: 1.1, isci: 1, tuccar: 1.4 } }, yon: [.4, .3], sonuc: 'Her ile bir temel sözü verdiniz, hesabı seçimden sonraya kaldı.' }] },
{ id: 'bir_mayis_77', ay: 43, pencere: 0, simge: 'kurdele', ust: 'TAKSİM\'DE KANLI 1 MAYIS', ad: 'Bayram faciaya döndü',
  metin: '1 Mayıs için Taksim\'de toplanan yüz binlerce kişinin üzerine çevredeki binalardan ateş açıldı. Panikte Kazancı Yokuşu\'na sıkışanlar oldu. Otuzdan fazla ölü var. Ateş edenler bulunamadı.',
  gelis: { ger: 6 },
  iktidar: [
    { ad: 'Bağımsız soruşturma başlat', etki: { dem: 5, ger: -1, ord: -4, oy: { isci: .8, genc: .6 }, kay: -1 }, sonuc: 'Savcılara geniş yetki verildi. Dosya kalın, cevaplar az.' },
    { ad: 'Sıkıyönetim iste', etki: { dem: -9, ger: -9, ord: 10, oy: { esnaf: 1, isci: -1.4, genc: -1.4 } }, yon: [.6, .5], sonuc: 'Büyük şehirlerde sokaklar boşaldı.' },
    { ad: 'Liderleri ortak bildiriye çağır', etki: { ger: -5, dem: 2, il: { CHP: 5, AP: 5, MSP: 5 }, kay: -1 }, sonuc: 'Aynı metnin altında ilk defa bütün imzalar yan yana.' }],
  gidis: { ger: 9, ord: -6, dem: -3, huk: -1 },
  muhalefet: [
    { ad: 'Cenazelere katıl', etki: { oy: { isci: 1.4, genc: 1 }, ger: 1 }, sonuc: 'Kalabalık sessizce yürüdü. Siz de konuşmadınız.' },
    { ad: 'Sükûnet çağrısı yap', etki: { ger: -4, ord: 2, oy: { memur: .8, esnaf: .6 } }, sonuc: 'Radyodan okunan metin gerginliği biraz olsun aldı.' }] },

{ id: 'taksim_mektup', simge: 'megafon', ust: 'MİTİNG ÖNCESİ İHBAR', ad: 'Taksim\'de suikast uyarısı',
  metin: S => {
    const b = S.hukumet.basbakan, kim = b ? `Başbakan ${PARTILER[b].lider.endsWith('başkanı') ? '' : PARTILER[b].lider.split(' ').pop()}`.trim() : null;
    const ihbar = 'mitingde Sheraton Oteli\'nden uzun namlulu silahla ateş açılabileceği';
    const ilk = S.parti === 'CHP' ? (b === 'CHP' || !kim ? `2 Haziran akşamı güvenlik birimleri sizi uyardı: yarınki Taksim mitinginizde bir suikast ihbarı var. İddiaya göre ${ihbar} konuşuluyor.` : `2 Haziran'da ${kim} sizi uyardı: yarınki Taksim mitinginizde suikast ihbarı var. İddiaya göre ${ihbar} konuşuluyor.`)
      : b === S.parti ? `2 Haziran'da önünüze bir istihbarat geldi: Ecevit'in yarınki Taksim mitinginde suikast ihbarı var, iddiaya göre ${ihbar} konuşuluyor. Ecevit'i uyardınız.`
      : `2 Haziran'da Ecevit'e, yarınki Taksim mitinginde suikast ihbarı olduğu uyarısı ulaştı. İddiaya göre ${ihbar} konuşuluyor.`;
    return `${ilk} ${S.parti === 'CHP' ? 'Meydan sizi bekliyor.' : 'Ecevit mitingi iptal etmeyeceğini söylüyor.'}`; },
  iktidar: S => S.parti === 'CHP' ? [
    { ad: 'Meydana çık', etki: { ger: 5, oy: { isci: 1.2, genc: 1, memur: .8 } }, sonuc: 'Taksim doldu taştı. Kurşun sesi duyulmadı.' },
    { ad: 'Güvenliği artır, konuşmayı kısa tut', etki: { but: -.2, ger: -1, kay: -1, oy: { memur: .4 } }, sonuc: 'Meydan doldu, siz erken indiniz. Olay çıkmadı.' },
    { ad: 'Mitingi iptal et', etki: { ger: -5, mer: -7, oy: { isci: -1.2, genc: -1.2 } }, sonuc: 'Tehlikeden uzak durdunuz. Meydana gelenler boş kürsüyle döndü.' }] : [
    { ad: 'Meydan için her önlemi al', etki: { but: -.3, ger: -3, mer: -3, il: { CHP: 7 } }, sonuc: 'Miting olaysız geçti. Kendi tabanınız "rakibin mitingini korudunuz" diye söylendi.' },
    { ad: 'Mitingin ertelenmesini iste', etki: { ger: -1, il: { CHP: -6 }, oy: { esnaf: .8, memur: -.7 } }, sonuc: 'Ecevit geri adım atmadı. Sözünüz "engelleme" diye yazıldı, ihtiyat diyen de oldu.' }],
  muhalefet: S => S.parti === 'CHP' ? [
    { ad: 'Meydana çık', etki: { ger: 5, oy: { isci: 1.3, genc: 1.1, memur: .9 } }, sonuc: 'Taksim doldu taştı. Kurşun sesi duyulmadı.' },
    { ad: 'Yelek giy, konuşmayı kısa tut', etki: { ger: -1, kay: -1, oy: { memur: .4 } }, sonuc: 'Meydan doldu, siz erken indiniz. Olay çıkmadı.' },
    { ad: 'Mitingi iptal et', etki: { ger: -5, mer: -7, oy: { isci: -1.2, genc: -1.2 } }, sonuc: 'Tehlikeden uzak durdunuz. Meydana gelenler boş kürsüyle döndü.' }] : [
    { ad: 'Sükûnet çağrısı yap', etki: { ger: -4, mer: -3, il: { CHP: 6 } }, sonuc: 'Çağrınız radyoda okundu. Teşkilatta "rakibe yaradı" diyenler var.' },
    { ad: '"Seçim havası yaratıyorlar" de', etki: { ger: 4, mer: 3, il: { CHP: -8 }, oy: { koylu: .6, memur: -.7 } }, sonuc: 'Sözünüz sert bulundu. Miting yine de kalabalık geçti.' }] },
/* ---- genel olaylar ---- */
{ id: 'sokak_catisma', genel: 1, tekrar: 7, simge: 'yumruk', kosul: S => S.ger > 42, ust: 'SOKAKTA YİNE SİLAH SESİ', ad: 'Mahalleler ikiye bölündü',
  metin: 'Aynı sokakta büyümüş gençler artık ayrı kahvelere gidiyor. Bu hafta yine ölüler ve yaralılar var. Aileler çocuklarını okula göndermeye korkuyor.',
  iktidar: [
    { ad: 'Polisi tarafsız davranmaya zorla', etki: { ger: -4, dem: 2, kay: -1 }, sonuc: 'Müfettişler karakolları dolaştı, bazı müdürler değişti.' },
    { ad: 'Operasyonları sertleştir', etki: { ger: -8, dem: -3, oy: { genc: -1.2, esnaf: 1 }, ord: 2 }, yon: [.5, .5], sonuc: 'Gözaltılar yüzlerle sayılıyor.' },
    { ad: 'Sıkıyönetim ilan et', etki: { ger: -15, dem: -11, ord: 6, huk: -.6 }, yon: [.6, .4], sonuc: 'Sokağa asker indi. Kışla ile siyaset arasındaki duvar inceldi.' }],
  gidis: { ger: 3, ord: -3, huk: -.6 },
  muhalefet: [
    { ad: 'Rakip liderle ortak çağrı yap', etki: { ger: -6, il: { AP: 5, CHP: 5 }, oy: { memur: .8 }, mer: -3 }, sonuc: 'İki imza yan yana gelince sokak bir hafta sustu.' },
    { ad: 'Hükûmeti sorumlu tut', etki: { ger: 2, oy: { esnaf: .8, isci: .5 } }, sonuc: 'Kürsü yumruklandı.' }] },
{ id: 'grev', genel: 1, tekrar: 9, simge: 'yumruk', kosul: S => S.enf > 14, ust: 'GREV PANKARTI ASILDI', ad: 'On binlerce işçi grevde',
  metin: 'Metal ve dokuma fabrikalarında toplu sözleşme çıkmaza girdi. İşçi "zam eridi" diyor, işveren "kapatırım" diyor. Üretim durma noktasında.',
  iktidar: [
    { ad: 'İşçinin talebini destekle', etki: { enf: .7, oy: { isci: 1.8, tuccar: -1.6 } }, yon: [-1, 0], sonuc: 'Sözleşme sabaha karşı imzalandı.' },
    { ad: 'Arabuluculuk yap', etki: { kay: -1, ger: -3, oy: { isci: .6, tuccar: .4 } }, sonuc: 'Ne işçinin dediği oldu ne patronun. İşe dönüldü.' },
    { ad: 'Grevi ertele', etki: { dem: -4, ger: 4, oy: { isci: -2, tuccar: 1.8 } }, yon: [1, .2], sonuc: 'Kararname gece çıktı, sabah fabrika önünde polis vardı.' }],
  gidis: { ger: 2, buy: -.2 },
  muhalefet: [
    { ad: 'Grev çadırını ziyaret et', etki: { oy: { isci: 1.5, tuccar: -.8 } }, yon: [-.7, 0], sonuc: 'Çay ince belli bardakta, sohbet uzundu.' },
    { ad: 'Üretim aksamasın de', etki: { oy: { tuccar: 1.6, esnaf: .7, isci: -.9 } }, yon: [.7, 0], sonuc: 'Sanayi odaları açıklamanızı astı.' }] },
{ id: 'yokluk', genel: 1, tekrar: 6, simge: 'petrol', kosul: S => S.kitlik > 0, ust: 'YAĞ YOK, GAZ YOK, AMPUL YOK', ad: 'Kuyruklar uzuyor',
  metin: 'Margarin, tüpgaz ve mazot karaborsada. Çiftçi traktörünü çalıştıramıyor, ev kadını sabahın dördünde sıraya giriyor.',
  iktidar: [
    { ad: 'İstifçiye baskın düzenle', etki: { ger: -1, oy: { isci: .8, esnaf: -1.6 } }, yon: [-.6, 0], sonuc: 'Depolardan tonlarca yağ çıktı. Ertesi hafta yine yoktu.' },
    { ad: 'Son dövizi akaryakıta ayır', etki: { dov: -120, huk: .7, oy: { koylu: .8 } }, sonuc: 'Tankerler limana yanaştı. Kasa biraz daha boşaldı.' },
    { ad: 'Fiyatı serbest bırak', etki: { enf: 2.4, huk: -1, dovA: 8 }, yon: [1, 0], sonuc: 'Mal rafa döndü, fiyatı da rafın en üstüne çıktı.' }],
  gidis: { huk: -1.1, ger: 2 },
  muhalefet: [
    { ad: 'Boş tüple Meclise gel', etki: { oy: { isci: 1, esnaf: .8, koylu: .6 } }, sonuc: 'Tüpü kapıda aldılar, fotoğrafı alamadılar.' },
    { ad: 'Ortak kriz masası öner', etki: { kay: 2, ger: -2 }, sonuc: 'Teklif kibarca dinlendi.' }] },
{ id: 'vekil_pazari', genel: 1, tekrar: 11, simge: 'el', ust: 'KULİSTE TRANSFER SÖYLENTİSİ', ad: 'Kararsız vekiller kapıda',
  metin: 'Partisiyle arası açılan birkaç vekil "bir çay içelim" haberi yolladı. Karşılığında ne istedikleri de söylenti olmaktan çıktı.',
  secenek: [
    { ad: 'İlkeli davran, görüşme', etki: { dem: 2, mer: 3 }, sonuc: 'Kapıyı kapattınız. Grubunuz alkışladı.' },
    { ad: 'Görüş, ikna et', not: '1 ile 3 arasında vekil partinize geçer, eski partileri küser.', etki: { kay: -3, dem: -2 }, sonuc: '', yap: (S, A) => { const k = [...['DP', 'BGS', 'CGP', 'AP', 'CHP', 'MSP']].filter(p => p !== S.parti && S.sandalye[p] > 2)[0], n = A.vekilTasi(S, k, S.parti, 1 + Math.floor(A.rast(S) * 3)); S.iliski[k] = Math.max(0, S.iliski[k] - 7); hatirla(S, k, 'vekil'); A.haber(S, `${n} vekil ${kisa(k)} saflarından partinize geçti.`, 'hukumet'); S.ekran = { tur: 'sonuc', baslik: 'Rozetler değişti', metin: `${n} vekil ${kisa(k)} saflarından ayrılıp partinize katıldı. Eski arkadaşları bunu unutmayacak.`, etki: { kay: -3, dem: -2 } }; } },
    { ad: 'Söylentiyi basına sızdır', etki: { oy: { memur: .5 }, il: { DP: -4, AP: -3 } }, sonuc: 'Ertesi gün üç ayrı tekzip yayımlandı.' }] },
{ id: 'kotu_hasat', genel: 1, tekrar: 15, simge: 'bugday', kosul: S => [6, 7, 8].includes(tarih(S.ay).ay), ust: 'BAŞAKLAR BOYNU BÜKÜK', ad: 'Kuraklık harmanı vurdu',
  metin: 'İç Anadolu\'da yağmur yağmadı. Köylü borcunu ödeyemiyor, Ziraat Bankası\'nın kapısında kuyruk var. Buğday ithal etmek gerekebilir.',
  iktidar: [
    { ad: 'Köylünün borcunu ertele', etki: { but: -.6, oy: { koylu: 1.7 } }, sonuc: 'Muhtarlar kararı minareden okuttu.' },
    { ad: 'Buğday ithal et', etki: { dov: -110, enf: -.4, oy: { koylu: -.6, isci: .6 } }, sonuc: 'Gemiler geldi, ekmek zammı durdu.' }],
  gidis: { enf: .5, huk: -.4 },
  muhalefet: [
    { ad: 'Harman yerine git', etki: { oy: { koylu: 1.3 }, kay: -1 }, sonuc: 'Avucunuzdaki cılız başağı gazeteciler çekti.' },
    { ad: 'Borç erteleme teklifi ver', etki: { oy: { koylu: .7 } }, sonuc: 'Komisyona havale edildi.' }] },
{ id: 'basin', genel: 1, tekrar: 13, simge: 'gazete', ust: 'KALEMLER KESKİN', ad: 'Bir gazete üstünüze geliyor',
  metin: 'Büyük bir gazete üç gündür birinci sayfadan sizi yazıyor. Yazılanların yarısı doğru, yarısı kahve dedikodusu.',
  secenek: [
    { ad: 'Yazı işlerini kahveye davet et', etki: { kay: -1, oy: { memur: 1 }, dem: 1 }, sonuc: 'Dördüncü kahvede buzlar çözüldü.' },
    { ad: 'Dava aç', etki: { dem: -3, mer: 2 }, sonuc: 'Dava yıllar sürer. Tiraj ise ertesi gün arttı.' },
    { ad: 'Aldırma', etki: { oy: { memur: -.4 } }, sonuc: 'Bir hafta sonra başka birini yazmaya başladılar.' }] },
{ id: 'hemsehri', genel: 1, tekrar: 14, simge: 'ev', ust: 'BİR GECEDE KURULAN MAHALLE', ad: 'Gecekondu yıkımı durduruldu',
  metin: 'Ankara\'nın tepelerinde sabaha karşı yıkım ekibiyle mahalleli karşı karşıya geldi. Kadınlar dozerin önüne oturdu. Herkes bir siyasetçinin gelmesini bekliyor.',
  secenek: [
    { ad: 'Tapu sözü ver', etki: { oy: { isci: 1.7, memur: -.6 }, dem: -1 }, sonuc: 'Sözünüzü duvara boyayla yazdılar.' },
    { ad: 'Planlı konut öner', etki: { oy: { memur: 1.2, isci: .4 }, kay: -1 }, sonuc: 'Maket güzel oldu. Mahalleli "kaç yılda biter" diye sordu.' },
    { ad: 'Yıkımı savun', etki: { oy: { isci: -1.5, memur: .6 }, ger: 2 }, sonuc: 'Dozer çalıştı, taşlar da uçtu.' }] },
{ id: 'futbol', genel: 1, tekrar: 20, simge: 'top', ust: 'TRİBÜNDE SİYASET', ad: 'Derbiye davetlisiniz',
  metin: 'Sezonun büyük maçında şeref tribününde yeriniz hazır. İki kulübün başkanı da sizi yanında görmek istiyor.',
  secenek: [
    { ad: 'Açık tribünde halkla otur', etki: { oy: { genc: .8, isci: .6 } }, sonuc: 'Çekirdek ikram ettiler. Golde yanınızdakine sarıldınız.' },
    { ad: 'İki devreyi iki başkanla izle', etki: { kay: 1 }, sonuc: 'Diplomasi stadyumda da işliyor.' },
    { ad: 'Maçı bırak, çalış', etki: { mer: 2 }, sonuc: 'Genel merkezin ışığı yine en son söndü.' }] },

/* ---- görevlendirme ve hükûmet krizi ---- */
{ id: 'gorev_verildi', simge: 'kabine', ust: 'ÇANKAYA KARARINI VERDİ', ad: S => `Görev ${PARTILER[S.gorev.parti].lider} için`,
  metin: S => (S.gorev.parti === S.parti
    ? 'Cumhurbaşkanı Korutürk sizi Köşke çağırdı ve hükûmeti kurma görevini partinize verdi. İki ayınız var. Bu sürede kabineyi kuramazsanız görev sıradaki partiye geçecek.'
    : `Cumhurbaşkanı Korutürk hükûmeti kurma görevini ${PARTILER[S.gorev.parti].ad} genel başkanına verdi. İki ayı var. Bu süre içinde kabineyi yalnız o kurabilir. Başaramazsa görev sıradaki partiye geçecek.`)
    + (S.basarisiz === 2 && S.ay < ERKEN_SON ? ' Bu son deneme: kabine yine kurulamazsa Meclis erken seçimi oylayacak.' : ''),
  secenek: [
    { ad: 'Görevi kabul et, kapıları çal', goster: S => S.gorev.parti === S.parti, etki: { kay: 1 }, sonuc: 'Köşkten çıkarken gazetecilere tek cümle söylediniz: "Memleketi hükûmetsiz bırakmayacağız."' },
    { ad: 'Görevi iade et, sıradaki denesin', not: 'Hükûmeti kurma görevi sıradaki partiye geçer.', goster: S => S.gorev.parti === S.parti && S.gorev.sira.length > 1, etki: { mer: -2 }, sonuc: 'Görevi nezaketle iade ettiniz. Top artık karşı sahada.', yap: (S, A) => A.gorevDevret(S) },
    { ad: 'Ortaklığa açık olduğunu duyur', not: 'Görevi alan partiyle ilişkiniz güçlenir.', goster: S => S.gorev.parti !== S.parti, etki: {}, yap: S => { S.iliski[S.gorev.parti] = Math.min(100, S.iliski[S.gorev.parti] + 6); }, sonuc: 'Mesajınız karşı genel merkeze akşam olmadan ulaştı. Masaya oturmak isterseniz kapı aralık.' },
    { ad: 'Uzak dur, başarısız olmasını bekle', goster: S => S.gorev.parti !== S.parti, etki: { mer: 2 }, sonuc: 'Grubunuza sabır tavsiye ettiniz. Köşkün takvimi işliyor.' }] },
{ id: 'erken_secim', simge: 'sandik', ust: 'ÜÇ DENEME, ÜÇ BAŞARISIZLIK', ad: 'Meclis erken seçimi görüşecek',
  metin: S => `Üç görevlendirme üst üste sonuçsuz kaldı${S.bosluk ? `, memleket ${S.bosluk} aydır hükûmetsiz` : ''}. Erken seçim önergesi Genel Kurula geldi. Kabuller retleri geçerse sandık kurulacak, geçmezse Köşk görevi yeniden dağıtacak.`,
  secenek: [
    { ad: 'Önergeyi destekle', not: 'Oylamaya geçilir. Grubunuz kabule yönelir, koltuğundan korkanlar ayrı oy verebilir.', etki: {}, sonuc: '', yap: (S, A) => A.erkenOyla(S, 'evet') },
    { ad: 'Önergeye karşı çık', not: 'Oylamaya geçilir. Grubunuz redde yönelir, sandıktan umutlu olanlar ayrı oy verebilir.', etki: {}, sonuc: '', yap: (S, A) => A.erkenOyla(S, 'hayir') }] },
/* ---- yeni tarihî olaylar ---- */
{ id: 'hababam', ay: 18, pencere: 2, simge: 'kitap', ust: 'SİNEMALARDA YER YOK', ad: 'Hababam Sınıfı gişeyi salladı',
  metin: 'Rıfat Ilgaz\'ın romanından uyarlanan film seyirciyi salonlara doldurdu. Haylaz öğrenciler ile Mahmut Hoca Meclis kulisinde bile konuşuluyor. Eğitim Komisyonu ise gülmüyor.',
  secenek: [
    { ad: 'Halkla birlikte seyret', etki: { oy: { genc: 1.3, memur: .5 }, ger: -1 }, sonuc: 'En çok Mahmut Hoca\'yı alkışladınız. Kimin hoşuna gitti, kimin gitmedi, o gece belli oldu.' },
    { ad: 'Eğitimin hâlini kürsüye taşı', etki: { oy: { memur: 1.3, genc: .5 }, kay: -1 }, sonuc: 'Kalabalık sınıflar ve boş kadrolar tutanağa geçti.' },
    { ad: 'Öğretmenin itibarını savun', etki: { oy: { koylu: .6, esnaf: .5, genc: -.8 } }, yon: [.1, .7], sonuc: 'Muhafazakâr gazeteler sözünüzü manşete aldı.' }] },
{ id: 'abd_savunma', ay: 29, pencere: 1, simge: 'dunya', kosul: S => S.ambargo > 0, ust: 'WASHINGTON\'DA YENİ İMZA', ad: 'Savunma anlaşması masada',
  metin: 'Ankara ile Washington yeni bir savunma işbirliği anlaşmasında buluştu. Dört yılda bir milyar dolarlık yardım öngörülüyor. Ancak anlaşma Kongre\'den geçmeden kâğıt üzerinde kalacak.',
  iktidar: [
    { ad: 'İmzala, Kongre\'yi zorla', etki: { abd: 8, ord: 5, kay: -2, oy: { genc: -1 } }, yon: [.5, -.1], sonuc: 'İmza atıldı. Kongre ise dosyayı çekmeceye koydu.' },
    { ad: 'Ambargo kalkmadan imza yok', etki: { abd: -6, ord: -5, huk: .7, ssc: 3 }, yon: [-.5, .3], sonuc: 'Meydanlar memnun, karargâh yedek parça listesine bakıyor.' }],
  gidis: { abd: 4, ord: 2 },
  muhalefet: [
    { ad: 'Meclise getirilmesini iste', etki: { dem: 2, oy: { memur: .7 } }, sonuc: 'Dışişleri Komisyonu gizli oturum yaptı.' },
    { ad: 'Üslere karşı kampanya aç', etki: { abd: -4, ger: 2, oy: { genc: 1.2, tuccar: -.8 } }, yon: [-.6, .1], sonuc: 'İmza masaları kuruldu, imzalar çuvala sığmadı.' }] },
{ id: 'islam_konf', ay: 31, pencere: 1, simge: 'dunya', ust: 'İSTANBUL\'DA BÜYÜK TOPLANTI', ad: 'İslam Konferansı İstanbul\'da',
  metin: 'Kırka yakın ülkenin dışişleri bakanları İstanbul\'da bir araya geldi. Gündemde petrol, Kıbrıs ve Türkiye\'nin teşkilattaki yeri var. Laiklik tartışması da toplantıyla birlikte geldi.',
  iktidar: [
    { ad: 'Tam üyelik yönünde adım at', etki: { dovA: 7, ord: -6, aet: -4, oy: { koylu: .8, esnaf: .8, memur: -1 } }, yon: [0, 1.1], sonuc: 'Alkış uzun sürdü. Anayasa hukukçularının itirazı da.' },
    { ad: 'Kıbrıs için destek topla', etki: { yun: 4, kay: -1, huk: .8 }, sonuc: 'Kıbrıs Türk toplumu temsilcisi kürsüden konuştu.' }],
  gidis: { dovA: 3, ord: -2 },
  muhalefet: [
    { ad: 'Laikliği hatırlat', etki: { ord: 3, oy: { memur: 1, koylu: -.6 } }, yon: [0, -1], sonuc: 'Barolar birer açıklama yaptı.' },
    { ad: 'Petrol için fırsat de', etki: { oy: { esnaf: .8, tuccar: .5 } }, yon: [.1, .6], sonuc: 'Ticaret odaları dosya hazırladı.' }] },
{ id: 'kiev', ay: 33, pencere: 0, simge: 'gemi', ust: 'BOĞAZ\'DAN DEV GEÇTİ', ad: 'Sovyet gemisi Kiev ve Montrö',
  metin: 'Güvertesinde uçak taşıyan Sovyet savaş gemisi Kiev, Boğazlardan geçip Akdeniz\'e indi. Moskova "denizaltı savunma kruvazörü" diyor, NATO "uçak gemisi" diyor. İkinci tanım doğruysa Montrö tartışma götürür.',
  iktidar: [
    { ad: 'Sovyet tanımını kabul et', etki: { ssc: 7, abd: -6, ord: -2 }, sonuc: 'Balıkçılar el salladı, NATO karargâhı not aldı.' },
    { ad: 'NATO ile birlikte itiraz et', etki: { ssc: -8, abd: 6, dov: -40 }, sonuc: 'Moskova\'dan gelen kredi dosyası biraz yavaşladı.' }],
  gidis: { ssc: 4, abd: -3 },
  muhalefet: [
    { ad: 'Montrö\'nün titizlikle uygulanmasını iste', etki: { ord: 2, oy: { memur: .6 } }, sonuc: 'Sözleşme metni gazetelerin ekinde yayımlandı.' },
    { ad: 'Konuyu büyütme', etki: { kay: 1 }, sonuc: 'Gemi çoktan Ege\'deydi.' }] },
{ id: 'isparta', ay: 35, pencere: 0, simge: 'ucak', ust: 'TOROSLAR\'DA UÇAK FACİASI', ad: 'Isparta\'da 154 ölü',
  metin: '19 Eylül gecesi İstanbul\'dan Antalya\'ya giden THY uçağı Isparta yakınında dağa çarptı. Pilotun şehrin ışıklarını pist sandığı söyleniyor. Kurtulan yok.',
  iktidar: [
    { ad: 'Havacılık güvenliğine ödenek ayır', etki: { but: -.4, dov: -40, huk: .5 }, sonuc: 'Seyrüsefer cihazları sipariş edildi.' },
    { ad: 'Soruşturmanın sonucunu bekle', etki: { huk: -.8, oy: { memur: -.5 } }, sonuc: 'Rapor aylar sonra geldi. Aileler beklerken yalnızdı.' }],
  gidis: { huk: -.4 },
  muhalefet: [
    { ad: 'Ailelerin yanında ol', etki: { ger: -1, oy: { memur: .5, koylu: .4 } }, sonuc: 'Kameralardan uzak bir taziye ziyareti yaptınız.' },
    { ad: 'Ulaştırma Bakanının istifasını iste', etki: { oy: { memur: 1.2 }, huk: -.4, ger: 1 }, sonuc: 'Bakan istifa etmedi, soru ortada kaldı.' }] },
{ id: 'boru_hatti', ay: 39, pencere: 1, simge: 'petrol', ust: 'PETROL YUMURTALIK\'A AKIYOR', ad: 'Kerkük boru hattı açıldı',
  metin: 'Irak petrolünü Akdeniz\'e taşıyan hat ocak ayında açıldı. Türkiye hem geçiş geliri alacak hem petrolü daha kolay bulacak. Yalnız Irak\'a olan borç da büyüyor.',
  iktidar: [
    { ad: 'Geliri borca say', etki: { dovA: 12, but: .3 }, sonuc: 'Maliye rahat, kamuoyu habersiz.' },
    { ad: 'Akaryakıtı ucuzlat', etki: { dovA: 3, but: -.6, enf: -.7, huk: 1 }, sonuc: 'Depolar doldu, dualar edildi.' }],
  gidis: { dovA: 7, huk: .4 },
  muhalefet: [
    { ad: 'Emeği geçenleri kutla', etki: { kay: 1 }, sonuc: 'Tören davetiyesi son anda geldi.' },
    { ad: 'Borcun hesabını sor', etki: { oy: { memur: .6, tuccar: .5 } }, sonuc: 'Rakamı ilk siz açıkladınız.' }] },
{ id: 'kadin_yili', ay: 19, pencere: 3, simge: 'terazi', ust: '1975 KADIN YILI', ad: 'Kadınlar eşit hak istiyor',
  metin: 'Birleşmiş Milletler 1975\'i Dünya Kadın Yılı ilan etti. Kadın dernekleri eşit ücret, kreş ve Medeni Kanun\'da değişiklik istiyor. 450 kişilik Meclisteki kadın vekil sayısı ise bir elin parmakları kadar.',
  secenek: [
    { ad: 'Kadın kotası sözü ver', etki: { oy: { memur: 1.2, genc: .9, koylu: -.5 }, mer: -4, dem: 2 }, yon: [-.3, -.8], sonuc: 'Salon ayağa kalktı. Listede yerini kaybedecek erkek vekiller kalkmadı.' },
    { ad: 'Kreş ve çalışma izni iste', etki: { oy: { isci: 1, memur: .7, tuccar: -.8 }, kay: -1 }, yon: [-.5, 0], sonuc: 'Dokuma fabrikalarında imza toplandı.' },
    { ad: 'Aile değerlerini öne çıkar', etki: { oy: { koylu: .8, esnaf: .6, memur: -.8 } }, yon: [0, .9], sonuc: 'Dernekler salonu terk etti, taşra teşkilatı memnun.' }] },
/* ---- kalan tarihî olaylar ---- */
{ id: 'aym_af', ay: 9, pencere: 2, simge: 'terazi', kosul: S => S.gorulen.af_catlagi !== undefined && !S.yasalar.af, ust: 'CEZAEVİ KAPILARI AÇILIYOR', ad: 'Anayasa Mahkemesi affı genişletti',
  metin: 'Anayasa Mahkemesi, af dışında bırakılan 141 ve 142. madde hükümlülerinin de yararlanmasının yolunu açtı. Tahliyeler başladı. Karar Meclis kulisinde de sokakta da tartışılıyor.',
  gidis: { dem: 2, ord: -2 },
  iktidar: [
    { ad: 'Kararı memnuniyetle karşıla', etki: { dem: 4, ord: -5, oy: { genc: 1.3, esnaf: -.7 } }, yon: [-.5, -.5], sonuc: 'Kapıda bekleyen aileler sözünüzü radyodan dinledi. Kışlada yüzler asıldı.' },
    { ad: 'Yorumsuz uygula', etki: { dem: 1, kay: 1 }, sonuc: 'Tahliye listeleri sessizce imzalandı. Tartışma sizin adınız anılmadan sürdü.' },
    { ad: 'Mahkemeyi eleştir', etki: { dem: -4, ord: 3, oy: { esnaf: .7, koylu: .6, genc: -1 } }, yon: [.3, .5], sonuc: 'Sağ basın alkışladı. Hukukçular "yargıya karışılmaz" diye yazdı.' }],
  muhalefet: [
    { ad: 'Karara sahip çık', etki: { dem: 1, oy: { genc: 1.2, memur: .6, koylu: -.5 } }, yon: [-.5, -.4], sonuc: 'Barolar ve öğrenci dernekleri sözünüzü alıntıladı.' },
    { ad: 'Kararı sert dille eleştir', etki: { ger: 3, oy: { esnaf: 1, koylu: .8, genc: -1 } }, yon: [.4, .5], sonuc: 'Kasaba meydanında karşılık buldu, amfilerde öfke uyandırdı.' }] },
{ id: 'yumurtalik', ay: 11, pencere: 2, simge: 'terazi', ust: 'YUMURTALIK\'TAN ACI HABER', ad: 'Yargıç hayatını kaybetti, Yılmaz Güney tutuklandı',
  metin: '13 Eylül\'de Adana\'nın Yumurtalık ilçesinde yargıç Sefa Mutlu hayatını kaybetti. Sinema oyuncusu ve yönetmen Yılmaz Güney tutuklandı. Haber bütün gazetelerin birinci sayfasında.',
  iktidar: [
    { ad: '"Yargı işini yapacaktır" de', etki: { ord: 2, oy: { esnaf: .6, genc: -.5 } }, sonuc: 'Kısa bir cümleydi. Başka soru almadınız.' },
    { ad: 'Yargıçların güvenliği için önlem al', etki: { but: -.3, oy: { memur: 1 } }, sonuc: 'Adliyelere nöbetçi verildi. Yargıçlar derneği teşekkür etti.' },
    { ad: 'Yorum yapma', etki: { kay: 1 }, sonuc: 'Gündem kendiliğinden döndü, gücünüz cebinizde kaldı.' }],
  muhalefet: [
    { ad: 'Yargıya saygı çağrısı yap', etki: { ger: -1, oy: { memur: .7 } }, sonuc: 'Açıklamanız ölçülü bulundu.' },
    { ad: 'Adil bir yargılama iste', etki: { dem: 2, oy: { genc: .8, esnaf: -.6 } }, sonuc: 'Sinema çevreleri sözünüzü not etti, taşrada kaşlar çatıldı.' }] },
{ id: 'irmak', ay: 13, pencere: 4, simge: 'kabine', kosul: S => !hukumetVar(S), ust: 'PARTİLER ÜSTÜ KABİNE', ad: 'Sadi Irmak hükûmeti kuruldu',
  metin: 'Partiler kabinede anlaşamayınca Cumhurbaşkanı Korutürk, Senatör Sadi Irmak\'ı görevlendirdi. Irmak\'ın kurduğu kabine güvenoylamasında yalnız 17 kabul alabildi. Yeni bir hükûmet kurulana kadar vekâleten görevde kalacak, parti liderlerinin arayışı ise sürüyor.',
  giris: S => { S.hukumet = { ...S.hukumet, ad: 'Sadi Irmak hükûmeti (vekâleten)' }; },
  secenek: [
    { ad: '"Millî irade Meclistedir" de', etki: { ord: -3, ger: 2, oy: { koylu: .9, esnaf: .7 } }, sonuc: 'Meydanda karşılık buldu. Köşkte ise pek hoş karşılanmadı.' },
    { ad: 'Kabineyle el altından anlaş', etki: { kay: 3, mer: -5 }, sonuc: 'Birkaç atama sizin istediğiniz gibi çıktı. Grubunuzda "pazarlık mı yaptık" diye soruluyor.' },
    { ad: 'Ülke sahipsiz kalmasın de', etki: { ord: 3, ger: -2, mer: -2, oy: { memur: .7 } }, sonuc: 'Bürokrasi ve karargâh sözünüzü olumlu buldu.' }] },
{ id: 'ege_ordusu', ay: 21, pencere: 1, simge: 'kalkan', kosul: S => ['harekat1', 'harekat2', 'kanton'].includes(S.kibris), ust: 'EGE KIYISINDA YENİ KOMUTANLIK', ad: 'Ege Ordusu kuruldu',
  metin: 'Kıbrıs harekâtının birinci yıl dönümünde İzmir merkezli Ege Ordusu kuruldu. Yeni ordu NATO komutasına bağlı değil. Atina\'da ve Brüksel\'de gözler Ankara\'ya çevrildi.',
  gidis: { yun: 4, ord: 3 },
  iktidar: [
    { ad: 'Törenle duyur', etki: { ord: 5, yun: 8, huk: .7 }, sonuc: 'İzmir\'de tören kalabalıktı. Ege\'nin karşı yakası da izliyordu.' },
    { ad: 'Savunma amaçlı olduğunu vurgula', etki: { ord: 2, yun: 2, aet: 2 }, sonuc: 'Büyükelçiliklere açıklama notu gönderildi.' },
    { ad: 'Ödeneği sınırlı tut', etki: { but: .4, ord: -5, yun: -2 }, sonuc: 'Maliye memnun. Karargâh eksik listesini dosyaya koydu.' }],
  muhalefet: [
    { ad: 'Tam destek ver', etki: { ord: 4, oy: { koylu: .6, genc: -.4 } }, sonuc: 'Komutanlar desteğinizi not etti.' },
    { ad: 'Maliyetini ve NATO ilişkisini sor', etki: { ord: -3, abd: 2, oy: { memur: .8 } }, sonuc: 'Komisyonda uzun bir tartışma açıldı.' }] },
{ id: 'aselsan', ay: 25, pencere: 2, simge: 'fabrika', kosul: S => S.ambargo > 0, ust: 'AMBARGOYA YERLİ TELSİZ', ad: 'ASELSAN kuruldu',
  metin: 'Ambargo günlerinde Kara Kuvvetlerini Güçlendirme Vakfı öncülüğünde askerî elektronik şirketi ASELSAN kuruldu. İlk hedef telsiz üretimi. Para ve teknoloji gerekiyor.',
  gidis: { ord: 3 },
  iktidar: [
    { ad: 'Devlet kaynağı ayır', etki: { but: -.7, ord: 6, buy: .2 }, yon: [-.2, .3], sonuc: 'Fabrika için ilk ödenek çıktı.' },
    { ad: 'Bağış kampanyası aç', etki: { kay: -1, ger: -2, oy: { koylu: .6, esnaf: .7 } }, sonuc: 'Kasabalarda kumbaralar doldu. Herkes telsizde kendi payını arıyor.' },
    { ad: 'Yabancı lisans ortağı ara', etki: { abd: 4, ssc: -3, ord: 2 }, yon: [.4, -.2], sonuc: 'Görüşmeler hızlı ilerledi. "Yine dışa bağlandık" diyen de oldu.' }],
  muhalefet: [
    { ad: 'Girişimi destekle', etki: { ord: 3, kay: 1 }, sonuc: 'Karargâh memnun, gazetelerde birlik havası.' },
    { ad: 'Ağır sanayinin parçası olsun de', etki: { oy: { isci: .7, esnaf: .7 } }, yon: [-.1, .5], sonuc: 'Sanayi planı tartışması yeniden açıldı.' }] },
{ id: 'niksar', ay: 42, pencere: 1, simge: 'yumruk', ust: 'SEÇİM GEZİSİNDE SALDIRI', ad: S => S.parti === 'CHP' ? 'Konvoyunuza saldırı' : 'Ecevit\'in konvoyuna saldırı',
  metin: S => `26 Nisan'da Niksar'da, ertesi gün Şiran'da ${S.parti === 'CHP' ? 'seçim konvoyunuz' : 'CHP\'nin seçim konvoyu'} saldırıya uğradı. Yaralananlar oldu. Meydanlardaki gerginlik artıyor.`,
  gidis: { ger: 3 },
  iktidar: S => S.parti === 'CHP' ? [
    { ad: 'Geziye ara verme', etki: { ger: 4, oy: { koylu: 1, memur: .7 } }, sonuc: 'Ertesi gün yine otobüsün üstündeydiniz.' },
    { ad: 'Güzergâhı kısalt', etki: { ger: -3, mer: -4 }, sonuc: 'Gezi olaysız bitti. Teşkilat bazı ilçelerin atlanmasına kırıldı.' },
    { ad: 'Sorumluların peşine düş', etki: { dem: 2, ord: -3, kay: -1 }, sonuc: 'Müfettişler yola çıktı. Dosya kabarıyor.' }] : [
    { ad: 'Güvenliği artır, saldırıyı kına', etki: { but: -.2, ger: -4, mer: -2 }, sonuc: 'Mitinglere ek kuvvet gönderildi.' },
    { ad: 'Soruşturmayı ağırdan al', etki: { dem: -4, mer: 3, il: { CHP: -7 } }, sonuc: 'Taraftar sustu, muhalefet susmadı.' },
    { ad: 'Liderleri ortak çağrıya davet et', etki: { kay: -1, ger: -5, il: { CHP: 5, AP: 4 } }, sonuc: 'Sükûnet çağrısı radyoda okundu.' }],
  muhalefet: S => S.parti === 'CHP' ? [
    { ad: 'Geziye devam et', etki: { ger: 4, oy: { koylu: 1, memur: .7 } }, sonuc: 'Ertesi gün yine otobüsün üstündeydiniz.' },
    { ad: 'Programı değiştir', etki: { ger: -3, mer: -4, kay: 1 }, sonuc: 'Güvenlik rahatladı. Teşkilatın morali bozuldu.' }] : [
    { ad: 'Saldırıyı kına', etki: { ger: -3, mer: -2, il: { CHP: 6 } }, sonuc: 'Geçmiş olsun mesajınız gazetelerde.' },
    { ad: '"Hükûmet asayişi sağlayamıyor" de', etki: { ger: 2, oy: { esnaf: .7, koylu: .5 } }, sonuc: 'Kahvelerde sözünüz tekrarlandı.' }] },
{ id: 'cigli', ay: 43, pencere: 0, simge: 'megafon', ust: 'İZMİR\'DE SİLAH SESİ', ad: S => S.parti === 'CHP' ? 'Size ateş açıldı' : 'Ecevit\'in yanında silah sesi',
  metin: S => `29 Mayıs'ta İzmir Çiğli'de ${S.parti === 'CHP' ? 'siz otobüse binerken' : 'Ecevit otobüse binerken'} ateş açıldı. ${S.parti === 'CHP' ? 'Yanınızdaki' : 'Yanındaki'} Mehmet İsvan yaralandı. Olayın arka planı tartışılıyor.`,
  gelis: { ger: 3 }, gidis: { ger: 4 },
  iktidar: S => S.parti === 'CHP' ? [
    { ad: 'Kampanyayı sürdür', etki: { ger: 3, oy: { isci: 1, genc: .8 } }, sonuc: 'Bir sonraki meydan daha da kalabalıktı.' },
    { ad: 'Bağımsız soruşturma aç', etki: { dem: 4, ord: -3, kay: -1 }, sonuc: 'Savcılık geniş yetkiyle işe başladı.' },
    { ad: 'Liderlerle ortak güvenlik planı yap', etki: { but: -.2, ger: -4, mer: -2 }, sonuc: 'Miting saatleri ve güzergâhlar birlikte belirlendi.' }] : [
    { ad: 'Bağımsız soruşturma aç', etki: { dem: 4, ord: -3, kay: -1 }, sonuc: 'Savcılık geniş yetkiyle işe başladı.' },
    { ad: '"Kazaydı" açıklamasını savun', etki: { dem: -3, ord: 2, oy: { memur: -.9 } }, sonuc: 'Açıklama herkesi ikna etmedi.' },
    { ad: 'Liderlerle ortak güvenlik planı yap', etki: { but: -.2, ger: -4, il: { CHP: 5 } }, sonuc: 'Miting saatleri ve güzergâhlar birlikte belirlendi.' }],
  muhalefet: S => S.parti === 'CHP' ? [
    { ad: 'Kampanyayı sürdür', etki: { ger: 3, oy: { isci: 1.2, genc: 1 } }, sonuc: 'Bir sonraki meydan daha da kalabalıktı.' },
    { ad: 'Devletin sorumluluğunu sorgula', etki: { ord: -4, dem: 2, oy: { genc: 1.1, memur: .6 } }, sonuc: 'Sorular ağırdı. Cevap gelmedi.' }] : [
    { ad: 'Geçmiş olsun de, saldırıyı kına', etki: { ger: -3, mer: -3, il: { CHP: 6 } }, sonuc: 'Telgrafınız akşam bülteninde okundu.' },
    { ad: 'Gerginlikten hükûmeti sorumlu tut', etki: { ger: 2, oy: { memur: .6, genc: .6 } }, sonuc: 'Kürsü sertti, salon doluydu.' }] },
{ id: 'metal_grevi', ay: 43, pencere: 0, simge: 'fabrika', ust: 'METALDE BÜYÜK GREV', ad: 'On bin işçi tezgâh başında değil',
  metin: '30 Mayıs\'ta DİSK\'e bağlı Maden-İş, işveren sendikası MESS\'e bağlı işyerlerinde grevleri genişletti. Grev ve lokavtla yaklaşık on bin işçi üretim dışında.',
  gidis: { buy: -.3, ger: 2 },
  iktidar: [
    { ad: 'Grevi ertele', etki: { dem: -3, buy: .3, oy: { isci: -2, tuccar: 1.5 } }, yon: [1, .2], sonuc: 'Kararname çıktı. Fabrika önlerinde öfke büyük.' },
    { ad: 'Arabuluculuk yap', etki: { kay: -2, ger: -3, oy: { isci: .5, tuccar: .5 } }, sonuc: 'Taraflar masaya oturdu, imza henüz yok.' },
    { ad: 'Karışma', etki: { dem: 2, buy: -.5, dov: -40 }, sonuc: 'Sanayide üretim düştü, ihracat siparişleri bekliyor.' }],
  muhalefet: [
    { ad: 'Grev çadırını ziyaret et', etki: { oy: { isci: 1.5, tuccar: -1 } }, yon: [-.7, 0], sonuc: 'İşçiler çay ikram etti, patronlar not aldı.' },
    { ad: 'Uzlaşma çağrısı yap', etki: { ger: -2, oy: { esnaf: .7, memur: .5 } }, sonuc: 'Çağrınız makul bulundu.' }] },
{ id: 'ersun', simge: 'kalkan', ust: 'SEÇİME GÜNLER KALA', ad: 'Kara Kuvvetleri Komutanı emekli edildi',
  metin: '1 Haziran\'da Kara Kuvvetleri Komutanı Orgeneral Namık Kemal Ersun resen emekliye sevk edildi. Basında çeşitli iddialar dolaşıyor, hiçbiri kanıtlanmış değil.',
  gidis: { ord: -3 },
  iktidar: [
    { ad: 'Kararın arkasında dur', etki: { ord: -4, dem: 3 }, sonuc: 'Sivil otorite sözünü söyledi. Karargâh sessiz.' },
    { ad: 'Gerekçeyi kamuoyuna açıkla', etki: { ord: -8, dem: 5, oy: { memur: .9 } }, sonuc: 'Açıklama manşet oldu. Kışlada hoş karşılanmadı.' },
    { ad: 'Konuyu büyütme', etki: { ord: 4, dem: -2 }, sonuc: 'Tek satırlık bir duyuruyla yetinildi.' }],
  muhalefet: [
    { ad: 'Açıklama iste', etki: { ord: -3, oy: { memur: .8, genc: .5 } }, sonuc: 'Sorunuz cevapsız kaldı ama duyuldu.' },
    { ad: 'Orduyu seçime karıştırmayalım de', etki: { ord: 4, kay: 1 }, sonuc: 'Karargâhta takdirle karşılandı.' }] },

/* ---- yeni genel olaylar ---- */
{ id: 'maden', genel: 1, tekrar: 16, simge: 'fabrika', ust: 'YERİN ALTINDAN ACI HABER', ad: 'Maden ocağında grizu patladı',
  metin: 'Ocakta vardiya değişirken patlama oldu. Ölenler ve göçük altında kalanlar var. Kuyu başında bekleyen aileler tahlisiye ekiplerinin yüzüne bakıyor.',
  iktidar: [
    { ad: 'Ocakları kapat, denetle', etki: { but: -.8, buy: -.3, oy: { isci: 1.4 }, dem: 1 }, sonuc: 'Üretim bir ay durdu. Raporda yazanlar yıllardır biliniyormuş.' },
    { ad: 'Tazminat öde, üretimi sürdür', etki: { but: -.3, oy: { isci: -1 }, ger: 2 }, sonuc: 'Ertesi hafta kazmalar yine indi.' }],
  gidis: { huk: -.5, ger: 1 },
  muhalefet: [
    { ad: 'Kuyu başında bekle', etki: { kay: -1, oy: { isci: 1.4 } }, sonuc: 'Sabaha kadar ayaktaydınız.' },
    { ad: 'Araştırma önergesi ver', etki: { oy: { isci: .7, memur: .4 } }, sonuc: 'Önerge gündemin on dördüncü sırasına girdi.' }] },
{ id: 'memur_zammi', genel: 1, tekrar: 13, simge: 'para', kosul: S => S.enf > 15, ust: 'AY SONU GELMİYOR', ad: 'Memur zam istiyor',
  metin: S => `Fiyatlar yılda %${Math.round(S.enf)} artıyor, maaşlar yerinde sayıyor. Öğretmenler ve memurlar iş yavaşlatmayı konuşuyor. Bakkal defterleri kabardı.`,
  iktidar: [
    { ad: 'Zammı ver', etki: { but: -1.2, enf: 1.2, oy: { memur: 2.2 } }, yon: [-.4, 0], sonuc: 'Maaş kuyruğunda yüzler güldü. Bir sonraki ayın hesabı şimdiden açıldı.' },
    { ad: 'Yarısını ver', etki: { but: -.6, enf: .3, oy: { memur: .6 } }, sonuc: 'Kimse sevinmedi, kimse sokağa da çıkmadı.' },
    { ad: 'Bütçe izin vermiyor', etki: { oy: { memur: -2.2 }, ger: 3, but: .2 }, yon: [.7, 0], sonuc: 'Dairelerde işler ağırlaştı. Bir imza üç hafta sürüyor.' }],
  gidis: { but: -.4, huk: -.4 },
  muhalefet: [
    { ad: 'Pazar filesini kürsüye getir', etki: { oy: { memur: 1.5 } }, sonuc: 'Bir kilo et, iki kilo domates, yarım maaş.' },
    { ad: 'Eşit ücret yasası öner', etki: { kay: -1, oy: { memur: 1.1, isci: .8 } }, yon: [-.5, 0], sonuc: 'Teklifin altına üç partiden imza geldi.' }] },
{ id: 'bakan_skandal', genel: 1, tekrar: 14, simge: 'gazete', kosul: S => iktidarda(S), ust: 'BAKANIN YEĞENİ ZENGİN OLDU', ad: 'İhalede kayırma iddiası',
  metin: 'Bir bakanınızın yakınına ihale verildiği belgelerle yayımlandı. Bakan "iftira" diyor, muhalefet gensoru hazırlığında, partiniz ikiye bölünmüş durumda.',
  secenek: [
    { ad: 'Bakanı görevden al', etki: { mer: -6, oy: { memur: 1 }, dem: 3 }, sonuc: 'Bakan kapıyı çarptı. Kanadı da peşinden kaş çattı.' },
    { ad: 'Bakanın arkasında dur', etki: { huk: -1.6, dem: -3, mer: 3 }, sonuc: 'Grup kenetlendi. Çarşıda ise herkes yeğeni konuşuyor.' },
    { ad: 'Dosyayı araştırma komisyonuna ver', etki: { kay: -2, huk: -.5 }, sonuc: 'Komisyon kuruldu, konu soğumaya bırakıldı.' }] },
{ id: 'ortak_kavga', genel: 1, tekrar: 8, simge: 'kabine', kosul: S => ortaklar(S).length > 0, ust: 'BAKANLAR KURULU\'NDA SESLER YÜKSELDİ', ad: 'Ortaklar atamada anlaşamıyor',
  metin: S => `Müsteşar ve genel müdür listesi iki aydır imzasız duruyor. ${ortaklar(S).map(kisa).join(', ')} kendi adamlarını istiyor. Sizin grubunuz da aynı koltukları.`,
  secenek: [
    { ad: 'Ortağın listesini imzala', etki: { ortak: 9, mer: -6, oy: { memur: -.5 } }, sonuc: 'Kararname Köşke gitti. Kendi il başkanlarınız telefonu kapattı.' },
    { ad: 'Kendi listende diren', etki: { ortak: -10, mer: 4 }, sonuc: 'Toplantı erken bitti. Kapıda ortak açıklama yapılmadı.' },
    { ad: 'Yarı yarıya böl', etki: { kay: -2, ortak: 2 }, sonuc: 'Her masada iki müdür, her müdürde iki kırtasiye defteri.' }] },
{ id: 'yumruk', genel: 1, tekrar: 12, simge: 'kursu', kosul: S => S.ger > 36, ust: 'MECLİS RİNGE DÖNDÜ', ad: 'Genel Kurulda yumruklaşma',
  metin: 'Gece oturumunda laf atmayla başlayan tartışma kavgaya dönüştü. Gözlükler kırıldı, bir vekil hastanede. Başkan oturumu kapattı, fotoğraflar bütün gazetelerde.',
  secenek: [
    { ad: 'Kendi vekillerini cezalandır', etki: { ger: -3, dem: 2, mer: -5, oy: { memur: .7 } }, sonuc: 'Vatandaş takdir etti, grup kırgın.' },
    { ad: 'Karşı tarafı suçla', etki: { ger: 4, mer: 4, il: { AP: -5, CHP: -5 } }, sonuc: 'Aynı gece aynı kavga televizyonda sürdü.' },
    { ad: 'Liderlerle ortak özür yayımla', etki: { kay: -1, ger: -5, il: { AP: 4, CHP: 4 } }, sonuc: 'Özür kısa, tesiri uzun oldu.' }] },
{ id: 'hava_kirliligi', genel: 1, tekrar: 12, simge: 'ev', kosul: S => [10, 11, 0, 1].includes(tarih(S.ay).ay), ust: 'ANKARA NEFES ALAMIYOR', ad: 'Başkentin üstünde kara duman',
  metin: 'Kalitesiz linyit bütün sobalarda yanıyor. Doktorlar çocukları sokağa çıkarmayın diyor. Kaliteli yakıt ithal etmek için döviz, doğal çözüm için zaman lazım.',
  iktidar: [
    { ad: 'Kaliteli yakıt ithal et', etki: { dov: -110, huk: .6, oy: { memur: 1 } }, sonuc: 'Bacalar biraz açıldı, kasa biraz kapandı.' },
    { ad: 'Kalorifer saatlerini kısıtla', etki: { oy: { memur: -1.2 }, dov: 20 }, sonuc: 'Başkent paltoyla oturuyor.' }],
  gidis: { huk: -.3 },
  muhalefet: [
    { ad: 'Maskeyle Meclise gel', etki: { oy: { memur: 1, genc: .5 } }, sonuc: 'Fotoğraf yurt dışında bile basıldı.' },
    { ad: 'Çevre planı öner', etki: { kay: -1, oy: { memur: 1.2 } }, sonuc: 'Mühendis odaları metne katkı verdi.' }] },
{ id: 'kar', genel: 1, tekrar: 13, simge: 'ev', kosul: S => [0, 1].includes(tarih(S.ay).ay), ust: 'BEŞ YÜZ KÖY YOLU KAPALI', ad: 'Doğu\'da kar yolları kapattı',
  metin: 'Haftalardır yağan kar köyleri dünyadan kopardı. Hastalar kızakla taşınıyor. Karayollarının araçları eski, mazot kıt.',
  iktidar: [
    { ad: 'Askerî araçları gönder', etki: { ord: 2, oy: { koylu: 1.2 }, dov: -30 }, sonuc: 'Paletli araçlar köylere un ve ilaç taşıdı.' },
    { ad: 'Valiler idare etsin', etki: { huk: -.9, oy: { koylu: -1 } }, sonuc: 'Valiler idare edemedi.' }],
  gidis: { huk: -.4 },
  muhalefet: [
    { ad: 'Kapalı köyleri tek tek say', etki: { oy: { koylu: 1 } }, sonuc: 'Liste bir saat sürdü. Kimse sözünüzü kesemedi.' },
    { ad: 'Yardım kampanyasına katıl', etki: { kay: -1, oy: { koylu: 1.3 }, ger: -1 }, sonuc: 'Battaniyeler trenle yola çıktı.' }] },
{ id: 'saldiri', genel: 1, tekrar: 15, simge: 'megafon', kosul: S => S.ger > 40, ust: 'KONVOYA TAŞLI SALDIRI', ad: 'Mitinginiz basıldı',
  metin: 'Bir ilçeye girerken konvoyunuz taşlandı. Camlar kırıldı, partililer yaralandı, polis geç geldi. Kalabalık hâlâ meydanda sizi bekliyor.',
  secenek: [
    { ad: 'Kürsüye çık ve konuş', etki: { oy: { koylu: .9, isci: .9, genc: .6 }, ger: 3 }, sonuc: 'Kırık camların arasından yürüyüp kürsüye çıktınız. Konuşma kısa, alkış uzundu.' },
    { ad: 'Mitingi iptal et, sükûnet iste', etki: { ger: -4, mer: -4, ord: 2 }, sonuc: 'Kavga büyümedi. Teşkilat ise geri çekilmeyi hazmedemedi.' },
    { ad: 'Kendi korumanı kur', etki: { ger: 6, mer: 4, dem: -2 }, sonuc: 'Gençler kol kola zincir oldu. Bu zincir ileride kimi çeker, bilinmez.' }] },
{ id: 'sizinti', genel: 1, tekrar: 13, simge: 'el', ust: 'KAPALI TOPLANTI GAZETEDE', ad: 'Parti içinden sızıntı',
  metin: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat)[0]; return `Yönetim kurulunda söylediğiniz sözler kelimesi kelimesine basıldı. Oklar ${h.ad} grubunu gösteriyor, ama kanıt yok.`; },
  secenek: [
    { ad: 'Sızdıranı bul, ihraç et', not: 'En kırgın kanat iyice küser, en sadık kanat kenetlenir.', etki: { kay: -1 }, yap: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat); h[0].sadakat = Math.max(0, h[0].sadakat - 12); h[2].sadakat = Math.min(100, h[2].sadakat + 6); }, sonuc: 'Bir isim gitti. Arkadaşları kaldı ve unutmadı.' },
    { ad: 'Sözlerin arkasında dur', etki: { oy: { memur: .6 }, mer: -3 }, sonuc: 'Dürüst bulundunuz. Toplantılar bundan sonra daha sessiz.' },
    { ad: 'Toplantıları daralt', etki: { mer: -5, kay: 2 }, sonuc: 'Kararlar artık üç kişiyle alınıyor.' }] },
{ id: 'karaborsa_sigara', genel: 1, tekrar: 15, simge: 'bavul', ust: 'TEZGÂH ALTI EKONOMİ', ad: 'Kaçakçılık aldı başını gitti',
  metin: 'Çakmaktan sigaraya, transistörlü radyodan ilaca kadar her şey kaçak geliyor. Hazine vergiyi, esnaf müşteriyi kaybediyor. Sınır illerinde ise bu iş geçim kapısı.',
  iktidar: [
    { ad: 'Sınırda büyük operasyon yap', etki: { but: .5, ger: 3, oy: { esnaf: 1.2, koylu: -.8 } }, yon: [.2, .3], sonuc: 'Depolar basıldı. Sınır köylerinde ocaklar söndü.' },
    { ad: 'İthalatı kısmen serbest bırak', etki: { dov: -90, enf: -.6, oy: { tuccar: 1, esnaf: .5 } }, yon: [.8, -.2], sonuc: 'Vitrine giren mal tezgâh altından çıktı.' }],
  gidis: { but: -.2 },
  muhalefet: [
    { ad: 'Sınır halkına iş iste', etki: { oy: { koylu: 1 } }, sonuc: 'Kilis\'ten Hakkâri\'ye telgraf yağdı.' },
    { ad: 'Büyük kaçakçıların adını sor', etki: { oy: { esnaf: 1, memur: .6 }, ger: 1 }, sonuc: 'O gece evinize isimsiz bir telefon geldi.' }] },
{ id: 'sendika_kavga', genel: 1, tekrar: 14, simge: 'yumruk', ust: 'İŞÇİ İKİYE BÖLÜNDÜ', ad: 'Türk-İş ile DİSK karşı karşıya',
  metin: 'Bir fabrikada yetki kavgası kapıda taşlı sopalı çatışmaya döndü. İki konfederasyon da sizden açık bir söz bekliyor.',
  secenek: [
    { ad: 'İşçi oylaması yapılsın', etki: { dem: 3, oy: { isci: 1, tuccar: -.7 }, kay: -1 }, yon: [-.6, -.3], sonuc: 'Sandık fabrikanın yemekhanesine kuruldu.' },
    { ad: 'Türk-İş\'e yakın dur', etki: { oy: { isci: .4, esnaf: .5, genc: -.6 } }, yon: [.3, .3], sonuc: 'Ankara\'dan teşekkür, İstanbul\'dan protesto geldi.' },
    { ad: 'DİSK\'i destekle', etki: { oy: { isci: 1.3, genc: 1, esnaf: -.9 }, ger: 2, ord: -2 }, yon: [-1, -.4], sonuc: 'Alkış sıcak, manşetler sertti.' }] },
{ id: 'faiz_borc', genel: 1, tekrar: 11, simge: 'para', kosul: S => S.dov < 1000, ust: 'ALACAKLILAR KAPIDA', ad: 'Dış borcun taksiti geldi',
  metin: S => `Kasada ${Math.round(S.dov)} milyon dolar var ve vadesi gelen taksit bunun önemli bir kısmı. Avrupalı bankalar bu defa ertelemeye yanaşmıyor.`,
  iktidar: [
    { ad: 'Taksiti öde', etki: { dov: -170, aet: 3, abd: 2 }, sonuc: 'İtibar kurtuldu. İlaç ithalatı bir ay bekleyecek.' },
    { ad: 'Yeni borçla kapat', etki: { dov: 60, dovA: -14, kay: -1 }, sonuc: 'Bu ayın taksiti ödendi, gelecek yılınki büyüdü.' },
    { ad: 'Ödemeyi durdur', etki: { aet: -8, abd: -6, dovA: -8, huk: .4 }, yon: [-.7, .2], sonuc: 'Alkışlayan çok, kredi veren yok.' }],
  gidis: { dov: -110 },
  muhalefet: [
    { ad: 'Borç defterini açıkla', etki: { oy: { memur: 1, tuccar: .6 }, huk: -.4 }, sonuc: 'Rakamlar tahtaya sığmadı.' },
    { ad: 'Yapıcı ol, yol göster', etki: { kay: 1, aet: 1 }, sonuc: 'Bankacılar partinizi arayıp bilgi aldı.' }] },
{ id: 'dolmuscu', genel: 1, tekrar: 20, simge: 'bavul', ust: 'DOLMUŞLAR KONTAK KAPATTI', ad: 'Kent işine yürüyerek gitti',
  metin: 'Lastik ve yakıt pahalanınca dolmuşçular bir günlüğüne çalışmama kararı aldı. Duraklar dolu, yollar boş. Dernek başkanı bütün partilere aynı mektubu yolladı.',
  secenek: [
    { ad: 'Dolmuşçunun yanına git', etki: { kay: -1, oy: { esnaf: 1.5 }, grup: { esnafk: 8 } }, sonuc: 'Ön koltukta bir tur attınız, para üstünü siz uzattınız.' },
    { ad: 'Durakta bekleyenlerle yürü', etki: { oy: { isci: .9, memur: .6, esnaf: -.6 } }, sonuc: 'Altı kilometre yürüdünüz. Fotoğrafçı ikinci kilometrede bıraktı.' },
    { ad: 'Toplu taşıma önerisi hazırlat', etki: { kay: -1, dem: 1, oy: { genc: .8 } }, yon: [-.4, -.2], sonuc: 'Dosyada bir metro haritası vardı. Bakanlar gülümsedi.' }] },
{ id: 'sel', genel: 1, tekrar: 24, simge: 'gemi', kosul: S => [5, 6, 7, 8].includes(tarih(S.ay).ay), ust: 'DERE YATAĞINDAN ÇIKTI', ad: 'Karadeniz\'de sel',
  metin: 'Gece başlayan yağmur sabaha köprüleri götürdü. Fındık bahçeleri su altında, birkaç köye yalnızca denizden ulaşılabiliyor.',
  iktidar: [
    { ad: 'Askerî birlik ve çadır gönder', etki: { but: -.3, ord: 2, oy: { koylu: 1.1 } }, sonuc: 'İlk ekmek helikopterle geldi.' },
    { ad: 'Çiftçi borçlarını ertele', etki: { but: -.5, oy: { koylu: 1.5 }, grup: { ziraat: 9 } }, sonuc: 'Banka memuru defteri kapattı, köylü bir nefes aldı.' },
    { ad: 'Yerinde inceleme heyeti yolla', etki: { kay: 1, oy: { koylu: -.9 } }, sonuc: 'Heyet geldi, ölçtü, döndü. Su hâlâ çekilmemişti.' }],
  gidis: { but: -.3 },
  muhalefet: [
    { ad: 'Bölgeye git, yardım topla', etki: { kay: -1, oy: { koylu: 1.3 } }, sonuc: 'Çamurlu çizmelerle çekilen fotoğraf bu defa poz değildi.' },
    { ad: 'Köprülerin hesabını sor', etki: { huk: -.5, oy: { memur: .7 } }, sonuc: 'Yıkılan üç köprünün müteahhidi aynı çıktı.' }] },
{ id: 'sansur', genel: 1, tekrar: 24, simge: 'plak', ust: 'MAKASLANAN FİLM', ad: 'Bir film sansür kurulunda kaldı',
  metin: 'Köyden kente göçü anlatan bir film gösterime çıkamadı. Yönetmen kesilen sahneleri gazetecilere anlattı, sinema kapısında kuyruk yine de oluştu.',
  secenek: [
    { ad: 'Sansürün kalkmasını savun', etki: { dem: 3, oy: { genc: 1.1, memur: .6, koylu: -.5 } }, yon: [-.3, -.8], sonuc: 'Yönetmen galaya çağırdı. Film eksik, salon tamdı.' },
    { ad: 'Aile değerlerini hatırlat', etki: { dem: -1, oy: { koylu: .9, esnaf: .7, genc: -.8 } }, yon: [.1, .9], sonuc: 'Film afişinin yanına sizin sözünüz de asıldı.' },
    { ad: 'Filmi izleyip yorum yapma', etki: { kay: 1 }, sonuc: 'Çıkışta "çok uzundu" dediniz. O da manşet oldu.' }] },
{ id: 'radyo_sarki', genel: 1, tekrar: 24, simge: 'plak', ust: 'RADYO ÇALMIYOR, MİNİBÜS ÇALIYOR', ad: 'Yasaklı şarkı dillerde',
  metin: 'Denetimden geçmeyen bir plak yüz binler sattı. Aydınlar "yozlaşma" diyor, gecekondu mahallesi sözleri ezbere biliyor. Gazeteciler sizin de fikrinizi soruyor.',
  secenek: [
    { ad: '"Halk ne dinliyorsa değerlidir" de', etki: { oy: { isci: 1.2, memur: -.7 } }, yon: [0, .2], sonuc: 'Ertesi gün minibüsün camına fotoğrafınız yapıştırıldı.' },
    { ad: 'Halk müziğine destek iste', etki: { kay: -1, oy: { koylu: 1, memur: .6 } }, sonuc: 'Derleme ekibi üç köyde yedi türkü buldu.' },
    { ad: 'Şarkıyı kendin mırıldan', etki: { kay: 1, oy: { genc: .6 }, mer: -2 }, sonuc: 'Sesiniz kötü çıktı, haber iyi.' }] },
{ id: 'ekmek_gram', genel: 1, tekrar: 16, simge: 'bugday', kosul: S => S.enf > 16, ust: 'EKMEK KÜÇÜLDÜ', ad: 'Fiyat aynı, gramaj eksik',
  metin: 'Fırıncılar un fiyatına dayanamadıklarını söyleyip ekmeğin gramajını düşürdü. Ev kadınları ekmeği teraziye koyup gazeteye götürdü.',
  secenek: [
    { ad: 'Teraziyi kürsüye taşı', etki: { kay: -1, oy: { isci: 1.3, memur: .8, esnaf: -.9 } }, sonuc: 'Kırk gram eksik çıktı. Meclis tutanağına geçti.' },
    { ad: 'Fırıncının hesabını da anlat', etki: { oy: { esnaf: 1.4, isci: -.6 } }, yon: [.4, .1], sonuc: 'Un, odun, yevmiye: kalem kalem okudunuz.' },
    { ad: 'İki tarafı aynı sofraya çağır', etki: { ger: -2, kay: -1, mer: 1 }, sonuc: 'Masaya gelen ekmek nedense tam gramajdı.' }] },
{ id: 'cay_kuyrugu', genel: 1, tekrar: 24, simge: 'bugday', kosul: S => [4, 5, 6, 7, 8].includes(tarih(S.ay).ay), ust: 'ÇAY DALINDA KARARIYOR', ad: 'Rize\'de alım yerinde kuyruk',
  metin: 'Fabrikalar yetişemiyor, toplanan yaş çay çuvalda bekliyor. Üretici "ya alın ya parasını verin" diyerek yolu kapattı.',
  secenek: [
    { ad: 'Kuyruktakilerle sabahla', etki: { kay: -1, oy: { koylu: 1.3 } }, sonuc: 'Sabaha kadar çay konuşuldu, çay içildi.' },
    { ad: 'Kooperatif fabrikası öner', etki: { oy: { koylu: .7, tuccar: -.8 }, grup: { ziraat: 9 } }, yon: [-.6, 0], sonuc: 'İlk ortaklık defteri o gün açıldı.' },
    { ad: 'Yolun açılmasını iste', etki: { ger: -2, ord: 2, oy: { koylu: -1, tuccar: .7 } }, sonuc: 'Yol açıldı. Çay yine çuvalda.' }] },
{ id: 'cezaevi', genel: 1, tekrar: 24, simge: 'yasa', ust: 'KOĞUŞTAN DUMAN YÜKSELDİ', ad: 'Cezaevinde isyan',
  metin: 'Kalabalık koğuşlarda yataklar ateşe verildi. Mahkûmlar doktor ve görüş hakkı istiyor, aileler kapıda bekliyor.',
  secenek: [
    { ad: 'Koşulların düzelmesini iste', etki: { dem: 3, ord: -2, oy: { genc: .8 } }, yon: [-.5, -.5], sonuc: 'Heyetinizin raporu iki sayfaydı, ikisi de rutubetten söz ediyordu.' },
    { ad: 'Düzenin sağlanmasını savun', etki: { ger: -3, dem: -2, ord: 3 }, yon: [.4, .5], sonuc: 'Koğuşlar dağıtıldı, talepler dosyaya kaldırıldı.' },
    { ad: 'Kapıdaki ailelerle konuş', etki: { kay: -1, dem: 1, oy: { koylu: .7, isci: .6 } }, sonuc: 'Her biri bir isim söyledi. Not defteriniz doldu.' }] },
{ id: 'kan_davasi', genel: 1, tekrar: 26, simge: 'el', ust: 'OTUZ YILLIK KAN DAVASI', ad: 'İki köy barışmak istiyor',
  metin: 'Nedenini kimsenin tam hatırlamadığı bir kavga yüzünden iki köy birbirinin yolunu kullanmıyor. Yaşlılar hakem olarak sizi istedi.',
  secenek: [
    { ad: 'Git, sofrayı sen kur', etki: { kay: -2, ger: -2, oy: { koylu: 1.9 } }, sonuc: 'Kazanlar kuruldu, iki muhtar aynı tabağa kaşık salladı.' },
    { ad: 'Yerel vekili gönder', etki: { mer: 3, oy: { koylu: .7 } }, sonuc: 'Vekil barıştırdı, hemşehrilik kazandırdı.' },
    { ad: '"Bu işe savcı bakar" de', etki: { dem: 1, kay: 1, oy: { koylu: -.6, memur: .6 } }, sonuc: 'Hukuken haklıydınız. Sofra kurulmadı.' }] },
{ id: 'cocuk_mektubu', genel: 1, tekrar: 30, simge: 'gazete', ust: 'İLKOKUL ÜÇÜNCÜ SINIFTAN', ad: 'Genel merkeze bir çocuk mektubu',
  metin: '"Sayın amca, okulumuzun sobası tütüyor, top da yok. Babam size oy vermemiş ama ben büyüyünce veririm." Mektup gazetelerin eline de geçti.',
  secenek: [
    { ad: 'Soba ve top gönder', etki: { kay: -1, oy: { koylu: .9, memur: .6 } }, sonuc: 'Topun üstüne imzanızı istediler.' },
    { ad: 'Mektubu Meclis\'te oku', etki: { huk: -.3, oy: { memur: 1.1 }, grup: { tobder: 7 } }, sonuc: 'Salon bir an sustu, sonra herkes birbirini suçladı.' },
    { ad: 'El yazınla cevap yaz', etki: { mer: 2, oy: { genc: .6 } }, sonuc: 'Mektubunuz sınıfın duvarına asıldı.' }] },
{ id: 'kiyi_arsasi', genel: 1, tekrar: 24, simge: 'ev', ust: 'PLAJA DUVAR ÖRÜLDÜ', ad: 'Kıyılar kimin?',
  metin: 'Ege\'de bir koy otel yapılmak üzere çevrildi. Balıkçı teknesini çekecek yer bulamıyor, ilçe ise gelecek turistin hesabını yapıyor.',
  secenek: [
    { ad: 'Kıyılar halkındır de', etki: { oy: { genc: 1, memur: .8, tuccar: -1.1 } }, yon: [-.8, -.1], sonuc: 'Duvarın önünde yüzme yarışı düzenlendi.' },
    { ad: 'Turizm yatırımını savun', etki: { oy: { tuccar: 1.5, esnaf: .8, genc: -.7 } }, yon: [.7, -.2], sonuc: 'Otelin maketi gösterildi. Havuzu denizden büyüktü.' },
    { ad: 'Balıkçıya iskele sözü al', etki: { kay: -1, oy: { esnaf: .7, koylu: .7 } }, sonuc: 'Otel sahibi iskeleyi yaptı, adını da üstüne yazdı.' }] },
{ id: 'radyo_oyunu', genel: 1, tekrar: 20, simge: 'televizyon', ust: 'TAKLİDİNİZİ YAPTILAR', ad: 'Kabarede başrol sizin',
  metin: 'Bir tiyatro topluluğu sizi sahneye taşıdı. Salon her gece dolu. Yürüyüşünüz, gözlüğünüz, en sevdiğiniz kelime: hepsi var.',
  secenek: [
    { ad: 'En ön sıradan bilet al', etki: { dem: 1, oy: { genc: .7, memur: .8 } }, sonuc: 'Oyuncu bir an dondu, sonra siz güldünüz, sonra bütün salon.' },
    { ad: 'Oyunun kaldırılmasını iste', etki: { dem: -4, oy: { memur: -.9 }, mer: 1 }, sonuc: 'Oyun kaldırıldı. Taklit bütün kahvelere yayıldı.' }] },

/* ---- siyasi mekanizma ---- */
{ id: 'butce', simge: 'para', ust: 'BÜTÇE MARATONU', ad: S => `${tarih(S.ay).yil} bütçesi Mecliste`,
  metin: S => iktidarda(S) ? 'Yılın en uzun görüşmeleri başladı. Bütçe reddedilirse hükûmet düşer. Önce hangi bütçeyi sunacağınıza karar verin, sonra oyları sayın.' : 'Hükûmetin bütçesi Genel Kurulda. Reddedilirse hükûmet düşer. Grubunuz ne yönde oy kullanacak?',
  iktidar: [
    { ad: 'Kalkınma bütçesi: yatırıma ağırlık ver', etki: { but: -1.8, buy: 1, enf: .6, huk: .8 }, yon: [-.7, .1], sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', yon: [-.7, .1], sahibi: 'oyuncu' }) },
    { ad: 'Denk bütçe: ne eksik ne fazla', etki: { but: .3 }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', yon: [.1, 0], sahibi: 'oyuncu' }) },
    { ad: 'Kemer sıkma: enflasyonu durdur', etki: { but: 2.2, buy: -.9, enf: -1.4, huk: -1 }, yon: [.8, 0], sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', yon: [.8, 0], sahibi: 'oyuncu' }) }],
  muhalefet: [
    { ad: 'Ret oyu ver', not: 'Oylamaya geçilir. İlişkilere etkisi yok.', etki: {}, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) },
    { ad: 'Kabul et, karşılığını al', not: 'Kabul oyu verirsiniz, hükûmet partileriyle ilişkiniz güçlenir.', etki: { kay: 2, mer: -3 }, sonuc: '', yap: (S, A) => { for (const p of S.hukumet.uyeler) S.iliski[p] = Math.min(100, S.iliski[p] + 7); A.oylamaBaslat(S, { tur: 'butce', sahibi: 'hukumet', tutum: 'evet' }); } }] },
{ id: 'gensoru_geldi', simge: 'kursu', ust: 'MUHALEFET SALDIRIYA GEÇTİ', ad: 'Hükûmet hakkında gensoru',
  metin: 'Muhalefet gensoru önergesini Meclis Başkanlığına verdi. Hükûmeti düşürmek için 226 oy gerekiyor. Kulislerde sayım başladı, herkesin elinde bir liste var.',
  secenek: [
    { ad: 'Kürsüye çık, icraatı anlat', not: 'Oylamaya geçilir.', etki: { oy: { memur: .4 } }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) },
    { ad: 'Ortaklara ek ödenek sözü ver', etki: { ortak: 10, but: -.7 }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) }] },
{ id: 'ortak_cekildi', simge: 'el', ust: 'KOALİSYON ÇATIRDIYOR', ad: 'Ortak hükûmetten çekiliyor',
  metin: S => `${PARTILER[S.bayrak.kacan].ad} "verilen sözler tutulmadı" diyerek bakanlarını çekeceğini duyurdu. ${iktidarSandalye(S) - S.sandalye[S.bayrak.kacan]} vekille kalan bir hükûmet ne kadar yaşar?`,
  secenek: [
    { ad: 'Son bir yemekle gönlünü al', not: 'Ortak hükûmette kalır.', etki: { kay: -4 }, sonuc: 'Gece yarısı biten yemekte ortaklık bir kez daha kurtuldu.', yap: S => { S.hukumet.sadakat[S.bayrak.kacan] = 48; } },
    { ad: 'Bırak gitsin, azınlıkla sürdür', not: 'Ortağınız ayrılır, yeniden güven oylaması yapılır.', goster: S => S.hukumet.basbakan !== S.bayrak.kacan, etki: { mer: 2 }, sonuc: 'Boşalan koltuklar doldu. Meclis hükûmete yeniden güven oylaması yapacak.', yap: (S, A) => {
      const h = structuredClone(S.hukumet), p = S.bayrak.kacan; h.uyeler = h.uyeler.filter(x => x !== p); delete h.sadakat[p]; for (const b in h.bakanlik) if (h.bakanlik[b] === p) h.bakanlik[b] = S.parti;
      S.iliski[p] = Math.max(0, S.iliski[p] - 10); h.ad = h.ad.replace(' (azınlık)', '') + ' (azınlık)'; A.hukumetDussun(S); A.oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: h }); } },
    { ad: 'İstifayı sun', not: 'Hükûmet düşer, görev önce yeniden size verilir.', etki: {}, sonuc: 'Köşke çıkıp istifanızı verdiniz. Hükûmet yeni kabineye kadar vekâleten görevde.', yap: (S, A) => { S.iliski[S.bayrak.kacan] = Math.max(0, S.iliski[S.bayrak.kacan] - 5); A.haber(S, `${S.hukumet.ad} istifa etti.`, 'kotu'); A.hukumetDussun(S, 'istifa'); } }] },
{ id: 'hukumet_dustu', simge: 'kursu', ust: 'KABİNE DAĞILDI', ad: 'Hükûmet istifa etti',
  metin: 'Ortaklardan birinin çekilmesiyle kabine çöktü. Cumhurbaşkanı Korutürk parti liderlerini Çankaya\'ya çağırıyor. Yeni bir hükûmet için kapı aralandı.',
  secenek: [
    { ad: 'Hazırız, görev isteriz', etki: { kay: 2, mer: 3 }, sonuc: 'Çankaya yokuşunu ağır ağır çıktınız. Artık masada siz de varsınız.' },
    { ad: 'Hatalarını millete anlat', etki: { oy: { memur: .7, koylu: .7, esnaf: .7 } }, sonuc: 'Düşenin dostu olmazmış, meydanda bunu bir kez daha gördünüz.' }] },
{ id: 'ortaklik_teklifi', simge: 'kabine', ust: 'KAPI ÇALINDI', ad: S => `${PARTILER[S.bayrak.ortaklik.basbakan].lider} sizi ortaklığa çağırıyor`,
  metin: S => { const k = S.bayrak.ortaklik, b = BAKANLIKLAR.filter(x => k.bakanlik[x.id] === S.parti).map(x => x.ad), o = k.uyeler.filter(p => p !== S.parti && p !== k.basbakan);
    return `Hükûmeti kurmakla görevli ${PARTILER[k.basbakan].ad} kabine listesiyle genel merkezinize geldi. Başbakanlık onlarda kalıyor. ${o.length ? `Masada ${o.map(kisa).join(' ve ')} de var. ` : ''}Size önerilen bakanlıklar: ${b.join(', ')}.${k.protokol.length ? ` Protokol: ${k.protokol.map(id => YASA[id].ad).join('; ')}.` : ''}`; },
  secenek: [
    { ad: 'Teklifi kabul et', not: S => { const t = partiTepkisi(S, S.bayrak.ortaklik); return `Güvenoylamasına geçilir. Aceleye gelen ortaklıkta güven düşük başlar. Hükûmet kurulursa parti birliğiniz ${t < -8 ? 'çok zarar görür' : t < 0 ? 'zarar görür' : 'güçlenir'}.`; }, etki: {}, sonuc: '', yap: (S, A) => A.ortaklikKabul(S) },
    { ad: 'Şartları pazarlık et', not: 'Görüşme masası bu listeyle açılır. Bakanlıkları ve protokolü değiştirebilirsiniz.', etki: {}, sonuc: '', yap: (S, A) => A.ortaklikPazarlik(S) },
    { ad: 'Teklifi geri çevir', not: 'Görevli partiyle ilişkiniz zayıflar.', etki: { mer: 2 }, sonuc: 'Heyeti kapıya kadar uğurladınız. Görev hâlâ onlarda, sayı arayışı sürüyor.', yap: S => { const p = S.bayrak.ortaklik.basbakan; S.iliski[p] = Math.max(0, S.iliski[p] - 5); S.bayrak.ortaklik = null; } }] },
{ id: 'rakip_hukumet', simge: 'kabine', ust: 'KABİNE LİSTESİ KÖŞKTE', ad: S => `${S.bayrak.aday.ad} güvenoyu istiyor`,
  metin: S => `${S.bayrak.aday.uyeler.map(kisa).join(', ')} anlaştı ve kabine listesini Cumhurbaşkanına sundu. Hükûmetin geleceği Meclisteki dağılıma bağlı. Sizin grubunuz ne yapacak?`,
  secenek: [
    { ad: 'Ret oyu ver', not: 'Oylamaya geçilir. İlişkilere etkisi yok.', etki: {}, sonuc: '', yap: (S, A) => { const h = S.bayrak.aday; S.bayrak.aday = null; A.oylamaBaslat(S, { tur: 'guven', sahibi: 'hukumet', hukumet: h, tutum: 'hayir', hedef: -1 }); } },
    { ad: 'Dışarıdan destekle', not: 'Kabul oyu verirsiniz, kurulan hükûmetin partileriyle ilişkiniz çok güçlenir.', etki: { kay: 3, mer: -5 }, sonuc: '', yap: (S, A) => { const h = S.bayrak.aday; S.bayrak.aday = null; for (const p of h.uyeler) S.iliski[p] = Math.min(100, S.iliski[p] + 12); A.oylamaBaslat(S, { tur: 'guven', sahibi: 'hukumet', hukumet: h, tutum: 'evet' }); } }] },
{ id: 'hukumet_tasarisi', simge: 'yasa', ust: 'GENEL KURULDA YOKLAMA', ad: S => YASA[S.bayrak.tasari].ad,
  metin: S => `Hükûmet yeni bir tasarı getirdi. ${YASA[S.bayrak.tasari].metin} Grup yöneticileri sizden talimat bekliyor.`,
  secenek: [
    { ad: 'Destekle', not: 'Kabul oyu verirsiniz, hükûmet partileriyle ilişkiniz biraz güçlenir.', etki: {}, sonuc: '', yap: (S, A) => { for (const p of S.hukumet.uyeler) S.iliski[p] = Math.min(100, S.iliski[p] + 4); A.oylamaBaslat(S, { tur: 'yasa', id: S.bayrak.tasari, sahibi: 'hukumet', tutum: 'evet' }); } },
    { ad: 'Karşı çık', not: 'Ret oyu verirsiniz.', etki: {}, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'yasa', id: S.bayrak.tasari, sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) }] },
{ id: 'meclis_hareketi', simge: 'kursu', ust: S => ({ yeni: 'YENİ PARTİ KURULDU', kopma: 'TOPLU İSTİFA', donus: 'BABA OCAĞINA DÖNDÜLER', birlesme: 'İKİ TABELA BİR ÇATI' }[S.bayrak.hareket.tur]),
  ad: S => { const h = S.bayrak.hareket; return { yeni: `${h.n} vekil koptu, ${kisa(h.hedef)} doğdu`, kopma: `${h.n} vekil ${kisa(h.hedef)} sıralarında`, donus: `${h.n} vekil ${kisa(h.hedef)} çatısına döndü`, birlesme: `${kisa(h.ana)} ile ${kisa(h.hedef)} birleşti` }[h.tur]; },
  metin: S => { const h = S.bayrak.hareket, a = PARTILER[h.ana].ad, b = PARTILER[h.hedef].ad; return ({ yeni: `Sabah istifa dilekçeleri verildi, akşam yeni tabela asıldı. ${a} grubundan ${h.n} vekil ${b} adıyla kendi yolunu çizdi.`, kopma: `${a} grubundan ${h.n} vekil aynı gün istifa etti ve ${b} rozetini taktı.`, donus: `${a} sıralarındaki ${h.n} vekil eski yuvasına döndü. ${b} genel merkezinde tatlı dağıtıldı.`, birlesme: `${a} kendini feshetti, ${h.n} vekili ${b} grubuna katıldı.` }[h.tur]) + ` Meclisteki hesap değişti: ${kisa(h.hedef)} artık ${S.sandalye[h.hedef]} vekil.`; },
  secenek: [
    { ad: 'Tebrik telgrafı çek', not: 'Vekilleri alan partiyle ilişkiniz güçlenir.', etki: { kay: -1 }, yap: S => { const p = S.bayrak.hareket?.hedef; if (p && p !== S.parti) S.iliski[p] = Math.min(100, S.iliski[p] + 9); }, sonuc: 'Telgraf ilk okunanlar arasındaydı. Karşı tarafta bir dost kazandınız.' },
    { ad: '"Vekil pazarı" diye eleştir', not: 'Vekilleri alan partiyle ilişkiniz bozulur.', etki: { dem: 1, oy: { memur: .5 } }, yap: S => { const p = S.bayrak.hareket?.hedef; if (p && p !== S.parti) S.iliski[p] = Math.max(0, S.iliski[p] - 7); }, sonuc: 'Sözünüz manşet oldu, transfer olanlar bozuldu.' },
    { ad: 'Yeni sayıları not et, bekle', etki: { mer: 1 }, sonuc: 'Grup başkanvekiliniz tahtadaki rakamları silip yeniden yazdı.' }] },
{ id: 'vekil_katildi', simge: 'kurdele', ust: 'GENEL MERKEZDE BAYRAM HAVASI', ad: S => `${S.bayrak.hareket.n} vekil partinize katıldı`,
  metin: S => { const h = S.bayrak.hareket; return `${PARTILER[h.ana].ad} sıralarındaki ${h.n} vekil bu sabah kapınızdan girdi. Merdivenlerde alkış, içeride tatlı tepsileri var. Grubunuz artık ${S.sandalye[S.parti]} vekil. Eski partililer seviniyor, ama bazıları şimdiden kendi sırasını hesaplıyor.`; },
  secenek: [
    { ad: 'Rozetlerini törenle tak', not: 'Ayrıldıkları partiyle ilişkiniz bozulur.', etki: { mer: 2, oy: { koylu: .9, esnaf: .7 } }, yap: S => { const p = S.bayrak.hareket?.ana; if (p && p !== S.parti) S.iliski[p] = Math.max(0, S.iliski[p] - 8); }, sonuc: 'Salon ayağa kalktı. Fotoğraf ertesi gün bütün gazetelerin ilk sayfasındaydı.' },
    { ad: 'Yeni gelenlere yönetimde yer aç', etki: { kay: 2, mer: -4, huz: 2 }, sonuc: 'Yanlarında kendi teşkilatlarını da getirdiler. Yerini veren birkaç eski isim toplantıdan erken çıktı.' },
    { ad: 'Aile yemeği ver, eskiyle yeniyi kaynaştır', etki: { kay: -1, mer: 6, huz: -4 }, sonuc: 'Aynı masaya oturanlar gecenin sonunda aynı şarkıyı söylüyordu.' }] },
{ id: 'kanat_kopuyor', simge: 'kursu', ust: 'PARTİ BÖLÜNÜYOR MU?', ad: 'Bir kanat topluca ayrılmaya hazırlanıyor',
  metin: S => { const b = S.bloklar.find(x => x.id === S.bayrak.kanat), d = kanatDerdi(S, b)[0]; return `${b.ad} grubundaki ${b.n} vekil otelde toplandı, masada kuruluş dilekçesi var.${d ? ` "${d.ad} elden gidiyor, siz seyrediyorsunuz" diyorlar.` : ''} Hemen bir şey yapmazsanız ayrı bir parti kuracaklar.`; },
  secenek: S => { const b = S.bloklar.find(x => x.id === S.bayrak.kanat), d = b && kanatDerdi(S, b)[0]; return [
    { ad: d ? `İstediklerini ver: ${d.ad} için söz ver` : 'İstediklerini ver', not: 'Kanat partide kalır. Derdi sürerse birkaç ay sonra yine toplanır.', etki: { kay: -3, mer: -2, huz: -8, ...soz(d, 1) }, yap: S => { const b = S.bloklar.find(x => x.id === S.bayrak.kanat); if (b) b.sadakat = Math.min(100, b.sadakat + 26); }, sonuc: 'Dilekçe yırtıldı, listelerde birkaç isim değişti.' },
    { ad: 'Tek tek konuş, bir kısmını tut', not: 'Kanadın bir bölümü ayrılır.', etki: { kay: -1 }, sonuc: '', yap: (S, A) => kanatKop(S, A, .4) },
    { ad: '"Giden gitsin" de', not: 'Kanadın büyük bölümü ayrılır, kalanlar kenetlenir.', etki: { mer: 5 }, sonuc: '', yap: (S, A) => kanatKop(S, A, .85) }]; } },
{ id: 'acik_mektup', simge: 'gazete', ust: 'İMZALAR TOPLANDI', ad: 'Kanattan açık mektup',
  metin: S => { const b = S.bloklar.find(x => x.id === S.bayrak.mektup), d = kanatDerdi(S, b)[0]; return `${b.ad} grubu gazetelere imzalı bir mektup verdi: "${d ? `${d.ad} bizden uzaklaşıyor` : 'Parti yönetimi kimseyi dinlemiyor'}, genel merkez susuyor." Parti içinde herkes cevabınızı bekliyor.`; },
  secenek: S => { const b = S.bloklar.find(x => x.id === S.bayrak.mektup), d = b && kanatDerdi(S, b)[0]; return [
    { ad: 'Mektubu grupta tartış', etki: { kay: -1, huz: -9 }, ek: b ? [[b.ad, 8]] : [], yap: S => { const b = S.bloklar.find(x => x.id === S.bayrak.mektup); if (b) b.sadakat = Math.min(100, b.sadakat + 8); }, sonuc: 'Kapalı toplantı gece yarısını geçti. Herkes içini döktü.' },
    { ad: d ? `${d.ad} için adım at` : 'Yönetimde yer aç', etki: { kay: -2, huz: -4, ...soz(d, .7) }, sonuc: 'Söz verildi. Şimdi tutulup tutulmayacağına bakacaklar.' },
    { ad: 'Cevap verme', etki: { kay: 1, huz: 6 }, sonuc: 'Sessizliğiniz de manşet oldu.' }]; } },
{ id: 'rozet_birakan', simge: 'el', ust: 'ROZETİNİ BIRAKTI', ad: S => `${S.bayrak.rozet.n} vekil partiden ayrıldı`,
  metin: S => { const g = S.bayrak.rozet; return `İstifa dilekçesi kısa: "Bu parti artık bizi seçen insanları duymuyor." ${g.hedef === 'BGS' ? 'Gidenler bağımsız sıralara oturdu.' : `Gidenler ${PARTILER[g.hedef].ad} rozetini taktı.`} Koridorlarda sıradaki kim diye soruluyor.`; },
  secenek: [
    { ad: 'Kalanlarla tek tek görüş', etki: { kay: -2, huz: -9 }, sonuc: 'Çaylar soğudu, listeler yeniden yapıldı.' },
    { ad: 'Gidenlerin arkasından konuş', etki: { mer: 4, huz: 4 }, sonuc: 'Alkışlayan da oldu, sırasını bekleyen de.' },
    { ad: 'Teşkilata yeni yüzler al', etki: { mer: -3, huz: -4, oy: { genc: .8 } }, sonuc: 'Yeni isimler hevesli, eskiler kırgın.' }] },
{ id: 'cozulme', simge: 'kursu', ust: 'PARTİ DAĞILIYOR', ad: 'Huzursuzluk dayanılmaz halde',
  metin: 'İl örgütleri genel merkezin telefonlarına çıkmıyor, grup toplantısı yarıda kesildi, iki kanat ayrı ayrı basın toplantısı hazırlıyor. Bugün vereceğiniz karar partinin yarınını belirleyecek.',
  secenek: [
    { ad: 'Olağanüstü kurultay topla', not: 'Huzursuzluk hızla diner, küçük bir grup yine de ayrılır.', etki: { kay: -2, huz: -35, mer: 14 }, yap: S => { ayril(S, Math.ceil(S.sandalye[S.parti] * .05), 'BGS'); }, sonuc: 'Kürsüde sabaha kadar konuşuldu. Yönetim güvenoyu aldı, küskünlerin bir kısmı salonu terk etti.' },
    { ad: 'Küskün çevrelere tek tek söz ver', etki: { kay: -4, huz: -20, grup: { turkis: 7, disk: 7, tusiad: 7, esnafk: 7, ziraat: 7, tobder: 7, ogrenci: 7 } }, sonuc: 'Aynı hafta yedi kapı çaldınız. Her birinden bir randevu, bir de liste çıktı.' },
    { ad: '"Gemiyi terk eden etsin" de', not: 'En kırgın iki kanadın büyük bölümü ayrılır.', etki: { mer: 6, huz: -15 }, sonuc: '', yap: (S, A) => {
      const l = oyuncuHizipleri(S).filter(b => !b.id.endsWith('merkez') && b.n).sort((a, b) => a.sadakat - b.sadakat).slice(0, 2), once = S.sandalye[S.parti];
      for (const b of l) { S.bayrak.kanat = b.id; kanatKop(S, A, .6); }
      S.ekran = { tur: 'sonuc', baslik: 'Parti bölündü', metin: `${once - S.sandalye[S.parti]} vekil ayrıldı. Grubunuz ${S.sandalye[S.parti]} vekile indi.` }; } }] },
{ id: 'eylem_turkis', simge: 'fabrika', ust: 'ŞALTERLER İNİYOR', ad: 'Türk-İş\'ten genel grev uyarısı',
  metin: 'Konfederasyon yönetimi yıllardır ilk kez bu kadar sert konuşuyor. "Bizi arayan soran yok" diyorlar. Fabrikalarda grev oylamaları başladı.',
  iktidar: [
    { ad: 'Ücret zammını kabul et', etki: { but: -.6, enf: .8, huz: -3, grup: { turkis: 20 }, oy: { tuccar: -.6 } }, sonuc: 'İmzalar atıldı, şalterler yerinde kaldı.' },
    { ad: 'Masaya otur, pazarlık et', etki: { kay: -2, grup: { turkis: 11 } }, sonuc: 'Görüşme uzun sürdü. Grev ertelendi, dosya kapanmadı.' },
    { ad: 'Grevi ertelet', etki: { ger: 3, huz: 3, grup: { turkis: -7, tusiad: 6 } }, yon: [.5, .2], sonuc: 'Kararname yayımlandı. Konfederasyon "unutmayız" dedi.' }],
  muhalefet: [
    { ad: 'Grev çadırını ziyaret et', etki: { kay: -1, ger: 2, grup: { turkis: 18, tusiad: -6 } }, sonuc: 'Çadırda çay içtiniz. İşçiler sizi ayakta karşıladı.' },
    { ad: 'Yönetimi genel merkeze çağır', etki: { kay: -1, grup: { turkis: 10 } }, sonuc: 'Dosyalar masaya kondu, not alındı.' },
    { ad: 'Uzaktan izle', etki: { kay: 1, huz: 3, grup: { turkis: -5 } }, sonuc: 'Grev sizsiz konuşuldu.' }] },
{ id: 'eylem_disk', simge: 'yumruk', ust: 'MEYDANLAR DOLUYOR', ad: 'DİSK sokağa çıkıyor',
  metin: 'Konfederasyon büyük şehirlerde iş bırakma ve yürüyüş kararı aldı. Pankartların bir kısmı doğrudan sizin partinizi hedef alıyor.',
  iktidar: [
    { ad: 'Sendika yasasında güvence ver', etki: { ord: -2, huz: -3, grup: { disk: 20, tusiad: -9 }, oy: { isci: .8 } }, yon: [-.8, -.2], sonuc: 'Yürüyüş kutlamaya döndü. İş dünyası telefona sarıldı.' },
    { ad: 'Heyetlerini kabul et', etki: { kay: -2, grup: { disk: 11 } }, sonuc: 'Görüşme sert başladı, yumuşak bitti.' },
    { ad: 'Polise talimat ver', etki: { ger: 5, dem: -3, ord: 2, huz: 3, grup: { disk: -8 } }, yon: [.4, .3], sonuc: 'Meydan boşaltıldı. Fotoğraflar kaldı.' }],
  muhalefet: [
    { ad: 'Yürüyüşte en önde yürü', etki: { ger: 3, ord: -2, grup: { disk: 20, tusiad: -7, turkis: -4 } }, sonuc: 'Kortejin başında görüldünüz.' },
    { ad: 'Dayanışma mesajı yolla', etki: { grup: { disk: 9 } }, sonuc: 'Mesaj kürsüden okundu, alkış orta karar.' },
    { ad: 'Sokağa karşı olduğunu söyle', etki: { huz: 3, grup: { disk: -7, tusiad: 6 } }, sonuc: 'Ilımlılar rahatladı, işçiler yuhaladı.' }] },
{ id: 'eylem_tusiad', simge: 'gazete', ust: 'SANAYİCİDEN İLAN', ad: 'İş dünyası gazete ilanı verdi',
  metin: 'Büyük sanayiciler yarım sayfalık ilanlarla yönetimlere sesleniyor: yatırım duruyor, döviz bulunmuyor, kimse kendilerine bir şey sormuyor. İlanın bir paragrafı açıkça sizin partinize.',
  iktidar: [
    { ad: 'İstişare kurulu topla', etki: { kay: -2, huz: -2, grup: { tusiad: 17, disk: -6 } }, sonuc: 'Masada rakamlar konuştu. İlanın devamı gelmedi.' },
    { ad: 'Yatırım teşviki açıkla', etki: { but: -.8, buy: .3, grup: { tusiad: 20 }, oy: { isci: -.7 } }, yon: [.6, 0], sonuc: 'Odalar teşekkür ilanı verdi.' },
    { ad: 'İlana sert cevap ver', etki: { huz: 2, grup: { tusiad: -8, disk: 8 }, oy: { isci: .7 } }, sonuc: 'Meydan alkışladı, kasalar kapandı.' }],
  muhalefet: [
    { ad: 'Sanayicilerle yemek ye', etki: { kay: -1, grup: { tusiad: 17, disk: -7 } }, sonuc: 'Menü sade, liste uzundu.' },
    { ad: 'Ekonomi programını gönder', etki: { kay: -2, grup: { tusiad: 11 } }, sonuc: 'Dosya okundu, birkaç soru geri geldi.' },
    { ad: 'İlanı alaya al', etki: { grup: { tusiad: -8, disk: 7 }, oy: { isci: .7 } }, sonuc: 'Espriniz tuttu. Bağışçılar pek gülmedi.' }] },
{ id: 'eylem_esnafk', simge: 'para', ust: 'KEPENKLER İNDİ', ad: 'Esnaf kepenk kapatıyor',
  metin: 'Çarşılar öğle vakti karanlık. Odalar "kredi yok, mal yok, bizi düşünen de yok" diyor. Camlara asılan kâğıtlarda partinizin adı geçiyor.',
  iktidar: [
    { ad: 'Halk Bankası kredisini artır', etki: { but: -.6, enf: .4, huz: -3, grup: { esnafk: 21 } }, sonuc: 'Kepenkler açıldı, banka önünde sıra oluştu.' },
    { ad: 'Oda başkanlarını dinle', etki: { kay: -2, grup: { esnafk: 11 } }, sonuc: 'Üç saat dert dinlediniz.' },
    { ad: 'Kepenk kapatana ceza kes', etki: { ger: 4, dem: -2, huz: 3, grup: { esnafk: -9 } }, sonuc: 'Dükkânlar açıldı, yüzler kapandı.' }],
  muhalefet: [
    { ad: 'Çarşıyı dükkân dükkân gez', etki: { kay: -2, grup: { esnafk: 19 } }, sonuc: 'Her tezgâhta aynı hesap defteri açıldı.' },
    { ad: 'Kredi sözü ver', etki: { grup: { esnafk: 10, tusiad: -4 } }, sonuc: 'Söz güzel, odalar tarih sordu.' },
    { ad: '"Hükûmete sorun" de', etki: { huz: 3, grup: { esnafk: -6 } }, sonuc: 'Esnaf sordu: "Siz ne yapacaksınız?"' }] },
{ id: 'eylem_ziraat', simge: 'bugday', ust: 'TRAKTÖRLER YOLDA', ad: 'Üretici yürüyüşe geçti',
  metin: 'Ziraat Odaları il merkezlerine yürüyor. Gübre pahalı, taban fiyatı geç, partiniz ortada yok. Traktör konvoyu kilometrelerce uzuyor.',
  iktidar: [
    { ad: 'Taban fiyatını yükselt', etki: { but: -.8, enf: .6, huz: -3, grup: { ziraat: 21 } }, sonuc: 'Konvoy davulla geri döndü.' },
    { ad: 'Heyeti Ankara\'da ağırla', etki: { kay: -2, grup: { ziraat: 11 } }, sonuc: 'Dosyalar bırakıldı, hasada kadar süre verildi.' },
    { ad: 'Jandarmayla yolu kapat', etki: { ger: 4, dem: -2, huz: 3, grup: { ziraat: -9 } }, sonuc: 'Traktörler tarlaya döndü. Öfke sandığı bekliyor.' }],
  muhalefet: [
    { ad: 'Konvoyun başına geç', etki: { kay: -1, ger: 2, grup: { ziraat: 19 } }, sonuc: 'Traktörün üstünden konuştunuz.' },
    { ad: 'Köylere heyet yolla', etki: { kay: -2, grup: { ziraat: 13 }, oy: { koylu: .5 } }, sonuc: 'Heyet on köy dolaştı, on defter doldu.' },
    { ad: 'Seçim vaadiyle geçiştir', etki: { grup: { ziraat: -5 }, huz: 2 }, sonuc: 'Köylü bu cümleyi daha önce duymuştu.' }] },
{ id: 'eylem_tobder', simge: 'kitap', ust: 'DERSLER BOŞ', ad: 'Öğretmen ve memurlar boykotta',
  metin: 'Dernekler iş yavaşlatma kararı aldı. Okullarda dersler boş, dairelerde evrak bekliyor. Bildiride "bizi unutan partiler" diye bir bölüm var.',
  iktidar: [
    { ad: 'Özlük haklarını düzelt', etki: { but: -.7, huz: -3, grup: { tobder: 20 }, oy: { memur: .5 } }, sonuc: 'Kararname bayram havasıyla karşılandı.' },
    { ad: 'Temsilcileriyle görüş', etki: { kay: -2, grup: { tobder: 11 } }, sonuc: 'Boykot askıya alındı.' },
    { ad: 'Sürgün ve soruşturma aç', etki: { dem: -5, ger: 3, huz: 3, grup: { tobder: -9, esnafk: 5 } }, yon: [.3, .6], sonuc: 'Tayin listeleri uzadı.' }],
  muhalefet: [
    { ad: 'Boykota destek ver', etki: { ger: 2, ord: -2, grup: { tobder: 18, esnafk: -5 } }, sonuc: 'Öğretmen odalarında adınız iyi anıldı.' },
    { ad: 'Dernek yönetimini ziyaret et', etki: { kay: -2, grup: { tobder: 13 } }, sonuc: 'Uzun bir dinleme, kısa bir açıklama.' },
    { ad: '"Devlet memuru boykot yapmaz" de', etki: { huz: 3, grup: { tobder: -7, esnafk: 6 }, oy: { esnaf: .6 } }, sonuc: 'Çarşı hak verdi, okullar küstü.' }] },
{ id: 'eylem_ogrenci', simge: 'megafon', ust: 'KAMPÜSTE BOYKOT', ad: 'Gençlik dernekleri boykot ilan etti',
  metin: 'Fakülte kapılarında nöbet var. Yurt, burs ve can güvenliği isteyen gençler partinizin il binası önünde de toplanmaya başladı.',
  iktidar: [
    { ad: 'Burs ve yurt ödeneği çıkar', etki: { but: -.5, ger: -3, huz: -2, grup: { ogrenci: 20 } }, sonuc: 'Kampüste dersler yeniden başladı.' },
    { ad: 'Temsilcileriyle görüş', etki: { kay: -2, grup: { ogrenci: 11 } }, sonuc: 'Gençler sert konuştu, siz sabırla dinlediniz.' },
    { ad: 'Kampüse polis sok', etki: { ger: 6, dem: -4, ord: 2, huz: 3, grup: { ogrenci: -10, esnafk: 5 } }, sonuc: 'Kapılar açıldı, yaralar açık kaldı.' }],
  muhalefet: [
    { ad: 'Fakülteye git, konuş', etki: { kay: -1, ger: 2, grup: { ogrenci: 19, esnafk: -4 } }, sonuc: 'Amfi doluydu, sorular keskindi.' },
    { ad: 'Parti gençlik kollarını yolla', etki: { kay: -2, grup: { ogrenci: 11 } }, sonuc: 'Gençler gençlerle konuştu.' },
    { ad: 'Derslere dönün çağrısı yap', etki: { ger: -2, huz: 3, grup: { ogrenci: -7, esnafk: 5 } }, sonuc: 'Aileler memnun, amfiler değil.' }] },
{ id: 'parti_isyani', simge: 'kursu', ust: 'GRUPTA KAZAN KAYNIYOR', ad: 'Partide istifa tehdidi',
  metin: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat)[0]; return `${h.ad} grubu ayrı toplandı. Yönetim değişmezse partiden kopacaklarını söylüyorlar. Gazeteciler kapıda bekliyor.`; },
  secenek: [
    { ad: 'Özür dile, yönetime al', etki: { kay: -2, mer: 9 }, sonuc: '', yap: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat)[0]; h.sadakat += 14; S.ekran = { tur: 'sonuc', baslik: 'Kopuş önlendi', metin: 'Bir gece süren pazarlığın sonunda isyancılar yönetim kuruluna girdi.', etki: { kay: -2, mer: 9 } }; } },
    { ad: 'Disipline ver', not: 'Vekillerinizin yaklaşık yirmide biri ayrılır, kalanlar kenetlenir.', etki: { kay: 1 }, sonuc: '', yap: (S, A) => { const n = A.vekilTasi(S, S.parti, 'BGS', Math.max(1, Math.round(S.sandalye[S.parti] * .05))); oyuncuHizipleri(S).forEach(b => b.sadakat = Math.min(100, b.sadakat + 12)); S.ekran = { tur: 'sonuc', baslik: 'İpler koptu', metin: `${n} vekil istifa edip bağımsız sıralara geçti. Kalanlar daha sessiz.`, etki: { kay: 1 } }; } }] },
{ id: 'ordu_uyarisi', simge: 'kalkan', ust: 'KIŞLADAN GELEN SES', ad: 'Komutanlardan mektup',
  metin: 'Kuvvet komutanları Cumhurbaşkanına bir mektup verdi. Metin kısa, anlamı uzun: "Kardeş kavgası durmazsa Silahlı Kuvvetler görevini yapacaktır." 12 Mart\'ın hatırası henüz taze.',
  iktidar: [
    { ad: 'Partileri ortak masaya çağır', etki: { ord: 13, ger: -4, kay: -2, il: { AP: 4, CHP: 4 } }, sonuc: 'Bütün liderler aynı fotoğrafta. Tehlike şimdilik geçti.' },
    { ad: 'Sıkıyönetimi genişlet', etki: { ord: 17, dem: -11, ger: -9 }, yon: [.5, .4], sonuc: 'Komutanlar istediklerinin yarısını aldı.' },
    { ad: 'Sivil irade üstündür de', etki: { ord: -5, dem: 7, oy: { genc: 1.2, memur: .8 } }, yon: [-.6, -.3], sonuc: 'Cesur bir cümle. Ankara geceyi ışıklar açık geçirdi.' }],
  gidis: { ord: 6, dem: -4 },
  muhalefet: [
    { ad: 'Demokrasiden yana tavır al', etki: { dem: 6, ord: -2, oy: { genc: 1, memur: .6 } }, sonuc: 'Tutanaklara altın harflerle geçti.' },
    { ad: 'Millî mutabakat öner', etki: { ord: 9, ger: -5, kay: -1, il: { AP: 4, CHP: 4, CGP: 4 } }, sonuc: 'Teklifiniz Çankaya\'da ciddiye alındı.' }] },
{ id: 'genel_secim', simge: 'sandik', ust: 'MİLLET KARAR VERİYOR', ad: '5 Haziran 1977: Genel seçim',
  metin: 'Son mitingler bitti, meydanlar süpürüldü. Milyonlarca seçmen sabahın erken saatinden itibaren sandık başında. Dört yılın hesabı bugün görülüyor.',
  secenek: [{ ad: 'Sandıkları aç', etki: {}, sonuc: '', yap: (S, A) => A.secimYap(S) }] },
...PARTI_OLAYLARI,
...ZINCIR, ...SENATO_OLAYLARI, ...KURULTAY_OLAYLARI, ...ORDU_OLAYLARI, ...KAMPANYA_OLAYLARI, ...RADYO_OLAYLARI,
];
export const OLAY = Object.fromEntries(OLAYLAR.map(o => [o.id, o]));
