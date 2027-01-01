// Ordu hattı: komutanlarla ilişki (S.kom), şûra, mektup, muhtıra ve darbeden önceki son çıkış.
import { rast, hukumetVar, iktidarda, tarih } from './motor.js';

export const DARBE = 12, MUHTIRA = 20, MEKTUP = 28, RAHATSIZ = 45;
export const ASAMALAR = ['Sakin', 'Rahatsız', 'Mektup', 'Muhtıra', 'Darbe eşiği'];
export const asama = S => S.ord >= RAHATSIZ ? 0 : S.ord >= MEKTUP ? 1 : S.ord >= MUHTIRA ? 2 : S.ord > DARBE + 2 ? 3 : 4;
export function orduIslet(S) { S.kom = Math.max(0, Math.min(100, S.kom + (48 - S.kom) * .025 - (hukumetVar(S) ? 0 : .3))); }
// Ayın ordu olayları. Muhtıra daima sıranın başındadır
export function orduOlaylari(S, q) {
  if (S.ord < MUHTIRA && !S.bekle.muhtira) { S.bekle.muhtira = 11; S.sayac.muhtira = (S.sayac.muhtira || 0) + 1; q.unshift('muhtira'); return; }
  if (tarih(S.ay).ay === 7 && iktidarda(S) && rast(S) < .8) q.push('sura');
}
export const ORDU_OLAYLARI = [
{ id: 'muhtira', simge: 'kalkan', ust: 'RADYO BU KEZ OKUDU', ad: 'Komutanlar muhtıra verdi',
  metin: 'Saat 13.00 bülteninde kuvvet komutanlarının imzasını taşıyan bir bildiri okundu. "Anarşi ve kardeş kavgası derhâl durdurulmazsa" diye başlayan cümlenin sonu, 12 Mart\'ı yaşayan herkese tanıdık. Bu, tanklar çıkmadan önceki son uyarı.',
  iktidar: [
    { ad: 'Hükûmetin istifasıyla yolu aç', etki: { ord: 24, kom: 6, mer: -5 }, not: 'Hükûmet düşer, görev yeniden dağıtılır.', yap: (S, A) => { A.hukumetDussun(S, 'muhtira'); }, sonuc: 'Şapkanızı alıp Çankaya\'ya çıktınız. Akşam tankların motoru sustu.' },
    { ad: 'Bütün partilerle millî mutabakat kur', etki: { kay: -3, ord: 15, ger: -6, ortak: -5, il: { CHP: 4, AP: 4 } }, sonuc: 'Liderler gece yarısı aynı metne imza attı. Komutanlar metni iki kere okudu.' },
    { ad: 'Sıkıyönetimi bütün yurda yay', etki: { ord: 16, kom: 8, dem: -15, ger: -10, oy: { genc: -1.6, isci: -.8 } }, yon: [.5, .6], sonuc: 'Komutanlar sokağı aldı. Sandık kaldı, ama gölgesi uzadı.' },
    { ad: 'Karargâha git, yüz yüze konuş', etki: { kay: -1 }, not: S => `Komutanlarla ilişkiniz ${S.kom >= 55 ? 'iyi, sonuç alabilirsiniz' : 'zayıf, kapıdan dönebilirsiniz'}.`, goster: S => hukumetVar(S), yap: (S, A) => { const ok = S.kom + (rast(S) - .5) * 24 >= 54, e = ok ? { ord: 17, kom: 4 } : { ord: 4, kom: -4 }; A.etkiUygula(S, e); S.ekran = { tur: 'sonuc', baslik: ok ? 'Karargâhtan anlaşmayla çıktınız' : 'Karargâh kapısı soğuktu', metin: ok ? 'Üç saat konuştunuz. Bildiri geri çekilmedi ama devamı gelmedi.' : 'Dinlediler, not aldılar, cevap vermediler. Dönüş yolunda kimse konuşmadı.', etki: { kay: -1, ...e } }; }, sonuc: '' },
    { ad: '"Milletin verdiğini ancak millet alır" de', etki: { dem: 9, ord: -3, kom: -12, oy: { genc: 1.4, memur: .9, isci: .8 } }, not: 'Ordunun sabrı kendiliğinden düzelmezse darbe gelir.', yon: [-.3, -.4], sonuc: 'Meclis ayakta alkışladı. O gece kimse evine gitmedi.' }],
  gidis: { ord: 9 },
  muhalefet: [
    { ad: 'Seçilmiş hükûmetin yanında dur', etki: { dem: 7, kom: -8, ord: -2, oy: { memur: .8, genc: 1 }, huk: .5 }, sonuc: 'Muhalefet sıralarından gelen alkış, hükûmet sıralarını şaşırttı.' },
    { ad: 'Hükûmeti istifaya çağır', etki: { ord: 8, dem: -4, kom: 4, huk: -1.2 }, yon: [.2, .3], sonuc: 'Komutanlar sizi not etti. Tarihçiler de.' },
    { ad: 'Ortak bildiri için liderleri topla', etki: { kay: -2, ord: 7, dem: 3, ger: -4, il: { CHP: 3, AP: 3 } }, sonuc: 'Bütün partilerin imzası aynı kâğıtta. Kışla bir adım geri attı.' }] },
{ id: 'sura', simge: 'kalkan', ust: 'AĞUSTOSTA TERFİ TELAŞI', ad: 'Yüksek Askerî Şûra toplandı',
  metin: 'Terfi ve emeklilik listeleri önünüzde. Komutanlar kendi sıralarının bozulmamasını istiyor. Partinizden bazı isimler ise "sivil irade imza makamı değildir" diyor.',
  iktidar: [
    { ad: 'Listeyi olduğu gibi imzala', etki: { kom: 11, ord: 4, dem: -2 }, yon: [.1, .2], sonuc: 'Tören on dakika sürdü. Karargâh memnun ayrıldı.' },
    { ad: 'İki ismi tartışmaya aç', etki: { kom: -3, dem: 1, kay: 1 }, sonuc: 'Bir isim değişti, bir isim kaldı. İki taraf da kazandığını söyledi.' },
    { ad: 'Kendi listeni dayat', etki: { kom: -13, ord: -5, dem: 3, mer: 4 }, yon: [-.3, -.2], sonuc: 'İmzalar atıldı, selamlar kısaldı.' }],
  muhalefet: [{ ad: 'Gelişmeyi izle', etki: {}, sonuc: 'Listeler Resmî Gazete\'de çıktı.' }] },
{ id: 'komutan_yemegi', genel: 1, tekrar: 15, simge: 'kalkan', kosul: S => S.ay > 4, ust: 'ORDUEVİNDE AKŞAM YEMEĞİ', ad: 'Komutanlardan davet',
  metin: 'Genelkurmay sizi ve birkaç siyasetçiyi orduevine çağırdı. Resmî bir gündem yok. Davetin kendisi gündem.',
  secenek: [
    { ad: 'Git, dinle', etki: { kom: 7, oy: { genc: -.5 } }, sonuc: 'Çorbadan sonra anarşi, tatlıdan sonra anayasa konuşuldu.' },
    { ad: 'Git, sivil iradeyi anlat', etki: { kom: -2, dem: 3, kay: -1, ord: 3 }, sonuc: 'Masada uzun bir sessizlik oldu. Sonra biri "haklısınız" dedi.' },
    { ad: 'Kibarca özür dile', etki: { kom: -5, dem: 2, oy: { memur: .4 } }, sonuc: 'Sandalyeniz boş kaldı. Herkes boş sandalyeye baktı.' }] },
{ id: 'emekli_pasa', genel: 1, tekrar: 20, simge: 'kalkan', kosul: S => S.ay > 6, ust: 'ÜNİFORMADAN ROZETE', ad: 'Emekli general partiye girmek istiyor',
  metin: 'Geçen yıl emekli olan bir general üyelik formunu doldurdu, listede üst sıra istiyor. Silah arkadaşları izliyor. Parti gençliği ise soğuk bakıyor.',
  secenek: [
    { ad: 'Törenle rozetini tak', etki: { kom: 8, mer: -3, oy: { memur: .7, genc: -.8 } }, yon: [.1, .2], sonuc: 'Rozeti kendi eliyle düzeltti. Salonda yarısı ayağa kalktı.' },
    { ad: 'Sıradan üye gibi kaydet', etki: { kom: -1, mer: 3 }, sonuc: 'Aidatını ödedi, mahalle toplantısına gitti. Kimse şikâyetçi değil.' },
    { ad: 'Kadro dolu de', etki: { kom: -6, dem: 1, oy: { genc: .8 } }, sonuc: 'Ertesi hafta başka bir partinin önünde fotoğrafı çıktı.' }] },
{ id: 'kisla_bildiri', genel: 1, tekrar: 16, simge: 'gazete', kosul: S => S.ord < 46, ust: 'İMZASIZ BİLDİRİ', ad: 'Kışlada elden ele dolaşan kâğıt',
  metin: 'Genç subaylar arasında "Siyasetçi beceremiyor" diye başlayan bir bildiri dolaşıyor. Gazetecinin biri size bir kopyasını getirdi.',
  secenek: [
    { ad: 'Kâğıdı Genelkurmaya ver', etki: { kom: 6, ord: 4, dem: -1 }, sonuc: 'Teşekkür ettiler. Yazanı bulup bulmadıklarını söylemediler.' },
    { ad: 'Kürsüden oku, hesap sor', etki: { kom: -7, dem: 5, ord: -3, oy: { memur: .7, genc: .6 } }, yon: [-.3, -.3], sonuc: 'Meclis buz kesti. Ertesi gün bütün gazeteler tam metin yayımladı.' },
    { ad: 'Sakla, liderlerle paylaş', etki: { kay: -1, ord: 5, il: { CHP: 3, AP: 3 } }, sonuc: 'Dört lider aynı kâğıda baktı. Kavga bir hafta ertelendi.' }] },
];
