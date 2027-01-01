// Başarımlar. Koşullar yalnızca oyun durumundan (S) okunur; DOM bilmez. Kazanılanlar bu cihazda oyunlar arasında birikir.
import { kazanan73, onde } from './genel.js';
import { iktidarda, basbakanMi, ortaklar, hukumetVar, partiBirligi, oyOrani } from './motor.js';
import { OYNANIR, PARTILER, BAKANLIKLAR } from './partiler.js';
import { sizinki } from './yerel.js';

const BUYUK = ['istanbul', 'ankara', 'izmir'];
const s = (S, ad) => S.sayac?.[ad] || 0;
const bakan = S => iktidarda(S) ? BAKANLIKLAR.filter(b => S.hukumet.bakanlik[b.id] === S.parti).length : 0;
const bakanlikta = (S, ...l) => iktidarda(S) && l.every(id => S.hukumet.bakanlik[id] === S.parti);
const kabinede = (S, ...l) => hukumetVar(S) && iktidarda(S) && l.every(p => S.hukumet.uyeler.includes(p));
const cikardigi = S => Object.values(S.yasalar).filter(y => y.sahibi === S.parti).length;
const grupla = S => Object.values(S.grup || {});
const son = (S, ...l) => S.bitti && l.includes(S.son?.id);
const ilAldi = S => Object.keys(S.sonSecim?.il || {}).filter(i => onde(S.sonSecim.il[i].oy) === S.parti);
const oyu = S => S.sonSecim?.oy[S.parti] ?? 0;
const program = S => OYNANIR[S.parti].program.filter(id => S.yasalar[id]).length;

export const BOLUMLER = { hukumet: 'Hükûmet', bakanlik: 'Bakanlıklar', meclis: 'Meclis grubu', kursu: 'Gensoru ve yasa', sandik: 'Sandık', ulke: 'Ülke', dis: 'Dış siyaset', parti: 'Parti ve liderlik', son: 'Dönem sonu' };
// derece: 1 bronz, 2 gümüş, 3 altın
const b = (bolum, id, derece, ad, aciklama, tamam) => ({ bolum, id, derece, ad, aciklama, tamam });
const vekil = (n, derece, ad) => b('meclis', 'vekil' + n, derece, ad, `Mecliste ${n} vekile ulaşın`, S => S.sandalye[S.parti] >= n);
const bakanlik = (n, derece, ad) => b('bakanlik', 'bakan' + n, derece, ad, n === 16 ? 'Kabinedeki 16 bakanlığın hepsini alın' : `Bir kabinede ${n} bakanlık alın`, S => bakan(S) >= n);
const koltuk = (id, derece, ad, yer) => b('bakanlik', 'b_' + id, derece, ad, `${yer} Bakanlığını alın`, S => bakanlikta(S, id));
const bitir = p => b('son', 'bitir_' + p, 1, `${PARTILER[p].kisa} defteri`, `${PARTILER[p].kisa} ile dönemi sonuna kadar oynayın`, S => S.parti === p && S.bitti && !['darbe', 'koltuk'].includes(S.son?.id));

export const BASARIMLAR = [
  b('hukumet', 'huk_gir', 1, 'Kabine kapısı açıldı', 'İlk kez bir hükûmete girin', S => iktidarda(S) && hukumetVar(S)),
  b('hukumet', 'huk_kur', 2, 'İlk hükûmetim', 'Başbakan olarak ilk hükûmetinizi kurun', S => basbakanMi(S) && hukumetVar(S)),
  b('hukumet', 'huk_ortak', 1, 'Kilit ortak', 'Başbakanlığı başkasına bırakıp ortak olarak hükûmete girin', S => iktidarda(S) && hukumetVar(S) && !basbakanMi(S)),
  b('hukumet', 'huk_tek', 3, 'Ortaksız masa', 'Tek başınıza hükûmet kurun', S => basbakanMi(S) && hukumetVar(S) && !ortaklar(S).length),
  b('hukumet', 'huk_cogunluk', 3, 'Kimseye muhtaç değil', '226 ve üstü vekille tek başınıza hükûmet olun', S => basbakanMi(S) && hukumetVar(S) && !ortaklar(S).length && S.sandalye[S.parti] >= 226),
  b('hukumet', 'huk_2', 1, 'İkinci bahar', 'Aynı dönemde iki kez güvenoyu alın', S => S.karne.guvenoyu >= 2),
  b('hukumet', 'huk_4', 2, 'Kabine ustası', 'Aynı dönemde dört kez güvenoyu alın', S => S.karne.guvenoyu >= 4),
  b('hukumet', 'huk_dortlu', 2, 'Kalabalık sofra', 'Dört ya da daha çok partili bir hükûmette yer alın', S => iktidarda(S) && S.hukumet.uyeler.length >= 4),
  b('hukumet', 'huk_buyuk', 3, 'Kimse inanmamıştı', 'CHP ile AP\'yi aynı kabinede buluşturun', S => kabinede(S, 'CHP', 'AP')),
  b('hukumet', 'huk_74', 1, '1974 ortaklığı', 'CHP ile MSP\'nin birlikte olduğu bir hükûmette yer alın', S => kabinede(S, 'CHP', 'MSP')),
  b('hukumet', 'huk_mc', 1, 'Cephe hükûmeti', 'AP, MSP, CGP ve MHP\'nin birlikte olduğu bir hükûmette yer alın', S => kabinede(S, 'AP', 'MSP', 'CGP', 'MHP')),
  b('hukumet', 'ikt12', 1, 'Bir yıl koltukta', 'Toplam 12 ay hükûmette kalın', S => S.karne.iktidarAy >= 12),
  b('hukumet', 'ikt24', 2, 'İki yıl koltukta', 'Toplam 24 ay hükûmette kalın', S => S.karne.iktidarAy >= 24),
  b('hukumet', 'ikt36', 3, 'Koltuğun şeklini alan', 'Toplam 36 ay hükûmette kalın', S => S.karne.iktidarAy >= 36),
  b('hukumet', 'bas12', 2, 'Sayın Başbakan', 'Toplam 12 ay başbakanlıkta kalın', S => S.karne.basbakanAy >= 12),
  b('hukumet', 'bas24', 3, 'Başbakanlık Konutu', 'Toplam 24 ay başbakanlıkta kalın', S => S.karne.basbakanAy >= 24),
  b('hukumet', 'uzun_ortaklik', 2, 'Uyumlu evlilik', 'Ortaklı bir hükûmeti 18 ay ayakta tutun', S => iktidarda(S) && ortaklar(S).length > 0 && S.ay - S.hukumet.ay >= 18),
  b('hukumet', 'guven_ortak', 2, 'Sözü senet', 'Bir ortağın güvenini 90\'a çıkarın', S => ortaklar(S).some(p => S.hukumet.sadakat[p] >= 90)),
  b('hukumet', 'istifa', 1, 'Şapkayı alıp gitmek', 'Başbakanken kendi isteğinizle istifa edin', S => s(S, 'istifa') > 0),
  b('hukumet', 'cekil', 1, 'Masadan kalktık', 'Bir ortaklıktan çekilin', S => s(S, 'cekil') > 0),

  bakanlik(1, 1, 'İlk makam odası'), bakanlik(3, 1, 'Üç mühür'), bakanlik(5, 1, 'Kabinede söz sahibi'), bakanlik(8, 2, 'Kabinenin yarısı'), bakanlik(12, 2, 'Aslan payı'), bakanlik(16, 3, 'Bütün mühürler'),
  koltuk('icisleri', 1, 'Asayiş bizde', 'İçişleri'), koltuk('disisleri', 1, 'Hariciye', 'Dışişleri'), koltuk('maliye', 1, 'Kasanın anahtarı', 'Maliye'), koltuk('savunma', 1, 'Karargâh kapısı', 'Millî Savunma'),
  koltuk('egitim', 1, 'Kara tahta', 'Millî Eğitim'), koltuk('sanayi', 1, 'Baca tütüyor', 'Sanayi ve Teknoloji'), koltuk('tarim', 1, 'Bereket', 'Gıda, Tarım'),
  b('bakanlik', 'uc_kilit', 2, 'Üç kilit bir cepte', 'İçişleri, Dışişleri ve Maliye\'yi aynı kabinede alın', S => bakanlikta(S, 'icisleri', 'disisleri', 'maliye')),
  b('bakanlik', 'bak_toplam', 2, 'Devleti tanıyan kadro', 'Aynı dönemde on iki ayrı bakanlıkta görev alın', S => BAKANLIKLAR.filter(x => s(S, 'b_' + x.id)).length >= 12),

  vekil(10, 1, 'Grup kurduk'), vekil(25, 1, 'İki sıra doldu'), vekil(50, 1, 'Elli rozet'), vekil(75, 2, 'Kulisin ağırlığı'), vekil(100, 2, 'Yüzler kulübü'), vekil(150, 2, 'Salonun üçte biri'), vekil(200, 2, 'Ana gövde'), vekil(226, 3, 'Salt çoğunluk'), vekil(300, 3, 'Anayasa çoğunluğu'),
  b('meclis', 'vekil_kat', 2, 'Katlayarak geldik', '1973\'teki vekil sayınızı ikiye katlayın', S => S.sandalye[S.parti] >= PARTILER[S.parti].sandalye * 2),
  b('meclis', 'vekil_artis', 1, 'Kapımız açık', 'Seçim olmadan 10 vekil kazanın', S => S.sandalye[S.parti] - (S.sonSecim?.sandalye[S.parti] ?? PARTILER[S.parti].sandalye) >= 10),
  b('meclis', 'birinci_grup', 2, 'En kalabalık sıra', 'Meclisin en büyük grubu olun (1973\'te birinci değildiniz)', S => S.parti !== 'CHP' && Object.keys(S.sandalye).every(p => p === S.parti || S.sandalye[p] < S.sandalye[S.parti])),

  b('kursu', 'gens_ver', 1, 'Söz bizde', 'İlk gensorunuzu verin', S => s(S, 'gensoru') >= 1),
  b('kursu', 'gens_3', 2, 'Kürsüden inmeyen', 'Aynı dönemde üç gensoru verin', S => s(S, 'gensoru') >= 3),
  b('kursu', 'gens_dusur', 3, 'Hükûmet düşüren', 'Verdiğiniz gensoruyla hükûmeti düşürün', S => s(S, 'gensoruDusur') >= 1),
  b('kursu', 'gens_atlat', 1, 'Fırtına geçti', 'Hakkınızdaki bir gensoruyu atlatın', S => s(S, 'gensoruAtlat') >= 1),
  b('kursu', 'gens_atlat3', 2, 'Eski kurt', 'Aynı dönemde üç gensoru atlatın', S => s(S, 'gensoruAtlat') >= 3),
  b('kursu', 'yasa1', 1, 'Resmî Gazete\'de adımız', 'İlk yasanızı çıkarın', S => cikardigi(S) >= 1),
  b('kursu', 'yasa5', 2, 'Çalışkan grup', 'Beş yasa çıkarın', S => cikardigi(S) >= 5),
  b('kursu', 'yasa10', 3, 'Kanun yapıcı', 'On yasa çıkarın', S => cikardigi(S) >= 10),
  b('kursu', 'yasa_muh', 2, 'Muhalefetten yasa', 'Hükûmette değilken bir yasa çıkarın', S => s(S, 'yasaMuhalefet') >= 1),
  b('kursu', 'kilpayi', 2, 'Üç oy farkla', 'Kendi teklifinizi en çok üç oy farkla geçirin', S => s(S, 'kilpayi') >= 1),
  b('kursu', 'butce', 1, 'Bütçe geçti', 'Hükûmetteyken bütçeyi Meclisten geçirin', S => s(S, 'butce') >= 1),
  b('kursu', 'butce3', 2, 'Üç bütçe', 'Aynı dönemde üç bütçe geçirin', S => s(S, 'butce') >= 3),
  b('kursu', 'protokol3', 2, 'Sözünün eri', 'Protokolden üç maddeyi yasalaştırın', S => S.karne.protokol >= 3),
  b('kursu', 'program3', 2, 'Programın yarısı', 'Parti programınızdan üç maddeyi yasalaştırın', S => program(S) >= 3),
  b('kursu', 'program_tam', 3, 'Yazdığımızı yaptık', 'Parti programınızın bütün maddelerini yasalaştırın', S => program(S) === OYNANIR[S.parti].program.length),

  b('kursu', 'senato3', 2, 'İki meclisten de geçti', 'Aynı dönemde üç yasayı Senatodan geçirin', S => s(S, 'senato') >= 3),
  b('kursu', 'israr', 3, 'Son söz Meclisin', 'Senatonun geri çevirdiği bir yasayı salt çoğunlukla yeniden geçirin', S => s(S, 'israr') > 0),

  b('sandik', 'yerel1', 1, 'Belediye bizim', 'Yerel seçimde en az bir büyük şehri kazanın', S => sizinki(S).length >= 1),
  b('sandik', 'yerel6', 2, 'Yarısı bizim', 'On iki şehrin altısını kazanın', S => sizinki(S).length >= 6),
  b('sandik', 'yerel_uc', 3, 'Üç büyük kent', 'İstanbul, Ankara ve İzmir\'i birlikte kazanın', S => BUYUK.every(id => sizinki(S).some(c => c.id === id))),
  b('sandik', 'il1', 1, 'Haritada bir leke', 'Bir genel seçimde en az bir ilde birinci olun', S => ilAldi(S).length >= 1),
  b('sandik', 'il10', 1, 'On ilin birincisi', 'Bir genel seçimde 10 ilde birinci olun', S => ilAldi(S).length >= 10),
  b('sandik', 'il34', 2, 'Haritanın yarısı', 'Bir genel seçimde 34 ilde birinci olun', S => ilAldi(S).length >= 34),
  b('sandik', 'il50', 3, 'Haritayı boyadık', 'Bir genel seçimde 50 ilde birinci olun', S => ilAldi(S).length >= 50),
  b('sandik', 'il_cevir', 2, 'Kale düştü', '1973\'te başkasının birinci olduğu 8 ili alın', S => ilAldi(S).filter(i => kazanan73(i) !== S.parti).length >= 8),
  b('sandik', 'il_istanbul', 2, 'Boğaz\'ın iki yakası', 'Genel seçimde İstanbul\'da birinci olun', S => ilAldi(S).includes('istanbul')),
  b('sandik', 'miting12', 1, 'Otobüsün lastiği eridi', '1977 kampanyasında 12 ilde miting yapın', S => s(S, 'miting') >= 12),
  b('sandik', 'ortakliste', 2, 'Aynı pusulada', 'Bir partiyle ortak liste kurun', S => s(S, 'ortakliste') > 0),
  b('kursu', 'radyo', 1, 'Radyoda hepsi sustu', 'Çok konuşulan bir radyo konuşması yapın', S => s(S, 'radyo') > 0),

  b('sandik', 'erken', 1, 'Sandık erken geldi', 'Bir erken seçim yaşayın', S => !!S.sonSecim && (S.secim > 1 || !S.sonSecim.final)),
  b('sandik', 'sec_birinci', 2, 'Birinci parti', 'Bir genel seçimden birinci çıkın', S => !!S.sonSecim && Object.keys(S.sonSecim.sandalye).every(p => p === S.parti || S.sonSecim.sandalye[p] < S.sonSecim.sandalye[S.parti])),
  b('sandik', 'sec_kat', 3, 'Herkesi şaşırttı', 'Bir genel seçimde 1973 oyunuzu ikiye katlayın', S => oyu(S) >= PARTILER[S.parti].oy * 2),
  b('sandik', 'sec_10', 1, 'Çift haneli', 'Bir genel seçimde %10\'u geçin', S => oyu(S) >= 10),
  b('sandik', 'sec_40', 3, 'Yüzde kırk', 'Bir genel seçimde %40\'ı geçin', S => oyu(S) >= 40),

  b('ulke', 'enf10', 3, 'Fiyatlar durdu', 'Hükûmetteyken enflasyonu %10\'un altına indirin', S => iktidarda(S) && S.enf < 10),
  b('ulke', 'dov3', 2, 'Kasada döviz var', 'Hükûmetteyken döviz rezervini 3 milyar dolara çıkarın', S => iktidarda(S) && S.dov >= 3000),
  b('ulke', 'butce_arti', 2, 'Denk bütçe', 'Hükûmetteyken bütçeyi fazlaya geçirin', S => iktidarda(S) && S.but > 0),
  b('ulke', 'huzur', 3, 'Sokakta çocuk sesi', '1975 ve sonrasında sokak gerilimini 20\'nin altına indirin', S => S.ay >= 15 && S.ger < 20),
  b('ulke', 'dem80', 2, 'Açık rejim', 'Demokrasiyi 80\'e çıkarın', S => S.dem >= 80),
  b('ulke', 'ord85', 1, 'Kışla sakin', 'Ordunun sabrını 85\'e çıkarın', S => S.ord >= 85),
  b('ulke', 'ucurum', 2, 'Uçurumun kıyısından', 'Ordunun sabrı 20\'nin altına inmişken 45\'in üstüne çıkarın', S => s(S, 'ucurum') > 0 && S.ord > 45),
  b('ulke', 'muhtira', 2, 'Son çıkıştan döndük', 'Muhtıra almışken dönemi tamamlayın', S => s(S, 'muhtira') > 0 && S.bitti && !['darbe', 'koltuk'].includes(S.son?.id)),
  b('ulke', 'komutan', 1, 'Karargâhta hatırı var', 'Komutanlarla ilişkiyi 80\'e çıkarın', S => S.kom >= 80),
  b('ulke', 'gruplar', 2, 'Herkesle konuşan', 'Bütün baskı gruplarının güvenini 50\'nin üstünde tutun', S => S.ay >= 6 && grupla(S).length > 0 && grupla(S).every(v => v >= 50)),

  b('dis', 'harekat', 1, 'Garantör', 'Hükûmetteyken Kıbrıs\'a harekât kararı alın', S => s(S, 'harekat') > 0),
  b('dis', 'kanton', 3, 'Masada kazanan', 'Kıbrıs için Cenevre\'de anlaşma imzalayın', S => S.kibris === 'kanton'),
  b('dis', 'diplomasi', 2, 'Londra hattı', 'Kıbrıs bunalımını harekâtsız atlatın', S => S.kibris === 'diplomasi'),
  b('dis', 'hashas', 1, 'Afyon\'un yüzü güldü', 'Hükûmetteyken haşhaş yasağını kaldırın', S => s(S, 'hashas') > 0),
  b('dis', 'denge', 3, 'İki kutup arasında', 'ABD, SSCB ve AET ile ilişkileri birlikte 60\'ın üstüne çıkarın', S => S.abd >= 60 && S.ssc >= 60 && S.aet >= 60),
  b('dis', 'ege', 2, 'Ege\'de sakin su', '1975 ve sonrasında Ege gerginliğini 25\'in altına indirin', S => S.ay >= 15 && S.yun < 25),

  b('parti', 'birlik90', 2, 'Tek yumruk', 'Parti birliğini 90\'a çıkarın', S => partiBirligi(S) >= 90),
  b('parti', 'dost', 2, 'Kırk yıllık dost', 'Bir partiyle ilişkinizi 90\'a çıkarın', S => Object.keys(S.iliski).some(p => p !== 'BGS' && S.sandalye[p] && S.iliski[p] >= 90)),
  b('parti', 'herkesle', 3, 'Kimseyle küs değil', 'Ana partilerin hepsiyle ilişkinizi 55\'in üstünde tutun', S => ['CHP', 'AP', 'MSP', 'DP', 'CGP', 'MHP'].every(p => p === S.parti || S.iliski[p] >= 55)),
  b('parti', 'kopma', 1, 'Sırtımızdan vurdular', 'Partinizden bir kanat kopsun, yine de dönemi tamamlayın', S => S.bitti && !['darbe', 'koltuk'].includes(S.son?.id) && S.ayrilik?.kopma !== null && S.ayrilik?.kopma !== undefined),
  b('parti', 'cati', 2, 'Tek çatı', 'Küçük bir partiyi kendi partinizle birleştirin', S => s(S, 'birlesme') > 0),
  b('parti', 'zincir3', 1, 'Dün bugünün içinde', 'Aynı dönemde eski kararlarınızın üç sonucuyla karşılaşın', S => s(S, 'zincir') >= 3),
  b('parti', 'helal', 2, 'Eski defter kapandı', 'Size kırgın bir liderle aranızı düzeltin', S => s(S, 'helal') > 0),

  b('parti', 'kurultay', 2, 'Delege sayımı', 'Kurultayda karşınıza çıkan adayı yenin', S => s(S, 'kurultay') > 0),
  b('parti', 'gorusme5', 1, 'Kahvesi bol siyaset', 'Aynı dönemde liderlerle beş kez görüşün', S => s(S, 'gorusme') >= 5),
  b('parti', 'ikna3', 2, 'Gönül alan', 'Liderlerle üç görüşmeyi istediğiniz gibi bitirin', S => s(S, 'ikna') >= 3),
  b('parti', 'koltuk', 1, 'Eski genel başkan', 'Genel başkanlığı kurultayda kaybedin', S => son(S, 'koltuk')),

  ...Object.keys(OYNANIR).map(bitir),
  b('son', 'hepsi', 3, 'Altı kürsü, bir dönem', 'Altı partinin her biriyle dönemi bitirin', (S, k) => Object.keys(OYNANIR).every(p => k?.['bitir_' + p])),
  b('son', 'zor', 2, 'Zoru seçen', 'Zor kademede dönemi bitirin', S => S.bitti && S.zorluk === 'zor' && !['darbe', 'koltuk'].includes(S.son?.id)),
  b('son', 'zor50', 3, 'Çelik sinir', 'Zor kademede 50 puanın üstüne çıkın', S => S.bitti && S.zorluk === 'zor' && S.son?.puan >= 50),
  b('son', 'puan60', 2, 'Takdir belgesi', 'Dönemi en az 60 puanla bitirin', S => S.bitti && S.son?.puan >= 60),
  b('son', 'puan80', 3, 'Tarih kitabı', 'Dönemi en az 80 puanla bitirin', S => S.bitti && S.son?.puan >= 80),
  b('son', 'hedef', 3, 'Dört hedef dört isabet', 'Partinizin bütün dönem hedeflerine ulaşın', S => S.bitti && (S.son?.hedefler || []).length > 0 && S.son.hedefler.every(h => h.tamam)),
  b('son', 'tek_son', 3, 'Koalisyonsuz yarın', '1977\'de tek başına iktidar çıkarın', S => son(S, 'tekbasina')),
  b('son', 'kilit_son', 2, 'Anahtar cepte', 'Dönemi vazgeçilmez ortak olarak bitirin', S => son(S, 'kilit')),
  b('son', 'darbe', 1, 'Radyoda marşlar', 'Dönem bir darbeyle yarıda kalsın', S => son(S, 'darbe')),
];
export const BASARIM = Object.fromEntries(BASARIMLAR.map(x => [x.id, x]));

// Oyun durumuna bakar, bu oyunda yeni hak edilenleri S.basarim'e ekler. kasa: daha önce kazanılanlar { id: {...} }
export function basarimTara(S, kasa = {}) {
  const yeni = [], bilinen = { ...kasa };
  for (const x of BASARIMLAR) if (!S.basarim.includes(x.id)) {
    let ok = false; try { ok = !!x.tamam(S, bilinen); } catch { /* eksik alanlı eski kayıt */ }
    if (ok) { S.basarim.push(x.id); bilinen[x.id] ??= 1; yeni.push(x.id); }
  }
  return yeni;
}

/* ---------- cihazdaki kasa ---------- */
const KASA = 'ahdem-guvenoyu-basarim';
export function kasaOku(depo) {
  try { const k = JSON.parse(depo.getItem(KASA)); return k && typeof k === 'object' && !Array.isArray(k) ? Object.fromEntries(Object.entries(k).filter(([id, v]) => BASARIM[id] && v && typeof v === 'object')) : {}; } catch { return {}; }
}
// Yeni kazanılanları kasaya yazar, kasada daha önce olmayanları döndürür
export function kasaYaz(depo, S, idler, zaman) {
  const k = kasaOku(depo), ilk = idler.filter(id => !k[id]); if (!ilk.length) return [];
  for (const id of ilk) k[id] = { zaman, parti: S.parti };
  try { depo.setItem(KASA, JSON.stringify(k)); } catch { /* depo kapalı: bu oyunda yine görünür */ }
  return ilk;
}
