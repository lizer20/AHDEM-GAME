// Olaylar. ay: ilk çıkabileceği ay (0 = Ekim 1973), pencere: kaç ay bekleyebileceği.
// iktidar / muhalefet: oyuncunun konumuna göre seçenekler. gidis: oyuncu muhalefetteyken kendiliğinden olan etki.
import { PARTILER } from './partiler.js';
import { YASA } from './yasalar.js';
import { iktidarda, basbakanMi, hukumetVar, iktidarSandalye, tarih, oyuncuHizipleri } from './motor.js';
const kisa = p => PARTILER[p].kisa;

export const OLAYLAR = [
/* ---- 1973 ---- */
{ id: 'secim_sonucu', simge: 'sandik', ust: 'KİMSE TEK BAŞINA YETMİYOR', ad: 'Sandıktan koalisyon çıktı',
  metin: S => `14 Ekim gecesi sayım bitti: CHP 185, AP 149, MSP 48, DP 45, CGP 13, MHP 3, TBP 1, bağımsızlar 6. Hükûmet için güvenoyunda kabullerin retleri geçmesi gerekiyor ve bütün gözler ${{ CHP: 'birinci partinin genel merkezinde', AP: 'eski iktidar partisinin vereceği kararda', MSP: 'anahtar partinin kapısında' }[S.parti]}. Naim Talu hükûmeti yeni kabine kurulana kadar vekâleten görevde.`,
  secenek: [
    { ad: 'Halka teşekkür mitingi düzenle', etki: { oy: { koylu: .8, isci: .8 }, mer: 2 }, sonuc: 'Meydan doldu. Kürsüden inerken aklınızda tek soru vardı: kiminle?' },
    { ad: 'Hemen Meclis kulisine in', etki: { kay: 2 }, sonuc: 'Kulislerde çay bardakları boşaldı, defterinize yeni isimler yazıldı.' },
    { ad: 'Partiyi topla, muhasebe yap', etki: { mer: 6 }, sonuc: 'Kapalı toplantı uzun sürdü ama kimse kapıyı çarpıp çıkmadı.' }] },
{ id: 'petrol_krizi', ay: 1, pencere: 0, simge: 'petrol', ust: 'VARİL FİYATI ALDI BAŞINI GİDİYOR', ad: 'Petrol krizi dünyayı sardı',
  metin: 'Arap ülkelerinin petrol kısıntısı bütün hesapları altüst etti. Varil fiyatı katlanıyor, benzinciler önünde kuyruklar başladı. Hazinede işçi dövizleriyle biriken 2 milyar dolar var, ama bu fiyatla ne kadar dayanacağı meçhul.',
  secenek: [
    { ad: 'Tasarruf çağrısı yap', etki: { petrol: 1, dov: 80, buy: -.3, oy: { memur: .5, esnaf: -.4 } }, sonuc: 'Vitrin ışıkları erken söndü. Çağrı ciddi bulundu ama sevilmedi.' },
    { ad: 'Petrol üreticisi ülkelerle dostluğu savun', etki: { petrol: 1, dov: 60, abd: -4 }, yon: [-.2, .5], sonuc: 'Bağdat ve Trablus\'tan sıcak mesajlar geldi.' },
    { ad: 'Fiyatlar halka yansıtılmasın de', etki: { petrol: 1, but: -.9, oy: { koylu: .8, isci: .8, esnaf: .6 } }, sonuc: 'Vatandaş rahatladı. Hesabı Hazine ödeyecek.' }] },
{ id: 'almanya_isci', ay: 2, pencere: 1, simge: 'bavul', ust: 'GURBET KAPISI KAPANDI', ad: 'Almanya işçi alımını durdurdu',
  metin: 'Batı Almanya yabancı işçi alımını durdurduğunu açıkladı. Sırada bekleyen yüz binlerce kişi evine döndü. İşçi dövizleriyle ayakta duran ekonomi için tatsız bir haber.',
  secenek: [
    { ad: 'Yurt içinde iş seferberliği iste', etki: { isz: .2, dovA: -4, oy: { isci: 1 } }, yon: [-.6, .1], sonuc: 'İş ve İşçi Bulma Kurumu önündeki kalabalık umutla dinledi.' },
    { ad: 'Yeni ülkelerle anlaşma ara', etki: { isz: .1, dovA: 2, kay: -1 }, sonuc: 'Libya ve Suudi Arabistan işçi almaya hazır görünüyor.' },
    { ad: 'Gurbetçinin birikimini sanayiye çağır', etki: { isz: .3, dovA: 1, oy: { esnaf: .6 } }, yon: [.2, .4], sonuc: 'İşçi şirketleri birer birer kuruluyor. Hepsi fabrika kurabilecek mi, zaman gösterecek.' }] },
{ id: 'yerel_secim', ay: 2, pencere: 0, simge: 'sandik', ust: 'BELEDİYELER EL DEĞİŞTİRİYOR', ad: 'Yerel seçim günü',
  metin: '9 Aralık\'ta belediye başkanları seçiliyor. Ankara ve İstanbul\'da yarış çok çekişmeli. Bütün partiler sandığa ikinci tur gözüyle bakıyor.',
  secenek: [
    { ad: 'Büyük şehirlere yüklen', etki: { kay: -1, oy: { isci: 1.6, memur: 1, genc: 1 } }, sonuc: 'Gecekondu mahallelerinde hoparlörler gece yarısına kadar susmadı.' },
    { ad: 'Anadolu kasabalarını dolaş', etki: { kay: -1, oy: { koylu: 1.3, esnaf: 1.4 } }, sonuc: 'Kasaba meydanlarında aynı konuşmayı otuz kez yaptınız. Otuzunda da alkış vardı.' },
    { ad: 'Gücü hükûmet pazarlığına sakla', etki: { kay: 1, mer: -2 }, sonuc: 'İl başkanları genel merkeze sitem etti.' }] },
{ id: 'inonu', ay: 3, pencere: 0, simge: 'kurdele', ust: 'İSMET PAŞA\'YI KAYBETTİK', ad: 'İnönü toprağa verildi',
  metin: 'Kurtuluş Savaşı komutanı, ikinci Cumhurbaşkanı ve CHP\'nin eski genel başkanı İsmet İnönü 25 Aralık\'ta hayata veda etti. Devlet töreniyle Anıtkabir\'e defnedildi. Dost düşman herkes tabutunun arkasında yürüdü.',
  secenek: [
    { ad: 'Birlik çağrısı yap', etki: { ger: -4, ord: 3, il: { CHP: 3, AP: 3, CGP: 4 } }, sonuc: 'Bir günlüğüne de olsa Meclis tek ses oldu.' },
    { ad: 'Demokrasiye geçişteki rolünü an', etki: { dem: 3, oy: { memur: 1 } }, sonuc: 'Konuşmanız radyodan bütün yurda ulaştı.' },
    { ad: 'Sessizce saygını sun', etki: { ord: 2, kay: 1 }, sonuc: 'Kortejde en arkada yürüdünüz. Gören gördü.' }] },
/* ---- 1974 ---- */
{ id: 'zamlar', ay: 5, pencere: 2, simge: 'para', ust: 'ZAM YAĞMURU', ad: 'KİT ürünlerine zam kapıda',
  metin: 'Şekerden çimentoya, kâğıttan demire devlet fabrikaları zararına satış yapıyor. Maliye "ya zam ya para basmak" diyor. Çarşı pazar diken üstünde.',
  iktidar: [
    { ad: 'Zammı bir defada yap', etki: { enf: 1.8, but: 1.6, huk: -1.2 }, yon: [.6, 0], sonuc: 'Etiketler bir gecede değişti. Kıyamet koptu ama Hazine nefes aldı.' },
    { ad: 'Zammı aylara yay', etki: { enf: .8, but: .5, huk: -.4 }, sonuc: 'Acı ilaç damla damla verildi.' },
    { ad: 'Zam yok, Hazine karşılasın', etki: { but: -1.4, huk: .9 }, yon: [-.6, 0], sonuc: 'Alkışlar yükseldi. Merkez Bankası matbaası mesaiye kaldı.' }],
  gidis: { enf: 1.2, but: .8, huk: -.8 },
  muhalefet: [
    { ad: 'Boş file ile kürsüye çık', etki: { oy: { isci: 1, memur: .8, esnaf: .5 } }, sonuc: 'Fotoğrafınız bütün gazetelerin birinci sayfasında.' },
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
{ id: 'hashas', ay: 8, pencere: 1, simge: 'cicek', ust: 'AFYON KÖYLÜSÜ KARAR BEKLİYOR', ad: 'Haşhaş ekimi serbest kalsın mı?',
  metin: '1971\'de Amerika\'nın ısrarıyla konan ekim yasağı Afyon, Uşak ve Isparta köylüsünü perişan etti. Söz verilen tazminat eline geçmedi. Washington ise "yasak kalkarsa yardım kesilir" diyor.',
  iktidar: [
    { ad: 'Yasağı kaldır, ekim serbest', etki: { hashas: 'serbest', abd: -14, oy: { koylu: 2.4, genc: .8 }, huk: .6 }, sonuc: 'Afyon\'da davul zurna çalındı. Amerikan Büyükelçisi istişare için ülkesine çağrıldı.' },
    { ad: 'Çizilmeden toplama şartıyla kaldır', etki: { hashas: 'denetimli', abd: -6, oy: { koylu: 1.6 }, but: -.2, kay: -1 }, sonuc: 'Kapsül usulü ile hem köylü ekti, hem kaçakçının önü kesildi. Washington homurdandı.' },
    { ad: 'Yasağı sürdür', etki: { abd: 7, oy: { koylu: -2.2, genc: -1 } }, yon: [.4, 0], sonuc: 'Washington teşekkür etti. Afyon etmedi.' }],
  gidis: { hashas: 'serbest', abd: -12, huk: .5 },
  muhalefet: [
    { ad: 'Afyon\'a git, köylüyle konuş', etki: { oy: { koylu: 1.4 }, kay: -1 }, sonuc: 'Köy odasında çaylar tazelendi, defterler doldu.' },
    { ad: 'Müttefiklik zarar görmesin de', etki: { abd: 3, oy: { tuccar: 1, koylu: -.5 } }, sonuc: 'Büyükelçilikte memnuniyetle okundu.' }] },
{ id: 'kibris_darbe', ay: 9, pencere: 0, simge: 'ada', ust: 'KIBRIS\'TA DARBE!', ad: 'Enosis tehlikesi kapıda',
  metin: '15 Temmuz sabahı Atina\'daki cuntanın desteklediği Rum Millî Muhafız Ordusu, Makarios\'u devirdi. Başa EOKA\'cı Nikos Sampson geçti. Adadaki Türkler can derdinde. Garanti Antlaşması Türkiye\'ye müdahale hakkı tanıyor. Bütün memleket radyo başında.',
  iktidar: [
    { ad: 'Garantör hakkını kullan: harekât', etki: { kibris: 'harekat1', huk: 4.5, ord: 14, yun: 30, abd: -10, aet: -4, dov: -120, ger: -6 }, sonuc: '20 Temmuz sabahı uçaklar havalandı, birlikler Girne kıyısına çıktı. Üç gün sonra ateşkes sağlandı. Atina\'da cunta, adada Sampson düştü.' },
    { ad: 'Londra\'yı ortak müdahaleye zorla', etki: { kibris: 'diplomasi', kay: -2, ord: -8, abd: 5, aet: 7, yun: 8, huk: -1.2 }, sonuc: 'İngiltere önce oyaladı, sonra üslerinden baskı kurdu. Sampson çekildi, eski düzen yarım yamalak geri geldi. Çok kişi "fırsat kaçtı" diyor.' },
    { ad: 'Birleşmiş Milletler\'e başvur, bekle', etki: { kibris: 'statuko', ord: -18, abd: 6, yun: 5, huk: -4, ger: 5 }, sonuc: 'New York\'ta karar metinleri yazıldı. Kışlalarda ve kahvelerde ise öfke büyüyor.' }],
  gidis: { kibris: 'harekat1', huk: 4, ord: 12, yun: 30, abd: -10, aet: -4, dov: -120, ger: -5 },
  muhalefet: [
    { ad: 'Hükûmete açık destek ver', etki: { mer: 3, ord: 4, oy: { memur: .8, koylu: .6 }, il: { CHP: 5, AP: 5, MSP: 4, CGP: 4 } }, sonuc: 'Türk birlikleri 20 Temmuz\'da adaya çıktı. Meclis ayakta alkışladı, siz de.' },
    { ad: 'Destekle, ama hazırlıkları sorgula', etki: { oy: { genc: .7, memur: .6 }, ord: -2 }, sonuc: 'Harekât başarıyla sürerken sorularınız biraz soğuk karşılandı.' }] },
{ id: 'kibris_ikinci', ay: 10, pencere: 0, simge: 'ada', kosul: S => S.kibris === 'harekat1', ust: 'CENEVRE\'DE SİNİRLER GERGİN', ad: 'Masa mı, ikinci harekât mı?',
  metin: 'Cenevre\'de görüşmeler tıkandı. Ankara iki bölgeli bir düzen istiyor, karşı taraf zaman. Köprü başındaki birlikler dar bir alanda sıkışmış durumda. Komutanlar "beklemek tehlikeli" diyor.',
  iktidar: [
    { ad: 'İkinci harekâtı başlat', etki: { kibris: 'harekat2', huk: 2.5, ord: 10, abd: -16, aet: -10, yun: 14, dov: -160 }, sonuc: '14 Ağustos\'ta başlayan harekât iki günde Mağusa-Lefke hattına ulaştı. Dünya basını ise bu defa hayli sert.' },
    { ad: 'Kantonal çözüme razı ol', etki: { kibris: 'kanton', huk: -.6, ord: -7, abd: 6, aet: 8, yun: -6, kay: 1 }, sonuc: 'İmzalar atıldı. Batı başkentleri rahatladı, içeride "zafer masada verildi" diyenler çok.' }],
  gidis: { kibris: 'harekat2', huk: 2, ord: 8, abd: -16, aet: -10, yun: 14, dov: -160 },
  muhalefet: [
    { ad: 'Askerin yanındayız', etki: { ord: 3, oy: { koylu: .5 } }, sonuc: 'Harekât iki günde Mağusa-Lefke hattında durdu.' },
    { ad: 'Dünyada yalnız kalmayalım', etki: { aet: 3, abd: 2, oy: { memur: .6, koylu: -.5 } }, sonuc: 'Harekât yapıldı. Uyarınız ileride hatırlanacak.' }] },
{ id: 'zafer_secimi', ay: 11, pencere: 1, simge: 'sandik', kosul: S => iktidarda(S) && basbakanMi(S) && S.kibris.startsWith('harekat'), ust: 'RÜZGÂR ARKADAN ESİYOR', ad: 'Zafer sandığa taşınsın mı?',
  metin: 'Başbakanın posterleri kamyon camlarında, adı yeni doğan çocuklarda. Parti kurmayları "tam zamanı" diyor: istifa edip erken seçime gidilirse tek başına iktidar mümkün. Fakat Meclis seçim kararı vermezse ortada ne hükûmet kalır ne seçim.',
  secenek: [
    { ad: 'İstifa et, erken seçimi zorla', etki: { ortak: -10 }, sonuc: '', yap: (S, A) => {
      if (A.rast(S) < .22 + S.kaynak * .02) { A.haber(S, 'Meclis erken seçim kararı aldı.', 'hukumet'); A.secimYap(S); }
      else { A.hukumetDussun(S); S.ekran = { tur: 'sonuc', baslik: 'Meclis seçime yanaşmadı', metin: 'İstifa ettiniz ama diğer partiler sandıktan kaçtı. Erken seçim önergesi komisyonda uyutuldu. Şimdi hükûmet de yok, seçim de.', etki: { huk: 0 } }; } } },
    { ad: 'Ortaklıkla yola devam', etki: { ortak: 6, kay: 1 }, sonuc: 'Ortaklar rahat bir nefes aldı. Rüzgâr ise yavaş yavaş diniyor.' },
    { ad: 'Kabineyi genişlet, ortakları ödüllendir', etki: { ortak: 13, mer: -5, but: -.3 }, sonuc: 'Yeni devlet bakanlıkları kuruldu, grupta kaşlar çatıldı.' }] },
{ id: 'keban', ay: 12, pencere: 1, simge: 'baraj', ust: 'FIRAT IŞIK VERİYOR', ad: 'Keban Barajı üretime geçti',
  metin: 'Yıllardır beklenen dev baraj elektrik vermeye başladı. Ankara\'dan İstanbul\'a uzanan hat, karartmaları azaltacak. Kurdele kesmek isteyen çok.',
  iktidar: [
    { ad: 'Açılışı bütün partilerle yap', etki: { buy: .4, ger: -3, il: { AP: 6, CHP: 6, DP: 3 } }, sonuc: 'Aynı kurdeleyi beş ayrı makas kesti.' },
    { ad: 'Töreni partinin gövde gösterisine çevir', etki: { buy: .4, oy: { koylu: 1.2, isci: .5 }, il: { AP: -4, CHP: -4 } }, sonuc: 'Elazığ\'da meydan bayraktan görünmüyordu.' }],
  gidis: { buy: .4, huk: .3 },
  muhalefet: [
    { ad: 'Emeği geçen herkesi kutla', etki: { kay: 1, ger: -1 }, sonuc: 'Zarif bulundu.' },
    { ad: 'Sular altında kalan köyleri hatırlat', etki: { oy: { koylu: .9 } }, sonuc: 'Göç eden köylülerin tazminatı gündeme girdi.' }] },
{ id: 'ogrenci', ay: 13, pencere: 1, simge: 'kitap', ust: 'YURTLARDA KAVGA', ad: 'Üniversitede dersler durdu',
  metin: 'Ankara ve İstanbul\'da sağcı ve solcu öğrenciler karşı karşıya geldi. Yurtlar basıldı, yaralılar var. Rektörler polis çağırmakla dersleri tatil etmek arasında sıkıştı.',
  iktidar: [
    { ad: 'Kampüslere polis gönder', etki: { ger: -5, dem: -4, oy: { genc: -1.6, esnaf: .8 } }, yon: [.5, .5], sonuc: 'Kapılarda toplum polisi. Sessizlik var, huzur yok.' },
    { ad: 'İki tarafı aynı masaya çağır', etki: { ger: -3, dem: 3, kay: -1, oy: { genc: .8 } }, yon: [-.3, -.3], sonuc: 'Temsilciler isteksizce el sıkıştı. Bir dönem kazanıldı.' },
    { ad: 'Fakülteleri tatil et', etki: { ger: -2, oy: { genc: -.9, memur: -.6 } }, sonuc: 'Amfiler boşaldı, kavga sokağa taşındı.' }],
  gidis: { ger: 4, dem: -1, huk: -.4 },
  muhalefet: [
    { ad: 'Şiddetin her türlüsünü kına', etki: { ger: -3, dem: 1, oy: { memur: .6 } }, sonuc: 'Açıklamanız iki tarafı da kızdırdı. Belki de doğrusu buydu.' },
    { ad: 'Kendi gençliğini savun', etki: { ger: 5, oy: { genc: 1.8 }, mer: 2 }, sonuc: 'Gençlik kolları sizi omuzlarda taşıdı.' }] },
{ id: 'kurultay74', ay: 14, pencere: 1, simge: 'kursu', ust: 'DELEGELER ANKARA\'DA', ad: 'Büyük kurultay toplandı',
  metin: S => `Spor salonu tıklım tıklım. ${kisa(S.parti)} delegeleri parti yönetimini ve gidişatı tartışıyor. Kanatlar kendi listelerini hazırlamış, kulislerde fısıltı eksik değil.`,
  secenek: S => { const h = oyuncuHizipleri(S); return [
    { ad: 'Tek listeyle git, güç bende kalsın', etki: { kay: 2 }, yap: S => { const h = oyuncuHizipleri(S); h[0].sadakat = Math.min(100, h[0].sadakat + 8); h[1].sadakat -= 9; h[2].sadakat -= 9; }, sonuc: 'Liste delinmedi. Salonun iki köşesi ise alkışlamadı.' },
    { ad: `${h[1].ad} ile anlaş`, etki: {}, yap: S => { const h = oyuncuHizipleri(S); h[1].sadakat = Math.min(100, h[1].sadakat + 16); h[2].sadakat -= 6; }, sonuc: 'Yeni yönetim kurulunda dengeler değişti.' },
    { ad: `${h[2].ad} ile anlaş`, etki: {}, yap: S => { const h = oyuncuHizipleri(S); h[2].sadakat = Math.min(100, h[2].sadakat + 16); h[1].sadakat -= 6; }, sonuc: 'Yeni yönetim kurulunda dengeler değişti.' },
    { ad: 'Çarşaf liste, delege seçsin', etki: { mer: 5, kay: -2, dem: 1 }, sonuc: 'Sabaha kadar oy sayıldı. Kaybedenler bile sonucu kabullendi.' }]; } },
/* ---- 1975 ---- */
{ id: 'ambargo', ay: 16, pencere: 0, simge: 'dunya', kosul: S => S.kibris === 'harekat2' || (S.abd < 32 && S.kibris === 'harekat1'), ust: 'MÜTTEFİK SİLAHI KESTİ', ad: 'Amerika\'dan silah ambargosu',
  metin: '5 Şubat\'tan itibaren Türkiye\'ye silah satışı ve askerî yardım durdu. Parası ödenmiş uçaklar bile teslim edilmiyor. Ordu yedek parça sıkıntısında, kamuoyu ayakta.',
  iktidar: [
    { ad: 'Üsleri kapat, tesislere el koy', etki: { ambargo: 1, abd: -12, ord: 4, ssc: 8, huk: 2 }, yon: [-.6, .3], sonuc: 'İncirlik\'in NATO görevi dışında bütün Amerikan tesisleri Türk komutasına geçti.' },
    { ad: 'Kongre\'yi ikna turuna çık', etki: { ambargo: 1, abd: 8, kay: -2, huk: -.3 }, yon: [.4, -.2], sonuc: 'Senatörlerin kapısı tek tek çalındı. Ambargo gevşeyecek gibi.' },
    { ad: 'Yerli harp sanayii kur', etki: { ambargo: 1, but: -.8, ord: 7, huk: 1, buy: .2 }, yon: [-.2, .4], sonuc: '"Kendi uçağını kendin yap" kampanyasına öğrenciler harçlığını yatırdı.' }],
  gidis: { ambargo: 1, abd: -6, ord: -2, huk: .4 },
  muhalefet: [
    { ad: 'Tam bağımsızlık mitingi yap', etki: { abd: -4, ssc: 2, oy: { genc: 1.4, isci: .7 } }, sonuc: 'Kızılay\'dan Tandoğan\'a yürüyüş saatler sürdü.' },
    { ad: 'Müttefikliği korumayı öner', etki: { abd: 4, oy: { tuccar: 1, memur: .4 } }, sonuc: 'Temkinli bir çizgi. Heyecan yaratmadı ama not edildi.' }] },
{ id: 'ktfd', ay: 17, pencere: 1, simge: 'ada', kosul: S => S.kibris === 'harekat2', ust: 'LEFKOŞA\'DA YENİ BAYRAK', ad: 'Kıbrıs Türk Federe Devleti ilan edildi',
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
{ id: 'dcm', ay: 19, pencere: 2, simge: 'para', ust: 'DÖVİZ GELSİN DE NASIL GELİRSE GELSİN', ad: 'Dövize çevrilebilir mevduat',
  metin: 'Bankalar yurt dışından borç para getirmeye hazır. Tek şartları var: kur riskini Hazine üstlensin. Kasa hızla dolar. Ama vadesi gelince ödenecek.',
  iktidar: [
    { ad: 'Kapıyı ardına kadar aç', etki: { dov: 900, dovA: -28, buy: .8, oy: { tuccar: 1.4 } }, yon: [.8, 0], sonuc: 'Dolarlar yağdı. Merkez Bankası\'ndaki bir uzman istifa mektubunu "vade" diye bitirdi.' },
    { ad: 'Sınırlı izin ver', etki: { dov: 380, dovA: -9, buy: .3 }, yon: [.3, 0], sonuc: 'Kasa biraz soluklandı.' },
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
{ id: 'helsinki', ay: 21, pencere: 1, simge: 'dunya', ust: 'AVRUPA AYNI SOFRADA', ad: 'Helsinki Nihai Senedi',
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
    { ad: 'Bütün imkânları Lice\'ye yolla', etki: { but: -.6, dov: -40, huk: 1.2, oy: { koylu: .8 }, ger: -2 }, sonuc: 'Askerî uçaklar gece boyu indi kalktı. Çadır kent üç günde kuruldu.' },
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
{ id: 'diplomatlar', ay: 24, pencere: 1, simge: 'kurdele', ust: 'BÜYÜKELÇİLERİMİZE HAİN KURŞUN', ad: 'Viyana ve Paris\'te suikast',
  metin: 'İki gün arayla Viyana Büyükelçisi Daniş Tunalıgil ve Paris Büyükelçisi İsmail Erez silahlı saldırıda hayatını kaybetti. Erez\'in şoförü Talip Yener de öldürüldü. Dışişleri yasta.',
  iktidar: [
    { ad: 'Ev sahibi ülkelerden güvence iste', etki: { aet: -3, ord: 2, huk: .4 }, sonuc: 'Paris ve Viyana\'ya sert birer nota verildi.' },
    { ad: 'Dış temsilciliklere koruma ekibi gönder', etki: { but: -.2, ord: 3, huk: .5 }, sonuc: 'Özel yetiştirilmiş ekipler yola çıktı.' }],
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
    { ad: 'İşçinin bayramını kutla', etki: { oy: { isci: 1.6, tuccar: -1 }, dem: 3 }, yon: [-1, -.4], sonuc: 'Mesajınız meydanda okundu.' },
    { ad: 'İzle, karışma', etki: { dem: 2, ger: -1 }, sonuc: 'Akşam meydanı işçiler kendileri süpürdü.' },
    { ad: 'Meydanı bir daha açma', etki: { dem: -5, ger: 4, oy: { isci: -2, esnaf: .8 } }, yon: [.8, .5], sonuc: 'Yasak kararı sendikaları kenetledi.' }],
  gidis: { dem: 1 },
  muhalefet: [
    { ad: 'İşçilerle birlikte yürü', etki: { oy: { isci: 1.8, genc: 1, esnaf: -.6 } }, yon: [-1, -.4], sonuc: 'Kol kola fotoğrafınız sendika gazetesinin kapağında.' },
    { ad: 'Gövde gösterisinden kaygı duy', etki: { oy: { esnaf: 1, tuccar: 1, isci: -1 } }, yon: [.6, .4], sonuc: 'Esnaf derneklerinden teşekkür geldi.' }] },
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
    { ad: 'Orduyu ve bütün kamyonları seferber et', etki: { but: -.6, dov: -50, huk: 1, ord: 2, oy: { koylu: .7 } }, sonuc: 'Kar küreme araçlarının arkasından konvoylar geçti.' },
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
    { ad: 'Devalüasyon yap', etki: { dov: 350, dovA: 18, enf: 4, huk: -2 }, yon: [.8, 0], sonuc: 'Lira bir gecede değer kaybetti. İhracatçı memnun, mutfak değil.' },
    { ad: 'Kısa vadeli borç bul', etki: { dov: 450, dovA: -25, kay: -1 }, sonuc: 'Zürih\'ten para geldi. Faizi de peşinden.' },
    { ad: 'İthalatı kıs, karneye geç', etki: { dovA: 30, buy: -1.2, huk: -1.4, ger: 4 }, yon: [-.7, 0], sonuc: 'Margarin ve ampul tezgâh altına indi.' }],
  gidis: { dov: 300, enf: 2, huk: -1.6 },
  muhalefet: [
    { ad: 'Kuyruktaki vatandaşla konuş', etki: { oy: { isci: 1.3, memur: 1.2, esnaf: 1 } }, sonuc: 'Üç saat kuyrukta beklediniz. Kimse protokol yapmadı.' },
    { ad: 'Kurtuluş programını açıkla', etki: { kay: -1, oy: { memur: 1.4, tuccar: 1.4 } }, sonuc: 'Kırk sayfalık program iki günde tükendi.' }] },
{ id: 'secim_karari', ay: 42, pencere: 0, simge: 'sandik', ust: 'SANDIK ÖNE ALINDI', ad: 'Seçim 5 Haziran\'da',
  metin: 'Meclis seçimlerin 5 Haziran\'da yapılmasını kararlaştırdı. Meydanlar kuruluyor, minibüslere hoparlör takılıyor. Seçim bildirgesinin kapağında ne yazacak?',
  secenek: [
    { ad: 'Düzen değişecek', etki: { oy: { isci: 2.2, genc: 1.6, koylu: .8, tuccar: -2 }, ger: 2 }, yon: [-1.2, -.3], sonuc: 'Afişler bir gecede bütün gecekonduları sardı.' },
    { ad: 'Huzur ve istikrar', etki: { oy: { esnaf: 1.8, memur: 1, koylu: 1, genc: -.8 }, ger: -2 }, yon: [.8, .3], sonuc: 'Kasaba meydanları sakin ama kalabalıktı.' },
    { ad: 'Önce ahlâk ve maneviyat', etki: { oy: { koylu: 1.6, esnaf: 1.6, memur: -1.2, genc: -.6 } }, yon: [0, 1.3], sonuc: 'Cuma çıkışlarında bildiriler elden ele dolaştı.' },
    { ad: 'Köprü, baraj, fabrika', etki: { oy: { koylu: 1.4, isci: 1, tuccar: 1.4 }, but: -.5 }, yon: [.4, .3], sonuc: 'Her ile bir temel, her temele bir tören.' }] },
{ id: 'bir_mayis_77', ay: 43, pencere: 0, simge: 'kurdele', ust: 'TAKSİM\'DE KANLI 1 MAYIS', ad: 'Bayram faciaya döndü',
  metin: '1 Mayıs için Taksim\'de toplanan yüz binlerce kişinin üzerine çevredeki binalardan ateş açıldı. Panikte Kazancı Yokuşu\'na sıkışanlar oldu. Otuzdan fazla ölü var. Ateş edenler bulunamadı.',
  iktidar: [
    { ad: 'Bağımsız soruşturma başlat', etki: { dem: 4, ger: 6, ord: -4, oy: { isci: .8, genc: .6 }, kay: -1 }, sonuc: 'Savcılara geniş yetki verildi. Dosya kalın, cevaplar az.' },
    { ad: 'Sıkıyönetim iste', etki: { dem: -9, ger: -3, ord: 10, oy: { esnaf: 1, isci: -1.4, genc: -1.4 } }, yon: [.6, .5], sonuc: 'Büyük şehirlerde sokaklar boşaldı.' },
    { ad: 'Liderleri ortak bildiriye çağır', etki: { ger: 2, dem: 2, il: { CHP: 5, AP: 5, MSP: 5 }, kay: -1 }, sonuc: 'Aynı metnin altında ilk defa bütün imzalar yan yana.' }],
  gidis: { ger: 9, ord: -6, dem: -3, huk: -1 },
  muhalefet: [
    { ad: 'Cenazelere katıl', etki: { oy: { isci: 1.4, genc: 1 }, ger: 1 }, sonuc: 'Kalabalık sessizce yürüdü. Siz de konuşmadınız.' },
    { ad: 'Sükûnet çağrısı yap', etki: { ger: -4, ord: 2, oy: { memur: .8, esnaf: .6 } }, sonuc: 'Radyodan okunan metin gerginliği biraz olsun aldı.' }] },

/* ---- genel olaylar ---- */
{ id: 'sokak_catisma', genel: 1, tekrar: 7, simge: 'yumruk', kosul: S => S.ger > 42, ust: 'SOKAKTA YİNE SİLAH SESİ', ad: 'Mahalleler ikiye bölündü',
  metin: 'Aynı sokakta büyümüş gençler artık ayrı kahvelere gidiyor. Bu hafta yine ölüler ve yaralılar var. Aileler çocuklarını okula göndermeye korkuyor.',
  iktidar: [
    { ad: 'Polisi tarafsız davranmaya zorla', etki: { ger: -5, dem: 2, kay: -1 }, sonuc: 'Müfettişler karakolları dolaştı, bazı müdürler değişti.' },
    { ad: 'Operasyonları sertleştir', etki: { ger: -8, dem: -5, oy: { genc: -1.2, esnaf: 1 }, ord: 2 }, yon: [.5, .5], sonuc: 'Gözaltılar yüzlerle sayılıyor.' },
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
    { ad: 'Görüş, ikna et', etki: { kay: -3, dem: -2 }, sonuc: '', yap: (S, A) => { const k = [...['DP', 'BGS', 'CGP', 'AP', 'CHP', 'MSP']].filter(p => p !== S.parti && S.sandalye[p] > 2)[0], n = A.vekilTasi(S, k, S.parti, 1 + Math.floor(A.rast(S) * 3)); S.iliski[k] = Math.max(0, S.iliski[k] - 7); A.haber(S, `${n} vekil ${kisa(k)} saflarından partinize geçti.`, 'hukumet'); S.ekran = { tur: 'sonuc', baslik: 'Rozetler değişti', metin: `${n} vekil ${kisa(k)} saflarından ayrılıp partinize katıldı. Eski arkadaşları bunu unutmayacak.`, etki: { kay: -3, dem: -2 } }; } },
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
    { ad: 'Tapu sözü ver', etki: { oy: { isci: 1.7, memur: -.6 }, but: -.2 }, sonuc: 'Sözünüzü duvara boyayla yazdılar.' },
    { ad: 'Planlı konut öner', etki: { oy: { memur: .9, isci: .4 }, kay: -1 }, sonuc: 'Maket güzel oldu. Mahalleli "kaç yılda biter" diye sordu.' },
    { ad: 'Yıkımı savun', etki: { oy: { isci: -1.5, memur: .6 }, ger: 2 }, sonuc: 'Dozer çalıştı, taşlar da uçtu.' }] },
{ id: 'futbol', genel: 1, tekrar: 20, simge: 'top', ust: 'TRİBÜNDE SİYASET', ad: 'Derbiye davetlisiniz',
  metin: 'Sezonun büyük maçında şeref tribününde yeriniz hazır. İki kulübün başkanı da sizi yanında görmek istiyor.',
  secenek: [
    { ad: 'Açık tribünde halkla otur', etki: { oy: { genc: .8, isci: .6 } }, sonuc: 'Çekirdek ikram ettiler. Golde yanınızdakine sarıldınız.' },
    { ad: 'İki devreyi iki başkanla izle', etki: { kay: 1 }, sonuc: 'Diplomasi stadyumda da işliyor.' },
    { ad: 'Maçı bırak, çalış', etki: { mer: 2 }, sonuc: 'Genel merkezin ışığı yine en son söndü.' }] },

/* ---- siyasi mekanizma ---- */
{ id: 'butce', simge: 'para', ust: 'BÜTÇE MARATONU', ad: S => `${tarih(S.ay).yil} bütçesi Mecliste`,
  metin: S => iktidarda(S) ? 'Yılın en uzun görüşmeleri başladı. Bütçe reddedilirse hükûmet düşer. Önce hangi bütçeyi sunacağınıza karar verin, sonra oyları sayın.' : 'Hükûmetin bütçesi Genel Kurulda. Reddedilirse hükûmet düşer. Grubunuz ne yönde oy kullanacak?',
  iktidar: [
    { ad: 'Kalkınma bütçesi: yatırıma ağırlık ver', etki: { but: -1.8, buy: 1, enf: .6, huk: .8 }, yon: [-.7, .1], sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', yon: [-.7, .1], sahibi: 'oyuncu' }) },
    { ad: 'Denk bütçe: ne eksik ne fazla', etki: { but: .3 }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', yon: [.1, 0], sahibi: 'oyuncu' }) },
    { ad: 'Kemer sıkma: enflasyonu durdur', etki: { but: 2.2, buy: -.9, enf: -1.4, huk: -1 }, yon: [.8, 0], sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', yon: [.8, 0], sahibi: 'oyuncu' }) }],
  muhalefet: [
    { ad: 'Ret oyu ver', etki: {}, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'butce', sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) },
    { ad: 'Kabul et, karşılığını al', etki: { kay: 2, mer: -3 }, sonuc: '', yap: (S, A) => { for (const p of S.hukumet.uyeler) S.iliski[p] = Math.min(100, S.iliski[p] + 7); A.oylamaBaslat(S, { tur: 'butce', sahibi: 'hukumet', tutum: 'evet' }); } }] },
{ id: 'gensoru_geldi', simge: 'kursu', ust: 'MUHALEFET SALDIRIYA GEÇTİ', ad: 'Hükûmet hakkında gensoru',
  metin: 'Muhalefet gensoru önergesini Meclis Başkanlığına verdi. Hükûmeti düşürmek için 226 oy gerekiyor. Kulislerde sayım başladı, herkesin elinde bir liste var.',
  secenek: [
    { ad: 'Kürsüye çık, icraatı anlat', etki: { oy: { memur: .4 } }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) },
    { ad: 'Ortaklara ek ödenek sözü ver', etki: { ortak: 10, but: -.7 }, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) }] },
{ id: 'ortak_cekildi', simge: 'el', ust: 'KOALİSYON ÇATIRDIYOR', ad: 'Ortak hükûmetten çekiliyor',
  metin: S => `${PARTILER[S.bayrak.kacan].ad} "verilen sözler tutulmadı" diyerek bakanlarını çekeceğini duyurdu. ${iktidarSandalye(S) - S.sandalye[S.bayrak.kacan]} vekille kalan bir hükûmet ne kadar yaşar?`,
  secenek: [
    { ad: 'Son bir yemekle gönlünü al', etki: { kay: -4 }, sonuc: 'Gece yarısı biten yemekte ortaklık bir kez daha kurtuldu.', yap: S => { S.hukumet.sadakat[S.bayrak.kacan] = 48; } },
    { ad: 'Bırak gitsin, azınlıkla sürdür', goster: S => S.hukumet.basbakan !== S.bayrak.kacan, etki: { mer: 2 }, sonuc: 'Boşalan koltuklar doldu. Meclis hükûmete yeniden güven oylaması yapacak.', yap: (S, A) => {
      const h = structuredClone(S.hukumet), p = S.bayrak.kacan; h.uyeler = h.uyeler.filter(x => x !== p); delete h.sadakat[p]; for (const b in h.bakanlik) if (h.bakanlik[b] === p) h.bakanlik[b] = S.parti;
      S.iliski[p] = Math.max(0, S.iliski[p] - 10); h.ad = h.ad.replace(' (azınlık)', '') + ' (azınlık)'; A.hukumetDussun(S); A.oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: h }); } },
    { ad: 'İstifayı sun', etki: {}, sonuc: 'Köşke çıkıp istifanızı verdiniz. Hükûmet yeni kabineye kadar vekâleten görevde.', yap: (S, A) => { S.iliski[S.bayrak.kacan] = Math.max(0, S.iliski[S.bayrak.kacan] - 5); A.haber(S, `${S.hukumet.ad} istifa etti.`, 'kotu'); A.hukumetDussun(S); } }] },
{ id: 'hukumet_dustu', simge: 'kursu', ust: 'KABİNE DAĞILDI', ad: 'Hükûmet istifa etti',
  metin: 'Ortaklardan birinin çekilmesiyle kabine çöktü. Cumhurbaşkanı Korutürk parti liderlerini Çankaya\'ya çağırıyor. Yeni bir hükûmet için kapı aralandı.',
  secenek: [
    { ad: 'Hazırız, görev isteriz', etki: { kay: 2, mer: 3 }, sonuc: 'Çankaya yokuşunu ağır ağır çıktınız. Artık masada siz de varsınız.' },
    { ad: 'Hatalarını millete anlat', etki: { oy: { memur: .7, koylu: .7, esnaf: .7 } }, sonuc: 'Düşenin dostu olmazmış, meydanda bunu bir kez daha gördünüz.' }] },
{ id: 'rakip_hukumet', simge: 'kabine', ust: 'KABİNE LİSTESİ KÖŞKTE', ad: S => `${S.bayrak.aday.ad} güvenoyu istiyor`,
  metin: S => `${S.bayrak.aday.uyeler.map(kisa).join(', ')} anlaştı ve kabine listesini Cumhurbaşkanına sundu. Hükûmetin geleceği Meclisteki dağılıma bağlı. Sizin grubunuz ne yapacak?`,
  secenek: [
    { ad: 'Ret oyu ver', etki: {}, sonuc: '', yap: (S, A) => { const h = S.bayrak.aday; S.bayrak.aday = null; A.oylamaBaslat(S, { tur: 'guven', sahibi: 'hukumet', hukumet: h, tutum: 'hayir', hedef: -1 }); } },
    { ad: 'Dışarıdan destekle', etki: { kay: 3, mer: -5 }, sonuc: '', yap: (S, A) => { const h = S.bayrak.aday; S.bayrak.aday = null; for (const p of h.uyeler) S.iliski[p] = Math.min(100, S.iliski[p] + 12); A.oylamaBaslat(S, { tur: 'guven', sahibi: 'hukumet', hukumet: h, tutum: 'evet' }); } }] },
{ id: 'hukumet_tasarisi', simge: 'yasa', ust: 'GENEL KURULDA YOKLAMA', ad: S => YASA[S.bayrak.tasari].ad,
  metin: S => `Hükûmet yeni bir tasarı getirdi. ${YASA[S.bayrak.tasari].metin} Grup yöneticileri sizden talimat bekliyor.`,
  secenek: [
    { ad: 'Destekle', etki: {}, sonuc: '', yap: (S, A) => { for (const p of S.hukumet.uyeler) S.iliski[p] = Math.min(100, S.iliski[p] + 4); A.oylamaBaslat(S, { tur: 'yasa', id: S.bayrak.tasari, sahibi: 'hukumet', tutum: 'evet' }); } },
    { ad: 'Karşı çık', etki: {}, sonuc: '', yap: (S, A) => A.oylamaBaslat(S, { tur: 'yasa', id: S.bayrak.tasari, sahibi: 'hukumet', tutum: 'hayir', hedef: -1 }) }] },
{ id: 'parti_isyani', simge: 'kursu', ust: 'GRUPTA KAZAN KAYNIYOR', ad: 'Partide istifa tehdidi',
  metin: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat)[0]; return `${h.ad} grubu ayrı toplandı. Yönetim değişmezse partiden kopacaklarını söylüyorlar. Gazeteciler kapıda bekliyor.`; },
  secenek: [
    { ad: 'Özür dile, yönetime al', etki: { kay: -2, mer: 9 }, sonuc: '', yap: S => { const h = [...oyuncuHizipleri(S)].sort((a, b) => a.sadakat - b.sadakat)[0]; h.sadakat += 14; S.ekran = { tur: 'sonuc', baslik: 'Kopuş önlendi', metin: 'Bir gece süren pazarlığın sonunda isyancılar yönetim kuruluna girdi.', etki: { kay: -2, mer: 9 } }; } },
    { ad: 'Disipline ver', etki: { kay: 1 }, sonuc: '', yap: (S, A) => { const n = A.vekilTasi(S, S.parti, 'BGS', Math.max(1, Math.round(S.sandalye[S.parti] * .05))); oyuncuHizipleri(S).forEach(b => b.sadakat = Math.min(100, b.sadakat + 12)); S.ekran = { tur: 'sonuc', baslik: 'İpler koptu', metin: `${n} vekil istifa edip bağımsız sıralara geçti. Kalanlar daha sessiz.`, etki: { kay: 1 } }; } }] },
{ id: 'ordu_uyarisi', simge: 'kalkan', ust: 'KIŞLADAN GELEN SES', ad: 'Komutanlardan mektup',
  metin: 'Kuvvet komutanları Cumhurbaşkanına bir mektup verdi. Metin kısa, anlamı uzun: "Kardeş kavgası durmazsa Silahlı Kuvvetler görevini yapacaktır." 12 Mart\'ın hatırası henüz taze.',
  iktidar: [
    { ad: 'Partileri ortak masaya çağır', etki: { ord: 13, ger: -6, kay: -2, il: { AP: 4, CHP: 4 } }, sonuc: 'Bütün liderler aynı fotoğrafta. Tehlike şimdilik geçti.' },
    { ad: 'Sıkıyönetimi genişlet', etki: { ord: 17, dem: -11, ger: -8 }, yon: [.5, .4], sonuc: 'Komutanlar istediklerinin yarısını aldı.' },
    { ad: 'Sivil irade üstündür de', etki: { ord: -5, dem: 7, oy: { genc: 1.2, memur: .8 } }, yon: [-.6, -.3], sonuc: 'Cesur bir cümle. Ankara geceyi ışıklar açık geçirdi.' }],
  gidis: { ord: 6, dem: -4 },
  muhalefet: [
    { ad: 'Demokrasiden yana tavır al', etki: { dem: 6, ord: -2, oy: { genc: 1, memur: .6 } }, sonuc: 'Tutanaklara altın harflerle geçti.' },
    { ad: 'Millî mutabakat öner', etki: { ord: 9, ger: -5, kay: -1, il: { AP: 4, CHP: 4, CGP: 4 } }, sonuc: 'Teklifiniz Çankaya\'da ciddiye alındı.' }] },
{ id: 'genel_secim', simge: 'sandik', ust: 'MİLLET KARAR VERİYOR', ad: '5 Haziran 1977: Genel seçim',
  metin: 'Son mitingler bitti, meydanlar süpürüldü. Milyonlarca seçmen sabahın erken saatinden itibaren sandık başında. Dört yılın hesabı bugün görülüyor.',
  secenek: [{ ad: 'Sandıkları aç', etki: {}, sonuc: '', yap: (S, A) => A.secimYap(S) }] },
];
export const OLAY = Object.fromEntries(OLAYLAR.map(o => [o.id, o]));
