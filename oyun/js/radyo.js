// Radyo ve TRT konuşması: konu, ton, hedef ve kapanış seçilir, metin parça parça kurulur. DOM bilmez.
// S.radyo = { konu, ton, hedef, kapanis, donus: 'masa' | 'kampanya', sonuc: { puan, derece, etki } | null }
import { gurultu, iktidarda, basbakanMi, hukumetVar, ortaklar, etkiUygula, haber } from './motor.js';
import { PARTILER } from './partiler.js';
import { KONULAR, konuUyumu } from './genel.js';
import { say } from './hafiza.js';

const KESIM = { ekmek: ['isci', 'memur'], toprak: ['koylu'], is: ['isci', 'tuccar'], hizmet: ['koylu', 'esnaf'], huzur: ['esnaf', 'memur'], maneviyat: ['esnaf', 'koylu'] };
const GOVDE = {
  ekmek: { sakin: 'Pazar filesinin ağırlığını hepimiz biliyoruz. Ücretle fiyat arasındaki farkı nasıl kapatacağımızı tek tek anlatacağım.', umutlu: 'Çarşıdan dolu fileyle dönülen günler uzak değil. Üretim artarsa sofra da büyür.', sert: 'Etiketler her sabah değişiyor, ama cevap veren yok. Bu millet sabrının sonuna geldi.', alayci: 'Zam haberlerini artık hava durumundan sonra veriyorlar. Yarın da yer yer sağanak zam bekleniyor.' },
  toprak: { sakin: 'Köylü fiyatı hasattan önce bilmeli. Ofis alım yerlerini vaktinde açmalı, kredi ekim zamanı çıkmalı.', umutlu: 'Suyu tarlaya, makineyi köye ulaştırdığımız gün Anadolu kendini de komşusunu da doyurur.', sert: 'Ekini biçen alacaklı, satan kazançlı. Bu düzen değişecek.', alayci: 'Taban fiyatı öyle bir tabana indi ki köylü artık kazmayla arıyor.' },
  is: { sakin: 'Her ile yetecek bir yatırım sıralaması hazırladık. Hangi fabrikanın nereye, neden kurulacağını söylüyoruz.', umutlu: 'Almanya trenine binen gençler bir gün aynı trenle dönecek, çünkü burada iş olacak.', sert: 'Temel atılıyor, bina yükselmiyor. Gençler kahvede beklemekten yoruldu.', alayci: 'O kadar çok temel atıldı ki memleketin altı fabrika dolu, üstü bomboş.' },
  hizmet: { sakin: 'Yolu olmayan köyün listesini çıkardık. Sıra, hatıra göre değil ihtiyaca göre belirlenecek.', umutlu: 'Karın kapattığı yol açılacak, okulun sobası yanacak. Bunlar büyük sözler değil, yapılabilir işler.', sert: 'Hasta kızakla taşınıyorsa kürsüde kalkınmadan söz etmeye kimsenin hakkı yok.', alayci: 'Yol haritada var. Gidip bakınca haritanın daha düzgün olduğunu görüyorsunuz.' },
  huzur: { sakin: 'Sokakta can veren her genç hepimizin evladı. Kin dilini bırakmadan bu ateş sönmez.', umutlu: 'Aynı sırada oturan çocuklar yine aynı sırada oturacak. Bu ülke kardeşliği unutmadı.', sert: 'Devlet, vatandaşını kaldırımda koruyamıyorsa önce kendine bakmalı.', alayci: 'Yetkililer olaylara el koyduklarını söylüyor. Elleri epey dolu olmalı, sokak yerinde duruyor.' },
  maneviyat: { sakin: 'Kalkınma yalnız beton değildir. Aileyi, hürmeti ve komşuluğu ayakta tutan bir düzen istiyoruz.', umutlu: 'Kökü derinde olan ağaç fırtınadan korkmaz. Bu milletin kökü sağlamdır.', sert: 'Değerlerimize tepeden bakan siyaset, milletin evine de giremez.', alayci: 'Seçimden seçime örfü hatırlayanlar var. Bayram şekeri gibi, yılda iki gün.' },
};
export const TONLAR = { sakin: { ad: 'Sakin', aciklama: 'Gergin günlerde güven verir' }, umutlu: { ad: 'Umutlu', aciklama: 'İşler yolundaysa daha inandırıcı' }, sert: { ad: 'Sert', aciklama: 'Muhalefette ses getirir, sokağı gerer' }, alayci: { ad: 'Alaycı', aciklama: 'Ya çok tutar ya ters teper' } };
export const KAPANIS = { soz: { ad: 'Söz ver', metin: 'Size tutamayacağım bir söz vermiyorum. Verdiğimin de hesabını bu mikrofonda vereceğim.' }, cagri: { ad: 'Birliğe çağır', metin: 'Hangi partiye oy verirseniz verin, yarın sabah yine aynı sokakta yürüyeceğiz. İyi geceler.' }, soru: { ad: 'Hesap sor', metin: 'Bu soruların cevabını ben değil, siz isteyin. Sandık da, kürsü de onun için var.' } };
export const hedefler = S => ['CHP', 'AP', 'DP', 'MSP', 'CGP', 'MHP'].filter(p => p !== S.parti && S.sandalye[p] > 0 && !ortaklar(S).includes(p));
export function radyoAc(S, donus = 'masa') { S.radyo = { konu: null, ton: null, hedef: null, kapanis: null, donus, sonuc: null }; S.ekran = { tur: 'radyo' }; }
export function parcaSec(S, a, v) {
  const r = S.radyo; if (!r || r.sonuc) return false;
  if (a === 'konu' ? !KONULAR[v] : a === 'ton' ? !TONLAR[v] : a === 'kapanis' ? !KAPANIS[v] : a === 'hedef' ? v !== null && !hedefler(S).includes(v) : true) return false;
  r[a] = v; return true;
}
export const hazir = S => !!(S.radyo.konu && S.radyo.ton && S.radyo.kapanis);
export function metinParcalari(S) {
  const r = S.radyo, l = ['Sayın dinleyiciler, aziz vatandaşlarım.'];
  if (r.konu) l.push(KONULAR[r.konu].slogan); if (r.konu && r.ton) l.push(GOVDE[r.konu][r.ton]);
  if (r.hedef) l.push(r.ton === 'sert' ? `Sayın ${PARTILER[r.hedef].lider}, bu millet sizden nutuk değil cevap bekliyor.` : r.ton === 'alayci' ? `Sayın ${PARTILER[r.hedef].lider} aynı konuda o kadar çok konuştu ki, çözüme sıra gelmedi.` : `Sayın ${PARTILER[r.hedef].lider} ile bu konuda ayrı düşünüyoruz. Farkı siz tartın.`);
  if (r.kapanis) l.push(KAPANIS[r.kapanis].metin); return l;
}
// Rastgelelik dışındaki puan; danışman notu da bundan üretilir
export function beklenen(S) {
  const r = S.radyo, hukumet = basbakanMi(S), muh = !iktidarda(S); let x = 50;
  if (r.konu) x += konuUyumu(S, r.konu) * 9;
  x += { sakin: S.ger > 52 ? 9 : 2, umutlu: S.enf < 20 && S.ger < 50 ? 8 : muh ? 1 : -6, sert: muh ? 7 : -6, alayci: muh ? 3 : -4 }[r.ton] || 0;
  if (r.hedef) x += S.hukumet.uyeler.includes(r.hedef) && hukumetVar(S) ? 5 : hukumet ? -5 : 0;
  x += { soz: r.ton === 'umutlu' ? 5 : 1, cagri: r.ton === 'sakin' ? 6 : r.ton === 'sert' ? -6 : 1, soru: hukumet ? -7 : r.ton === 'sert' ? 6 : 1 }[r.kapanis] || 0;
  return x;
}
export const danismanNotu = S => { const x = beklenen(S); return x > 64 ? 'Metin oturdu. Stüdyodaki teknisyen bile başını salladı.' : x > 54 ? 'Fena değil, tutabilir.' : x > 46 ? 'Parçalar birbirine tam bağlanmıyor.' : 'Bu metin dinleyiciyi inandırmaz, bir daha bakalım.'; };
export function yayinla(S) {
  const r = S.radyo; if (!r || r.sonuc || !hazir(S)) return false;
  const p = beklenen(S) + gurultu(S, r.ton === 'alayci' ? 15 : 7), d = p < 47 ? 0 : p < 62 ? 1 : 2, e = { oy: {} }, y = v => Math.round(v * 10) / 10;
  for (const k of KESIM[r.konu]) e.oy[k] = y([-.5, .6, 1.2][d] / (KESIM[r.konu].length > 1 ? 1 : .7)); if (d && r.konu === 'maneviyat') e.oy.genc = -.4; if (d && r.konu === 'toprak') e.oy.tuccar = -.3;
  e.ger = (r.ton === 'sert' ? 1.5 : r.ton === 'sakin' ? -1.2 : 0) + (r.kapanis === 'cagri' ? -.8 : 0); e.ger = y(e.ger); if (!e.ger) delete e.ger;
  if (d === 2) e.mer = 3; else if (!d) e.mer = -2; if (r.kapanis === 'cagri') e.dem = 1;
  if (r.hedef) e.il = { [r.hedef]: r.ton === 'sert' ? -7 : r.ton === 'alayci' ? -6 : -3 };
  etkiUygula(S, e); r.sonuc = { derece: d, etki: e }; if (d === 2) say(S, 'radyo'); if (S.genel && r.donus === 'kampanya') S.genel.radyo = 1;
  haber(S, `Radyo konuşmanız ${['beğenilmedi', 'dinlendi', 'çok konuşuldu'][d]}.`, d === 2 ? 'iyi' : d ? '' : 'kotu'); return true;
}
export function radyoKapat(S) { const r = S.radyo; if (!r?.sonuc) return false; S.radyo = null; S.ekran = { tur: r.donus }; return r.donus; }
export const radyoUygun = (r, tur) => !r ? tur !== 'radyo' : typeof r === 'object' && ['masa', 'kampanya'].includes(r.donus) && (r.konu === null || !!KONULAR[r.konu]) && (r.ton === null || !!TONLAR[r.ton]) && (r.kapanis === null || !!KAPANIS[r.kapanis]) && (r.hedef === null || !!PARTILER[r.hedef]) && (r.sonuc === null || ([0, 1, 2].includes(r.sonuc?.derece) && !!r.sonuc.etki));
export const RADYO_OLAYLARI = [
{ id: 'radyo_hakki', genel: 1, tekrar: 10, simge: 'megafon', kosul: S => S.ay > 2, ust: 'MİKROFON SİZDE', ad: 'Radyoda on dakika ayrıldı',
  metin: 'TRT, parti liderlerine akşam ajansından sonra on dakikalık konuşma hakkı verdi. Köy odasında da apartman dairesinde de aynı düğme çevrilecek. Metni kendiniz kurun ya da kürsüyü bir arkadaşınıza bırakın.',
  secenek: [
    { ad: 'Metni kendin kur, mikrofona geç', etki: {}, not: 'Konuyu, tonu ve hedefi siz seçersiniz.', yap: S => radyoAc(S), sonuc: '' },
    { ad: 'Grup sözcüsü okusun', etki: { mer: 1, oy: { memur: .2 } }, sonuc: 'Sözcü metni düzgün okudu. Ertesi gün kimse hatırlamadı.' },
    { ad: 'Hakkını genel müdüre iade et', etki: { kay: 1, oy: { koylu: -.3 } }, sonuc: 'O on dakikada Yurttan Sesler çaldı.' }] },
];
