// Oyun kuralları. Arayüzden tamamen bağımsızdır; Node ile test edilir.
import { suruyor as adaSuruyor } from './kibris.js';
import { PARTI_EK, OZEL, SAG, PARTI_OLAYLARI } from './partiye.js';
import { PARTILER, SIRA, HIZIPLER, AI_BLOKLARI, OYNANIR, KESIMLER, YAKINLIK, BAKANLIKLAR, ISTEK, ILISKILER, DANISMANLAR, KURULACAK } from './partiler.js';
import { YASALAR, YASA } from './yasalar.js';
import { OLAYLAR, OLAY } from './olaylar.js';
import { KARTLAR, KART } from './kartlar.js';
import { ozetOncesi, ozetYaz } from './ozet.js';
import { hedefSonuclari } from './hedefler.js';
import { hafizaPuani, hatirla, say } from './hafiza.js';
import { izBirak, zincirAdaylari } from './zincir.js';
import { metinYonu, senatoKur, senatoyaGonder, senatoIslet, senatoda, yururluge, yururlukEtkisi, yururlukYonu } from './senato.js';
import { sandigiSay } from './genel.js';
import { sozVar, sozIslet } from './gorusme.js';
import { yarisVar } from './kurultay.js';
import { orduIslet, orduOlaylari, DARBE } from './ordu.js';
import { baskiKur, baskiIslet, baskiOlaylari, grupDelta, grupUygula } from './baski.js';

export const SURUM = 1;
export const SON_AY = 44; // 0 = Ekim 1973, 44 = Haziran 1977
export const ERKEN_SON = 42; // bu aydan sonra erken seçim oylanmaz
export const BASARISIZ_SINIRI = 3; // üst üste bu kadar görevlendirme boşa çıkarsa Meclis erken seçimi oylar
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const tarih = ay => ({ ay: (ay + 9) % 12, yil: 1973 + Math.floor((ay + 9) / 12) });
export const tarihYaz = ay => { const t = tarih(ay); return `${AYLAR[t.ay]} ${t.yil}`; };
export const ayNo = (yil, ay) => (yil - 1973) * 12 + (ay - 1) - 9; // ay: 1-12

export const ZORLUKLAR = {
  kolay: { ad: 'Kolay', aciklama: 'Üç hamle, bol siyasi güç, sabırlı ortaklar.', eylem: 3, carpan: .7, kaynak: 6, ortak: 4, oy: .55, asinma: 1.8, oynaklik: 17, firar: .10, kirmizi: 18, ikna: 17, bedel: 0, kisinti: 0 },
  normal: { ad: 'Normal', aciklama: 'Siyasi güç kıt, ortaklar pazarlıkçı.', eylem: 2, carpan: 1.12, kaynak: 3, ortak: -6, oy: .38, asinma: 2.5, oynaklik: 19, firar: .13, kirmizi: 25, ikna: 13, bedel: 1, kisinti: 1 },
  zor: { ad: 'Zor', aciklama: 'Kriz ağır, ortaklar alıngan, ordunun sabrı kısa.', eylem: 2, carpan: 1.4, kaynak: 2, ortak: -11, oy: .32, asinma: 3, oynaklik: 22, firar: .16, kirmizi: 30, ikna: 11, bedel: 1, kisinti: 1 },
};

const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
export const yuzde = x => sinirla(x, 0, 100);

// Kayıtla birlikte saklanan rastgelelik (aynı kayıt aynı sonucu verir)
export function rast(S) {
  S.tohum = (S.tohum + 0x6D2B79F5) | 0;
  let t = Math.imul(S.tohum ^ (S.tohum >>> 15), 1 | S.tohum);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const gurultu = (S, g) => (rast(S) + rast(S) - 1) * g;
const sec = (S, dizi) => dizi[Math.floor(rast(S) * dizi.length)];

/* ---------------- kamuoyu ---------------- */
function kamuoyuKur() {
  const m = {};
  for (const k in KESIMLER) { m[k] = {}; for (const p of SIRA) m[k][p] = PARTILER[p].oy * YAKINLIK[k][p]; }
  for (let i = 0; i < 60; i++) {
    for (const p of SIRA) {
      let t = 0; for (const k in KESIMLER) t += m[k][p] * KESIMLER[k].pay / 100;
      const hedef = PARTILER[p].oy / 99.4 * 100; for (const k in KESIMLER) m[k][p] *= hedef / t;
    }
    for (const k in KESIMLER) { const t = SIRA.reduce((a, p) => a + m[k][p], 0); for (const p of SIRA) m[k][p] *= 100 / t; }
  }
  return m;
}
export function oyOrani(S) {
  const s = {};
  for (const p of SIRA) { s[p] = 0; for (const k in KESIMLER) s[p] += S.oy[k][p] * KESIMLER[k].pay / 100; }
  return s;
}
export function oyKaydir(S, kesim, parti, delta) {
  const m = S.oy[kesim], eski = m[parti];
  if (delta > 0) delta *= sinirla((75 - eski) / 45, .05, 1.1); // doygunluk
  const yeni = sinirla(eski + delta, .2, 85), diger = 100 - eski;
  for (const p of SIRA) if (p !== parti) m[p] *= (100 - yeni) / diger;
  m[parti] = yeni;
}
// Aynı söz küçük partide daha az seçmene ulaşır: etki partinin 1973 oyuyla ölçeklenir
const olcek = S => sinirla(Math.sqrt(PARTILER[S.parti].oy / PARTILER.MSP.oy), .5, 1);
function herkeseKaydir(S, parti, delta) { for (const k in KESIMLER) oyKaydir(S, k, parti, delta); }
function hukumetOyu(S, delta) {
  if (!S.hukumet.uyeler.length) return;
  const top = S.hukumet.uyeler.reduce((a, p) => a + S.sandalye[p], 0) || 1;
  for (const p of S.hukumet.uyeler) herkeseKaydir(S, p, delta * (.35 * S.sandalye[p] / top + (p === S.hukumet.basbakan ? .65 : 0)));
}

/* ---------------- sandalye ve bloklar ---------------- */
export function sandalyeDagit(oylar, milliBakiye) {
  const us = milliBakiye ? 1 : 1.25, w = {}; let t = 0;
  for (const p of SIRA) { w[p] = Math.pow(oylar[p], us); t += w[p]; }
  const s = {}, kalan = []; let v = 0;
  for (const p of SIRA) { const x = 450 * w[p] / t; s[p] = Math.floor(x); v += s[p]; kalan.push([x - s[p], p]); }
  kalan.sort((a, b) => b[0] - a[0]);
  for (let i = 0; v < 450; i++, v++) s[kalan[i][1]]++;
  return s;
}
function bloklariKur(S) {
  const eski = Object.fromEntries((S.bloklar || []).map(b => [b.id, b]));
  S.bloklar = [];
  for (const p of SIRA) {
    const tanim = p === S.parti ? HIZIPLER[p] : AI_BLOKLARI[p] || [{ id: 'grup', ad: PARTILER[p].ad, sandalye: 1, konum: PARTILER[p].konum }];
    const top = tanim.reduce((a, h) => a + h.sandalye, 0); let v = 0;
    tanim.forEach((h, i) => {
      const n = i === tanim.length - 1 ? S.sandalye[p] - v : Math.round(S.sandalye[p] * h.sandalye / top); v += n;
      const id = p + '.' + h.id;
      S.bloklar.push({ id, parti: p, ad: h.ad, konum: h.konum, aciklama: h.aciklama || '', n, sadakat: eski[id] ? eski[id].sadakat : (h.id === 'merkez' ? 78 : p === S.parti ? 58 : 60) });
    });
  }
}
export const oyuncuHizipleri = S => S.bloklar.filter(b => b.parti === S.parti);
export const partiBirligi = S => { const h = oyuncuHizipleri(S), n = h.reduce((a, b) => a + b.n, 0) || 1; return h.reduce((a, b) => a + b.sadakat * b.n, 0) / n; };
function vekilTasi(S, kimden, kime, n) {
  const kaynaklar = S.bloklar.filter(b => b.parti === kimden).sort((a, b) => a.sadakat - b.sadakat);
  let kalan = Math.min(n, S.sandalye[kimden]), toplam = 0;
  for (const b of kaynaklar) { const x = Math.min(b.n, kalan); b.n -= x; kalan -= x; toplam += x; }
  const hedef = S.bloklar.filter(b => b.parti === kime).sort((a, b) => b.n - a.n)[0];
  hedef.n += toplam; S.sandalye[kimden] -= toplam; S.sandalye[kime] += toplam;
  return toplam;
}

/* ---------------- vekil dolaşımı, kopma, dönüş, birleşme ---------------- */
const canli = (S, p) => p !== 'BGS' && S.sandalye[p] > 0;
export function oyAktar(S, a, b, oran) { for (const k in S.oy) { const x = S.oy[k][a] * oran; S.oy[k][a] -= x; S.oy[k][b] += x; } }
// Meclisten silinen parti hükûmette de kalamaz
function kapananlar(S) {
  for (const p of SIRA) if (p !== 'BGS' && p !== S.parti && !S.sandalye[p] && !S.kapali[p]) {
    S.kapali[p] = 1; delete S.kopus[p];
    const h = S.hukumet; if (h.uyeler.includes(p) && h.basbakan !== p) { h.uyeler = h.uyeler.filter(x => x !== p); delete h.sadakat[p]; for (const b in h.bakanlik) if (h.bakanlik[b] === p) h.bakanlik[b] = h.basbakan; }
    if (S.gorev?.parti === p) gorevDevret(S);
  }
}
// n vekil topluca kopar. Hedef boş bir partiyse o gün kurulmuş olur
export function blokKop(S, ana, n, hedef = ['CHP', 'TBP'].includes(ana) ? 'HYP' : 'YUP') {
  const pay = n / S.sandalye[ana], yeni = !S.sandalye[hedef];
  n = vekilTasi(S, ana, hedef, n); if (!n) return null;
  oyAktar(S, ana, hedef, pay * (yeni ? .45 : .3)); delete S.kapali[hedef];
  if (yeni) S.kopus[hedef] = { ana, ay: S.ay };
  iliskiDegis(S, ana, hedef, -14);
  haber(S, yeni ? `${n} vekil ${PARTILER[ana].kisa}'den koptu ve ${PARTILER[hedef].ad}'ni kurdu.` : `${n} vekil topluca ${PARTILER[ana].kisa}'den ayrılıp ${PARTILER[hedef].ad}'ne geçti.`, 'kotu');
  kapananlar(S);
  return { tur: yeni ? 'yeni' : 'kopma', ana, hedef, n };
}
export function birles(S, kucuk, buyuk) {
  const n = vekilTasi(S, kucuk, buyuk, S.sandalye[kucuk]); oyAktar(S, kucuk, buyuk, .8);
  haber(S, `${PARTILER[kucuk].ad}, ${PARTILER[buyuk].ad} ile birleşti. ${n} vekil aynı sıralara geçti.`, 'hukumet');
  kapananlar(S); return { tur: 'birlesme', ana: kucuk, hedef: buyuk, n };
}
function dolasimIslet(S) {
  const c = { kolay: .8, normal: 1, zor: 1.25 }[S.zorluk], partiler = SIRA.filter(p => canli(S, p));
  // Tek tek transferler: huzursuz partilerden kopan vekil yakın bulduğu partiye ya da bağımsızlara gider
  for (let i = 0; i < 2; i++) if (rast(S) < .34 * c) {
    const kaynak = [...partiler, 'BGS'].filter(p => S.sandalye[p] > 3).map(p => [Math.sqrt(S.sandalye[p]) * (p === S.parti ? sinirla((72 - partiBirligi(S)) / 22, .1, 2) : p === 'BGS' ? 1.6 : 1), p]);
    let x = rast(S) * kaynak.reduce((a, k) => a + k[0], 0), kim = kaynak[0][1]; for (const [a, p] of kaynak) { if ((x -= a) <= 0) { kim = p; break; } }
    const o = oyOrani(S), h = SIRA.filter(p => p !== kim && (p === 'BGS' || canli(S, p))).map(p => [p === 'BGS' ? (kim === 'BGS' ? -99 : 14) : -14 * uzaklik(PARTILER[kim].konum, PARTILER[p].konum) + (kim === 'BGS' ? 0 : (iliski(S, kim, p) - 50) * .2) + (o[p] - PARTILER[p].oy) * .6 + (S.hukumet.uyeler.includes(p) ? 8 : 0) + Math.sqrt(S.sandalye[p]) + gurultu(S, 14), p]).sort((a, b) => b[0] - a[0])[0][1];
    const n = vekilTasi(S, kim, h, Math.max(0, Math.min(1 + Math.floor(rast(S) * 4), S.sandalye[kim] - (kim === S.parti ? 10 : 1)))); // oyuncunun grubu 10 vekilin altına eritilmez
    if (n) haber(S, `${n} ${kim === 'BGS' ? 'bağımsız vekil' : PARTILER[kim].kisa + ' vekili'} ${h === 'BGS' ? 'istifa edip bağımsız kaldı' : PARTILER[h].ad + ' sıralarına geçti'}.`, kim === S.parti ? 'kotu' : '');
  }
  if (S.ay < 4 || S.bekle.hareket) return kapananlar(S), null;
  const z = rast(S); let s = null;
  if (z < .05 * c) { // blok kopma
    const l = ['CHP', 'AP', 'MSP', 'CGP', 'DP'].filter(p => p !== S.parti && S.sandalye[p] >= 13);
    if (l.length) { const p = sec(S, l); s = blokKop(S, p, Math.max(4, Math.round(S.sandalye[p] * (.08 + rast(S) * .1)))); }
  } else if (z < .09 * c) { // geri dönüş
    const l = Object.entries(S.kopus).filter(([p, k]) => S.sandalye[p] && S.ay - k.ay > 4 && S.sandalye[k.ana]).map(([p, k]) => [p, k.ana, rast(S) < .5 ? 1 : .5]);
    if (S.parti !== 'DP' && S.sandalye.DP > 14 && S.sandalye.AP) l.push(['DP', 'AP', .25 + rast(S) * .25]);
    if (l.length) { const [p, ana, pay] = sec(S, l), n = Math.ceil(S.sandalye[p] * pay); if (pay === 1) oyAktar(S, p, ana, .8); else oyAktar(S, p, ana, pay * .4); s = { tur: 'donus', ana: p, hedef: ana, n: vekilTasi(S, p, ana, n) }; iliskiDegis(S, p, ana, -6); haber(S, `${s.n} vekil ${PARTILER[p].kisa}'den ayrılıp ${PARTILER[ana].kisa} çatısına döndü.`, 'hukumet'); }
  } else if (z < .125 * c && S.ay > 7) { // birleşme
    const l = []; for (const a of partiler) if (S.sandalye[a] <= 22 && a !== S.parti && a !== 'MHP') for (const b of partiler) if (a !== b && b !== S.parti && S.sandalye[b] >= S.sandalye[a] && iliski(S, a, b) >= 54) l.push([a, b]);
    if (l.length) s = birles(S, ...sec(S, l));
  }
  kapananlar(S);
  if (s) { S.bekle.hareket = 4; S.bayrak.hareket = s; }
  return s;
}

/* ---------------- başlangıç ---------------- */
// Her oyunda yan olayların bir bölümü hiç çıkmaz, bir bölümü bir ay gecikir. Dönemin ana olayları hep yerindedir.
const YAN = ['almanya_isci', 'dc10', 'keban', 'kurultay74', 'eurovision', 'dcm', 'trt', 'helsinki', 'diplomatlar', 'hayali_ihracat', 'kosigin', 'lockheed', 'trabzonspor', 'hora', 'hababam', 'abd_savunma', 'islam_konf', 'kiev', 'isparta', 'boru_hatti', 'kadin_yili', 'yumurtalik', 'aselsan', 'niksar', 'cigli', 'metal_grevi', 'odtu_rektor', 'belediye_grev', 'belediye_hazine', 'kibris_esir', 'kibris_viyana'];
function akisKur(tohum) {
  const Z = { tohum: tohum ^ 0x5bd1e995 }, a = { atla: [], gec: [] }; // oyunun kendi rastgelelik sırası bozulmasın
  for (const id of [...YAN, ...PARTI_OLAYLARI.map(o => o.id)]) { if (rast(Z) < .33) a.atla.push(id); else if (rast(Z) < .5) a.gec.push(id); }
  return a;
}
export function yeniOyun(parti, zorluk = 'normal', tohum = Math.floor(Math.random() * 2 ** 31)) {
  const Z = ZORLUKLAR[zorluk];
  const S = {
    surum: SURUM, tohum, parti, zorluk, ay: 0, kaynak: Z.kaynak, eylem: Z.eylem,
    sandalye: Object.fromEntries(SIRA.map(p => [p, PARTILER[p].sandalye])),
    oy: kamuoyuKur(), iliski: {}, bloklar: null, kapali: Object.fromEntries(KURULACAK.map(p => [p, 1])), kopus: {},
    hukumet: { tur: 'gecici', ad: 'Naim Talu geçici hükûmeti', basbakan: null, uyeler: [], bakanlik: {}, protokol: [], sadakat: {}, ay: 0 },
    bosluk: 0, // hükümetsiz geçen ay
    basarisiz: 0, erkenRet: 0, askida: null, // üst üste boşa çıkan görevlendirme, reddedilen erken seçim önergesi, oylama beklerken askıdaki görev
    enf: 15.4, buy: 5.4, isz: 8.1, dov: 2000, dovA: 0, but: -1.5,
    ger: 28, ord: 62, dem: 55, abd: 58, ssc: 38, aet: 50, yun: 42,
    petrol: 0, ambargo: 0, kibris: 'gergin', ada: null, yerel: null, hashas: 'yasak', kitlik: 0,
    yasalar: {}, reddedilen: {}, gorulen: {}, bekle: {}, danisman: 0, el: [], bayrak: {},
    kuyruk: [], ekran: null, gunluk: [], gecmis: [], karne: { protokol: 0, bozulan: 0, iktidarAy: 0, basbakanAy: 0, guvenoyu: 0 },
    secim: 0, ozet: null, akis: akisKur(tohum),
    hafiza: [], sayac: {}, iz: {}, basarim: [],
    kom: { kolay: 55, normal: 48, zor: 42 }[zorluk], senato: senatoKur(), soz: {}, sozum: [], gorusme: null, kurultay: null, genel: null, radyo: null, // liderlerin aklında kalanlar, başarım sayaçları, sonucu beklenen kararlar, bu oyunda kazanılan başarımlar
  };
  for (const p of SIRA) if (p !== parti) S.iliski[p] = ILISKILER[cift(parti, p)] ?? 50;
  S.arasi = { ...ILISKILER };
  bloklariKur(S);
  baskiKur(S);
  gecmisYaz(S);
  S.kuyruk = ['secim_sonucu', 'bogaz_koprusu']; gorevBaslat(S);
  siradaki(S);
  return S;
}
function gecmisYaz(S) {
  const o = oyOrani(S);
  S.gecmis.push({ ay: S.ay, oy: Object.fromEntries(SIRA.map(p => [p, +o[p].toFixed(1)])), enf: +S.enf.toFixed(1), dov: Math.round(S.dov), ger: Math.round(S.ger) });
}
export function haber(S, metin, tur = '') { S.gunluk.unshift({ ay: S.ay, metin, tur }); if (S.gunluk.length > 90) S.gunluk.pop(); }

/* ---------------- yakınlık ---------------- */
const uzaklik = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cift = (a, b) => [a, b].sort().join('|');
// Herhangi iki partinin ilişkisi. Oyuncunun partisininki S.iliski'de, ötekilerinki S.arasi'nda durur
export function iliski(S, a, b) {
  if (a === b) return 100;
  if (a === S.parti) return S.iliski[b]; if (b === S.parti) return S.iliski[a];
  return S.arasi[cift(a, b)] ?? 50;
}
export function iliskiDegis(S, a, b, v) {
  if (a === b) return;
  if (a === S.parti || b === S.parti) { const p = a === S.parti ? b : a; S.iliski[p] = yuzde(S.iliski[p] + v); return; }
  S.arasi[cift(a, b)] = yuzde(iliski(S, a, b) + v);
}
// Bu puanın altında kalan iki parti aynı kabinede yer almaz
export const kirmiziCizgi = S => ZORLUKLAR[S.zorluk].kirmizi;
export const masayaOturmaz = (S, uyeler, p) => uyeler.find(q => q !== p && iliski(S, p, q) < kirmiziCizgi(S));
const program = (a, b) => 30 - 16 * uzaklik(PARTILER[a].konum, PARTILER[b].konum);
export const uyum = (S, a, b) => a === b ? 40 : program(a, b) + (iliski(S, a, b) - 50) * .65;
const nokta = (y, k) => y[0] * k[0] + y[1] * k[1];

/* ---------------- etkiler ---------------- */
const DUZ = { enf: [2, 80], buy: [-8, 14], isz: [3, 25], dov: [0, 6000], dovA: [-80, 80], but: [-9, 4], ger: [0, 100], ord: [0, 100], kom: [0, 100], dem: [0, 100], abd: [0, 100], ssc: [0, 100], aet: [0, 100], yun: [0, 100], kaynak: [0, 12] };
// Zor kademelerde büyük siyasi güç kazançları bir puan eksik gelir
export const gercekGuc = (S, v) => v > 1 ? v - ZORLUKLAR[S.zorluk].kisinti : v;
export function etkiUygula(S, e = {}, yon) {
  for (const a in e) {
    const v = e[a], ad = a === 'kay' ? 'kaynak' : a;
    if (DUZ[ad]) {
      let d = ad === 'kaynak' ? gercekGuc(S, v) : v; if (ad === 'ger' && v > 0 || ad === 'ord' && v < 0) d *= ZORLUKLAR[S.zorluk].carpan;
      S[ad] = sinirla(S[ad] + d, ...DUZ[ad]);
    } else if (a === 'oy') { for (const k in v) oyKaydir(S, k, S.parti, v[k] * ZORLUKLAR[S.zorluk].oy * olcek(S) * (v[k] > 0 && !iktidarda(S) ? .7 : 1)); }
    else if (a === 'huk') hukumetOyu(S, v * .7);
    else if (a === 'il') { for (const p in v) if (p !== S.parti) S.iliski[p] = yuzde(S.iliski[p] + v[p]); }
    else if (a === 'mer') oyuncuHizipleri(S).forEach(b => b.sadakat = yuzde(b.sadakat + v));
    else if (a === 'ortak') ortaklar(S).forEach(p => S.hukumet.sadakat[p] = yuzde(S.hukumet.sadakat[p] + v));
    else if (a === 'bayrak') Object.assign(S.bayrak, v);
    else if (a === 'huz') S.huzursuz = yuzde(S.huzursuz + v);
    else if (a === 'grup') continue; // grupUygula işler
    else if (['petrol', 'ambargo', 'kibris', 'hashas'].includes(a)) S[a] = v;
    else throw new Error('Bilinmeyen etki: ' + a);
  }
  if (yon) yonUygula(S, yon, 1);
  grupUygula(S, e, yon);
}
// Bir siyasi yön, hizipleri ve ortakları kendiliğinden memnun eder ya da kızdırır
function yonUygula(S, yon, guc) {
  for (const b of oyuncuHizipleri(S)) b.sadakat = yuzde(b.sadakat + sinirla(nokta(yon, b.konum) * 1.7 * guc, -9, 7));
  for (const p of ortaklar(S)) S.hukumet.sadakat[p] = yuzde(S.hukumet.sadakat[p] + sinirla(nokta(yon, PARTILER[p].konum) * 2.8 * guc, -15, 11));
}
// Ekranda gösterilecek etki: yazılı etkiye, siyasi yönün partide ve ortaklarda yarattığı kaymayı ekler. Uygulanan neyse görünen odur.
export function gorunenEtki(S, e = {}, yon) {
  const g = { ...e, ortaklar: {} }, h = oyuncuHizipleri(S), n = h.reduce((a, b) => a + b.n, 0) || 1;
  const yp = yon ? h.reduce((a, b) => a + sinirla(nokta(yon, b.konum) * 1.7, -9, 7) * b.n, 0) / n : 0;
  g.mer = (e.mer || 0) + (Math.abs(yp) >= .8 ? yp : 0);
  for (const p of ortaklar(S)) { const v = (e.ortak || 0) + (yon ? sinirla(nokta(yon, PARTILER[p].konum) * 2.8, -15, 11) : 0); if (Math.abs(v) >= 1) g.ortaklar[p] = v; }
  g.grup = grupDelta(S, e, yon);
  delete g.ortak; if (e.kay) g.kay = gercekGuc(S, e.kay); if (!S.hukumet.uyeler.length) delete g.huk;
  return g;
}
export const iktidarda = S => S.hukumet.uyeler.includes(S.parti);
export const basbakanMi = S => S.hukumet.basbakan === S.parti;
export const ortaklar = S => iktidarda(S) ? S.hukumet.uyeler.filter(p => p !== S.parti) : [];
export const hukumetVar = S => S.hukumet.tur === 'kurulu';
export const iktidarSandalye = S => S.hukumet.uyeler.reduce((a, p) => a + S.sandalye[p], 0);

/* ---------------- oylama ---------------- */
// tur: yasa | butce | guven | gensoru. sahibi: 'oyuncu' ya da 'hukumet'
export function oylamaBaslat(S, o) {
  S.oylama = { ikna: {}, tutum: 'evet', ...o };
  S.ekran = { tur: 'oylama' };
}
export function oneriBasligi(S, o = S.oylama) {
  if (o.tur === 'yasa') return YASA[o.id].ad;
  if (o.tur === 'butce') return `${tarih(S.ay).yil} Malî Yılı Bütçesi`;
  if (o.tur === 'guven') return `${o.hukumet.ad} için güvenoyu`;
  if (o.tur === 'erken') return 'Erken seçim önergesi';
  return `${S.hukumet.ad} hakkında gensoru`;
}
// Bugün seçim olsa partinin vekil sayısı ne yöne gider: -1 erir, 1 katlanır
const koltuk = (S, o, p) => p === 'BGS' ? -1 : sinirla((o.beklenen[p] - S.sandalye[p]) / Math.max(12, S.sandalye[p]), -1, 1);
function blokPuani(S, b, o) {
  const oy = S.parti, huk = o.tur === 'guven' ? o.hukumet : S.hukumet, uye = huk.uyeler.includes(b.parti);
  let p = 0;
  if (b.parti === oy) {
    const yon = o.tutum === 'evet' ? 1 : -1;
    p = yon * (30 + (b.sadakat - 50) * .75);
    if (o.tur === 'erken') p = yon * (14 + (b.sadakat - 50) * .45) + koltuk(S, o, b.parti) * 14; // koltuk hesabı grup kararına baskın çıkabilir
    if (o.tur === 'yasa') p += nokta(metinYonu(YASA[o.id], o.madde).yon, b.konum) * 5;
    if (o.tur === 'gensoru' && uye) p -= 20;
  } else if (o.tur === 'yasa' || o.tur === 'butce') {
    const y = o.tur === 'yasa' ? YASA[o.id] : {}, m = o.tur === 'yasa' ? metinYonu(y, o.madde) : { yon: o.yon || [0, 0], ozel: 1, puan: 0 };
    p = nokta(m.yon, b.konum) * 9 + (y.ozel?.[b.parti] || 0) * m.ozel + m.puan - 10;
    if (o.tur === 'yasa' && o.sahibi === 'oyuncu' && sozVar(S, b.parti, 'yasa')) p += 12;
    const hukumetTasarisi = o.sahibi === 'hukumet' || iktidarda(S);
    if (hukumetTasarisi) p += uye ? 24 + ((huk.sadakat[b.parti] ?? 70) - 50) * .5 : (o.tur === 'butce' ? -20 : -9);
    if (o.sahibi === 'oyuncu') p += (S.iliski[b.parti] - 50) * .35 + (hukumetTasarisi ? 0 : uye ? -14 : 3);
    if (o.tur === 'yasa' && huk.protokol.some(m => m.id === o.id) && uye) p += 22;
  } else if (o.tur === 'guven') {
    if (uye) p = 34 + ((huk.sadakat[b.parti] ?? 65) - 50) * .5;
    else {
      const u = huk.uyeler.reduce((a, q) => a + uyum(S, b.parti, q), 0) / Math.max(1, huk.uyeler.length);
      p = -13 + u * .8 + (huk.uyeler.includes(oy) ? (S.iliski[b.parti] - 50) * .35 : 0) + Math.min(10, S.bosluk * 1.2);
      if (b.parti === 'BGS') p += 14;
    }
  } else if (o.tur === 'erken') { // evet = erken seçim: sandıktan vekil kazanacağını uman ister, erimiş ve küçük gruplar koltuğundan korkar
    const n = S.sandalye[b.parti];
    p = koltuk(S, o, b.parti) * 40 - (n < 60 ? 8 : 0) + Math.min(14, S.bosluk * 1.2) - Math.max(0, S.ay - 38) * 4 + S.erkenRet * 10 + o.hava[b.parti];
  } else { // gensoru: evet = hükümet düşsün
    if (uye) p = -34 - ((huk.sadakat[b.parti] ?? 60) - 50) * .8;
    else p = 20 - huk.uyeler.reduce((a, q) => a + uyum(S, b.parti, q), 0) / Math.max(1, huk.uyeler.length) * .7 + (S.enf - 17) * .8 + (S.ger - 40) * .2
      + (iktidarda(S) ? (50 - S.iliski[b.parti]) * .4 : (S.iliski[b.parti] - 50) * .3);
    if (iktidarda(S) && sozVar(S, b.parti, 'gensoru')) p -= 16;
  }
  const hedef = o.hedef ?? 1; // oyuncu evet mi istiyor hayır mı
  p += (o.ikna[b.id] || 0) * ZORLUKLAR[S.zorluk].ikna * hedef;
  return p;
}
export function blokTahmini(S, b, o = S.oylama) {
  const p = blokPuani(S, b, o), evet = 1 / (1 + Math.exp(-p / 8));
  return { puan: p, evet };
}
// Bir grupta partisinden ayrı oy vereceklerin payı. Hükûmet sıralarında, gönülsüz gruplarda ve gergin günlerde artar; ikna azaltır
function firarPayi(S, b, o, hava, r) {
  if (b.parti === 'BGS' || b.n < 2) return 0;
  const huk = o.tur === 'guven' ? o.hukumet : S.hukumet, uye = huk.uyeler.includes(b.parti);
  const bagli = b.parti === S.parti ? b.sadakat : uye ? huk.sadakat[b.parti] ?? 60 : 60;
  const f = ZORLUKLAR[S.zorluk].firar * (uye ? 1.25 * hava : .8) + Math.max(-.05, (58 - bagli) * .0035) + (r - .5) * .16;
  return sinirla(f * (1 - .35 * (o.ikna[b.id] || 0)), 0, .42);
}
function oySay(S, o, r) {
  const dokum = [], hava = .4 + r() * 1.3; let evet = 0, hayir = 0, cekimser = 0, yok = 0;
  for (const b of S.bloklar) {
    if (!b.n) continue;
    const { puan } = blokTahmini(S, b, o), x0 = 1 / (1 + Math.exp(-(puan + (r() + r() - 1) * 7) / 8)), f = firarPayi(S, b, o, hava, r()), x = x0 * (1 - f) + (1 - x0) * f;
    const y = Math.min(b.n, Math.round(b.n * (.02 + r() * .05))), hazir = b.n - y;
    const c = Math.round(hazir * (1 - Math.abs(2 * x - 1)) * .22), e = Math.round((hazir - c) * x), h = hazir - c - e;
    evet += e; hayir += h; cekimser += c; yok += y;
    dokum.push({ id: b.id, parti: b.parti, ad: b.ad, evet: e, hayir: h, cekimser: c, yok: y });
  }
  return { evet, hayir, cekimser, yok, gecti: gectiMi(o, evet, hayir), dokum };
}
const gectiMi = (o, evet, hayir) => o.tur === 'gensoru' || o.israr ? evet >= 226 : evet > hayir;
// Oylamayı oyunun rastgeleliğine dokunmadan çok kez dener; kabul oyunun olası aralığını ve geçme ihtimalini verir
export function oylamaTahmini(S, o = S.oylama) {
  let t = 7; const r = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const N = 240, l = []; let g = 0; for (let i = 0; i < N; i++) { const s = oySay(S, o, r); l.push(s.evet); g += s.gecti; }
  l.sort((a, b) => a - b); return { alt: l[Math.floor(N * .08)], orta: l[N / 2], ust: l[Math.floor(N * .92)], ihtimal: g / N };
}
// Kalabalık grubu ikna etmek daha pahalıdır
export const iknaBedeli = (S, id) => { const n = S.bloklar.find(b => b.id === id).n; return n > 80 ? 3 : n > 30 ? 2 : 1; };
export function iknaEt(S, blokId) {
  const o = S.oylama, k = o.ikna[blokId] || 0;
  const bedel = iknaBedeli(S, blokId);
  if (S.kaynak < bedel || k >= 2) return false;
  S.kaynak -= bedel; o.ikna[blokId] = k + 1; return true;
}
export function iknaGeriAl(S, blokId) {
  const o = S.oylama; if (!o.ikna[blokId]) return false;
  o.ikna[blokId]--; S.kaynak += iknaBedeli(S, blokId); return true;
}
export function oyla(S) {
  const o = S.oylama; o.sonuc = oySay(S, o, () => rast(S));
  // Partisinin çoğunluğundan ayrı oy verenler ve onlar partileriyle kalsaydı ne olacağı
  const pt = {}, firar = {}; let e2 = 0, h2 = 0, top = 0;
  for (const d of o.sonuc.dokum) { const x = pt[d.parti] ??= [0, 0]; x[0] += d.evet; x[1] += d.hayir; }
  for (const p in pt) { const [e, h] = pt[p]; if (p === 'BGS') { e2 += e; h2 += h; continue; } if (e > h) e2 += e + h; else h2 += e + h; const n = Math.min(e, h); if (n) { firar[p] = n; top += n; } }
  o.sonuc.firar = firar; o.sonuc.firarTop = top; o.sonuc.belirledi = gectiMi(o, e2, h2) !== o.sonuc.gecti;
  S.ekran = { tur: 'oylamaSonuc' };
  oylamaIsle(S, o);
  return o.sonuc;
}
function oylamaIsle(S, o) {
  const { evet, hayir, gecti } = o.sonuc, sayi = `${evet} kabul, ${hayir} ret`;
  if (o.tur === 'yasa') {
    const y = YASA[o.id];
    if (gecti) {
      if (o.sahibi === 'oyuncu' && evet - hayir <= 3) say(S, 'kilpayi');
      // Millet Meclisinden geçen metin Senatoya gider; Senatonun çevirdiği metin salt çoğunlukla yeniden geçerse doğrudan yürürlüğe girer
      if (o.israr) { const b = { id: y.id, sahibi: o.sahibi, destek: o.tutum === 'evet', madde: o.madde || {} }; o.etki = yururlukEtkisi(S, b); o.yon = yururlukYonu(S, b); etkiUygula(S, o.etki, o.yon); yururluge(S, b); if (!iktidarda(S)) say(S, 'yasaMuhalefet'); say(S, 'israr'); }
      else { senatoyaGonder(S, o); haber(S, `${y.ad} Millet Meclisinden geçti (${sayi}), Senatoya gönderildi.`, 'yasa'); }
    } else {
      S.reddedilen[y.id] = S.ay;
      if (o.sahibi === 'oyuncu') { etkiUygula(S, { kay: -1, mer: -2 }); if (iktidarda(S)) etkiUygula(S, { ortak: -6 }); }
      haber(S, `${y.ad} reddedildi (${sayi}).`, 'kotu');
    }
  } else if (o.tur === 'butce') {
    if (gecti) { if (iktidarda(S)) say(S, 'butce'); haber(S, `Bütçe Meclisten geçti (${sayi}).`, 'yasa'); }
    else { haber(S, `Bütçe reddedildi (${sayi}). Hükûmet istifa etti.`, 'kotu'); hukumetDussun(S, 'butce'); }
  } else if (o.tur === 'guven') {
    const h = o.hukumet;
    if (gecti) {
      S.hukumet = h; h.tur = 'kurulu'; h.ay = S.ay; S.bosluk = 0; S.bayrak.kabineYok = 0; S.basarisiz = 0; S.erkenRet = 0;
      S.gorev = null; S.kuyruk = S.kuyruk.filter(x => x !== 'gorev_verildi');
      // Kiminle hükûmet kurduğunuza öteki partiler de bakar: dostunun yanına oturan yakınlaşır, hasmının yanına oturan uzaklaşır
      if (iktidarda(S)) for (const q of SIRA) if (q !== 'BGS' && !h.uyeler.includes(q)) { const o = ortaklar(S); if (o.length) iliskiDegis(S, S.parti, q, sinirla((o.reduce((a, p) => a + iliski(S, p, q), 0) / o.length - 50) * .25, -9, 5)); }
      if (iktidarda(S)) for (const b in h.bakanlik) if (h.bakanlik[b] === S.parti) say(S, 'b_' + b);
      if (o.sahibi === 'hukumet' && o.tutum === 'evet') for (const p of h.uyeler) hatirla(S, p, 'destek');
      if (iktidarda(S)) { S.karne.guvenoyu++; etkiUygula(S, { kay: 2, mer: h.tepki || 0 }); }
      for (const b of oyuncuHizipleri(S)) if (iktidarda(S)) b.sadakat = yuzde(b.sadakat + 5 + ortaklar(S).reduce((a, p) => a + sinirla(6 - 4 * uzaklik(b.konum, PARTILER[p].konum), -8, 2), 0));
      S.el = S.el.filter(k => kartUygun(S, KART[k], true));
      haber(S, `${h.ad} güvenoyu aldı (${sayi}).`, 'hukumet');
    } else {
      const eski = S.hukumet; S.hukumet = eski.tur === 'kurulu' ? { ...eski, tur: 'gecici', ad: eski.ad + ' (vekâleten)' } : eski;
      if (h.uyeler.includes(S.parti)) { etkiUygula(S, { mer: -5, kay: -1 }); for (const p of h.uyeler) if (p !== S.parti) S.iliski[p] = yuzde(S.iliski[p] - 5); }
      haber(S, `${h.ad} güvenoyu alamadı (${sayi}).`, 'kotu');
      if (S.gorev?.parti === h.basbakan || S.gorev && h.uyeler.includes(S.gorev.parti)) gorevDevret(S);
    }
  } else if (o.tur === 'erken') {
    if (gecti) { S.sandik = 1; haber(S, `Meclis erken seçim kararı aldı (${sayi}).`, 'hukumet'); } // sandık, sonuç ekranı kapanınca kurulur
    else {
      haber(S, `Erken seçim önergesi reddedildi (${sayi}). Sokakta sabır azalıyor.`, 'kotu');
      o.etki = { ...ERKEN_RET }; etkiUygula(S, o.etki);
      S.erkenRet++; S.basarisiz = 1;
      const g = S.askida; S.askida = null;
      if (S.sandalye[g.parti]) { S.gorev = g; gorevVer(S, g.parti); } else gorevBaslat(S);
    }
  } else {
    if (o.sahibi === 'oyuncu' && !iktidarda(S)) { say(S, 'gensoru'); if (gecti) say(S, 'gensoruDusur'); for (const p of S.hukumet.uyeler) hatirla(S, p, 'gensoru'); }
    else if (!gecti && iktidarda(S)) say(S, 'gensoruAtlat');
    if (gecti) { const ben = iktidarda(S); haber(S, `Gensoru kabul edildi (${evet} oy). ${S.hukumet.ad} düştü.`, 'kotu'); if (!ben && o.sahibi === 'oyuncu') { etkiUygula(S, { kay: 3, mer: 6 }); herkeseKaydir(S, S.parti, .6); } hukumetDussun(S, 'gensoru'); }
    else { haber(S, `Gensoru reddedildi (${evet} kabul, 226 gerekiyordu).`, iktidarda(S) ? 'yasa' : ''); if (o.sahibi === 'oyuncu') etkiUygula(S, { mer: -3 }); }
  }
}
export function hukumetDussun(S, istifa) {
  const h = S.hukumet;
  if (h.tur !== 'kurulu') return;
  if (istifa === 'istifa' && h.basbakan === S.parti) { say(S, 'istifa'); for (const p of h.uyeler) hatirla(S, p, 'istifa'); }
  S.hukumet = { tur: 'gecici', ad: `${h.ad} (vekâleten)`, basbakan: null, uyeler: [], bakanlik: {}, protokol: [], sadakat: {}, ay: S.ay };
  S.bosluk = 0; S.kurma = null; if (istifa === 'secim') gorevBaslat(S); else gorevBaslat(S, h.basbakan, istifa === 'istifa' && h.basbakan === S.parti); S.el = S.el.filter(k => kartUygun(S, KART[k], true));
}

/* ---------------- ortaklıktan çekilme ---------------- */
export const CEKILME_GUCU = 2, CEKILME_ARASI = 8; // siyasi güç bedeli ve iki çekilme arasında beklenecek ay
// Küçük ortağın çekilmesinin bedeli ve sonucu. Onay ekranı ile uygulama aynı nesneyi kullanır
export function cekilme(S) {
  if (!hukumetVar(S) || !iktidarda(S) || basbakanMi(S)) return null;
  const h = S.hukumet, kalan = h.uyeler.filter(p => p !== S.parti);
  const etki = { kay: -CEKILME_GUCU, mer: -6, ger: 3, oy: Object.fromEntries(Object.keys(KESIMLER).map(k => [k, -2])), il: Object.fromEntries(kalan.map(p => [p, p === h.basbakan ? -15 : -8])) };
  const vekil = kalan.reduce((a, p) => a + S.sandalye[p], 0);
  const engel = S.bekle.cekilme ? `Kısa süre önce bir ortaklıktan ayrıldınız. ${S.bekle.cekilme} ay daha beklemelisiniz.` : S.eylem < 1 ? 'Bu ay hamle kalmadı.' : S.kaynak < CEKILME_GUCU ? `En az ${CEKILME_GUCU} siyasi güç gerekir.` : null;
  return { etki, kalan, vekil, coguluk: vekil >= 226, engel };
}
export function ortakliktanCekil(S) {
  const c = cekilme(S); if (!c || c.engel || S.ekran?.tur !== 'masa') return false;
  const h = structuredClone(S.hukumet);
  etkiUygula(S, c.etki); S.eylem--; S.bekle.cekilme = CEKILME_ARASI; say(S, 'cekil'); for (const p of c.kalan) hatirla(S, p, 'cekildi');
  h.uyeler = c.kalan; delete h.sadakat[S.parti]; h.sadakat[h.basbakan] ??= 62;
  for (const b in h.bakanlik) if (h.bakanlik[b] === S.parti) h.bakanlik[b] = h.basbakan;
  delete h.egilim;
  haber(S, `${PARTILER[S.parti].ad} hükûmetten çekildi.`, 'kotu');
  if (c.coguluk) {
    S.hukumet = h; S.el = S.el.filter(k => kartUygun(S, KART[k], true));
    S.ekran = { tur: 'sonuc', baslik: 'Ortaklıktan ayrıldınız', metin: `Bakanlarınız koltuklarını bıraktı. ${h.ad} ${c.vekil} vekille çoğunluğunu koruyor. Artık muhalefettesiniz.`, etki: c.etki };
  } else { // çoğunluk yitince kalanlar yeniden güvenoyu ister (ortak_cekildi ile aynı yol)
    h.ad = h.ad.replace(' (azınlık)', '') + ' (azınlık)';
    hukumetDussun(S); oylamaBaslat(S, { tur: 'guven', sahibi: 'hukumet', hukumet: h, tutum: 'hayir', hedef: -1 });
  }
  return true;
}

/* ---------------- Çankaya'nın görevlendirmesi ---------------- */
// Görev önce birinci partiye, olmazsa ikinciye verilir. Oyuncunun partisi üçüncüyse o da sıraya girer.
export const GOREV_SURESI = 2;
function gorevVer(S, parti) {
  S.gorev = { ...S.gorev, parti, kalan: GOREV_SURESI, teklif: 0, geldi: false }; S.bayrak.ortaklik = null;
  if (!S.kuyruk.includes('gorev_verildi')) S.kuyruk.push('gorev_verildi');
  haber(S, `Cumhurbaşkanı Korutürk hükûmeti kurma görevini ${PARTILER[parti].ad} genel başkanı ${PARTILER[parti].lider}'${EK[parti]} verdi.`, 'hukumet');
}
const EK = { CHP: 'e', AP: 'e', MSP: 'a', DP: 'ye', CGP: 'na', MHP: 'e', TBP: 'ye' };
export function gorevBaslat(S, dusen, istifa) {
  const l = SIRA.filter(p => p !== 'BGS').sort((a, b) => S.sandalye[b] - S.sandalye[a]);
  const sira = l.slice(0, 2); if (l[2] === S.parti) sira.push(l[2]);
  // Kendi isteğiyle istifa eden başbakana yeni bir ortaklık denemesi için görev önce yeniden verilir
  if (istifa && sira.includes(dusen)) sira.unshift(...sira.splice(sira.indexOf(dusen), 1));
  else if (dusen && sira[0] === dusen) sira.push(sira.shift()); // düşen başbakan hemen yeniden görev almaz
  S.askida = null; S.gorev = { sira, tur: 0 }; gorevVer(S, sira[0]);
}
export function gorevDevret(S) {
  if (hukumetVar(S) || !S.gorev) return;
  const { sira, parti } = S.gorev, i = (sira.indexOf(parti) + 1) % sira.length;
  if (i === 0) S.gorev.tur++;
  S.kurma = null; S.basarisiz++; // her görevlendirme buradan bir kez geçer: süre doldu, iade edildi ya da güvenoyu alınamadı
  if (S.basarisiz >= BASARISIZ_SINIRI && S.ay < ERKEN_SON) {
    S.askida = { ...S.gorev, parti: sira[i] }; S.gorev = null; // oylama sonuçlanana kadar görev dağıtılmaz
    haber(S, 'Üç görevlendirme üst üste sonuçsuz kaldı. Meclis erken seçim önergesini görüşecek.', 'kotu');
  } else gorevVer(S, sira[i]);
}
const ERKEN_RET = { ger: 2, ord: -2, dem: -2 };
export function erkenOyla(S, tutum) {
  oylamaBaslat(S, { tur: 'erken', sahibi: 'hukumet', tutum, hedef: tutum === 'evet' ? 1 : -1, beklenen: sandalyeDagit(oyOrani(S), !!S.yasalar.secim),
    hava: Object.fromEntries(SIRA.map(p => [p, gurultu(S, 28)])) }); // her partinin yönetimi önergeye o günkü hesabıyla bakar
}
export const gorevBende = S => S.gorev?.parti === S.parti;
export function gorevIade(S) { if (!gorevBende(S)) return false; gorevDevret(S); siradaki(S); return true; }
// Eski kayıtları yeni kurallara taşır
export function kayitUyarla(S) {
  S.hafiza ??= []; S.sayac ??= {}; S.iz ??= {}; S.basarim ??= [];
  S.kom ??= 48; S.senato ??= senatoKur(); S.soz ??= {}; S.sozum ??= []; S.gorusme ??= null; S.kurultay ??= null; S.genel ??= null; S.radyo ??= null;
  S.ada ??= null; S.yerel ??= null; S.akis ??= { atla: [], gec: [] };
  S.kaynak = Math.min(12, S.kaynak); S.arasi = { ...ILISKILER, ...S.arasi };
  S.kapali ??= Object.fromEntries(KURULACAK.map(p => [p, 1])); S.kopus ??= {};
  baskiKur(S);
  for (const p of KURULACAK) if (S.sandalye[p] === undefined) { S.sandalye[p] = 0; for (const k in S.oy) S.oy[k][p] = .01; if (p !== S.parti) S.iliski[p] = ILISKILER[cift(S.parti, p)] ?? 50; S.bloklar.push({ id: p + '.grup', parti: p, ad: PARTILER[p].ad, konum: PARTILER[p].konum, aciklama: '', n: 0, sadakat: 60 }); }
  S.basarisiz ??= 0; S.erkenRet ??= 0; S.askida ??= null; S.ozet ??= null;
  if (S.bayrak.hareket?.hedef === S.parti) { S.kuyruk = S.kuyruk.map(x => x === 'meclis_hareketi' ? 'vekil_katildi' : x); if (S.ekran.id === 'meclis_hareketi') S.ekran.id = 'vekil_katildi'; }
  // kaldırılan "Çare erken seçim mi?" olayı
  S.kuyruk = S.kuyruk.filter(x => x !== 'kriz_secim');
  if (S.ekran.id === 'kriz_secim' && S.ekran.tur === 'olay') { S.ekran = { tur: 'masa' }; siradaki(S); }
  if (!hukumetVar(S) && !S.gorev && !S.askida && !S.bitti) { gorevBaslat(S); if (S.ekran.tur === 'kurma') S.ekran = { tur: 'masa' }; S.kurma = null; if (S.ekran.tur === 'masa') siradaki(S); }
  return S;
}

/* ---------------- koalisyon ---------------- */
export const maddeSever = (p, id) => { const y = YASA[id]; return nokta(y.yon, PARTILER[p].konum) * 3.2 + (y.ozel?.[p] || 0) * .5; };
export const maddeler = () => YASALAR.filter(y => y.prot);
export function kurmaBaslat(S) {
  if (hukumetVar(S) || !S.gorev) return false;
  const g = S.gorev.parti;
  S.kurma = { uyeler: g === S.parti ? [g] : [g, S.parti], basbakan: g, bakanlik: {}, protokol: [] };
  bakanlikOtomatik(S); S.ekran = { tur: 'kurma' }; return true;
}
export function kurmaUye(S, p) {
  const k = S.kurma; if (p === S.parti || p === S.gorev.parti) return;
  k.uyeler = k.uyeler.includes(p) ? k.uyeler.filter(x => x !== p) : [...k.uyeler, p];
  if (!k.uyeler.includes(k.basbakan)) k.basbakan = S.gorev.parti;
  bakanlikOtomatik(S);
}
export function kurmaBasbakan(S, p) { if (gorevBende(S) && S.kurma.uyeler.includes(p)) S.kurma.basbakan = p; }
// Verilen tavizlere kendi grubunuzun tepkisi (hükümet kurulunca parti birliğine işler)
export function partiTepkisi(S, k = S.kurma) {
  const top = k.uyeler.reduce((a, p) => a + S.sandalye[p], 0), pay = BAKANLIKLAR.filter(b => k.bakanlik[b.id] === S.parti).length / 16 - S.sandalye[S.parti] / top;
  const madde = k.protokol.reduce((a, id) => a + (OYNANIR[S.parti].program.includes(id) ? 2 : sinirla(maddeSever(S.parti, id) * .5, -5, 1)), 0);
  const bas = k.basbakan !== S.parti && S.sandalye[k.basbakan] < S.sandalye[S.parti] ? -12 : 0;
  return Math.round(sinirla(sinirla(pay * 55, -12, 3) + madde + bas, -25, 8));
}
export function bakanlikOtomatik(S) {
  const k = S.kurma, top = k.uyeler.reduce((a, p) => a + S.sandalye[p], 0), sayi = {}, kota = {};
  for (const p of k.uyeler) { sayi[p] = 0; kota[p] = 16 * S.sandalye[p] / top; }
  k.bakanlik = {};
  const kucukten = [...k.uyeler].sort((a, b) => S.sandalye[a] - S.sandalye[b]);
  for (const p of kucukten) for (const b of (ISTEK[p] || []).slice(0, 2)) if (!k.bakanlik[b] && sayi[p] < Math.max(1, Math.round(kota[p]))) { k.bakanlik[b] = p; sayi[p]++; }
  for (const { id } of BAKANLIKLAR) if (!k.bakanlik[id]) {
    const p = [...k.uyeler].sort((a, b) => (kota[b] - sayi[b] + (ISTEK[b]?.includes(id) ? .5 : 0)) - (kota[a] - sayi[a] + (ISTEK[a]?.includes(id) ? .5 : 0)))[0];
    k.bakanlik[id] = p; sayi[p]++;
  }
}
export function bakanlikCevir(S, id) { const k = S.kurma, i = k.uyeler.indexOf(k.bakanlik[id]); k.bakanlik[id] = k.uyeler[(i + 1) % k.uyeler.length]; }
export function maddeCevir(S, id) {
  const k = S.kurma;
  if (k.protokol.includes(id)) k.protokol = k.protokol.filter(x => x !== id); else if (k.protokol.length < 5) k.protokol.push(id);
}
export function kabulPuani(S, k, p) {
  const top = k.uyeler.reduce((a, q) => a + S.sandalye[q], 0), diger = k.uyeler.filter(q => q !== p), g = [];
  const ekle = (ad, v) => { v = Math.round(v); if (v) g.push([ad, v]); };
  ekle('Hükûmete girme isteği', p === 'AP' || p === 'CHP' ? 8 : 21);
  for (const q of diger) { const v = iliski(S, p, q) - 50; ekle(q === S.parti ? 'Sizinle ilişkisi' : `${PARTILER[q].kisa} ile ilişkisi`, v * (q === S.parti ? 1.1 : v < 0 ? .8 : .4)); }
  if (diger.includes(S.parti)) ekle('Sizinle ilgili hatırladıkları', hafizaPuani(S, p));
  if (diger.includes(S.parti) && sozVar(S, p, 'kabine')) ekle('Görüşmede verdiği söz', 8);
  ekle('Program yakınlığı', sinirla(diger.reduce((a, q) => a + program(p, q) * S.sandalye[q], 0) / Math.max(1, diger.reduce((a, q) => a + S.sandalye[q], 0)) * .5, -20, 10));
  const n = BAKANLIKLAR.filter(b => k.bakanlik[b.id] === p), pay = n.length / 16 - S.sandalye[p] / top;
  ekle('Bakanlık sayısı', sinirla(pay * 160, -30, 22));
  ekle('İstediği bakanlıklar', Math.min(18, n.filter(b => ISTEK[p]?.includes(b.id)).length * 6) - (n.some(b => ISTEK[p]?.includes(b.id)) ? 0 : 6));
  ekle('Protokol maddeleri', sinirla(k.protokol.reduce((a, id) => a + maddeSever(p, id), 0), -30, 26));
  if (k.basbakan === p) ekle('Başbakanlık onda', 26);
  else { const b = PARTILER[k.basbakan]; if (S.sandalye[k.basbakan] < S.sandalye[p]) ekle(`Başbakanlığın ${b.kisa} partisinde olması`, -48); }
  ekle('Hükümetsizlik baskısı', Math.min(14, S.bosluk * 2));
  ekle('Zorluk derecesi', ZORLUKLAR[S.zorluk].ortak);
  const toplam = g.reduce((a, x) => a + x[1], 0);
  const engel = masayaOturmaz(S, k.uyeler, p);
  return { toplam, gerekce: g, engel, kabul: !engel && toplam >= 50 };
}
export const HUKUMET_ADI = (S, basbakan) => ({ CHP: 'Ecevit', AP: 'Demirel', MSP: 'Erbakan', DP: 'Bozbeyli', CGP: 'Feyzioğlu', MHP: 'Türkeş' }[basbakan] || PARTILER[basbakan].kisa) + ' hükûmeti';
function hukumetNesnesi(S, k) {
  const sad = {}; for (const p of k.uyeler) if (p !== S.parti) sad[p] = sinirla(40 + (kabulPuani(S, k, p).toplam - 50) * .7 + 12, 38, 82);
  return { tur: 'aday', ad: HUKUMET_ADI(S, k.basbakan), basbakan: k.basbakan, uyeler: [...k.uyeler], bakanlik: { ...k.bakanlik }, protokol: k.protokol.map(id => ({ id, son: S.ay + 15 })), sadakat: sad, ay: S.ay };
}
export const teklifBedeli = S => ZORLUKLAR[S.zorluk].bedel;
export function kurmaTeklif(S) {
  if (S.eylem < 1 || S.kaynak < teklifBedeli(S)) return { kabul: false, red: [], yetersiz: true };
  S.kaynak -= teklifBedeli(S);
  const k = S.kurma, red = k.uyeler.filter(p => p !== S.parti && !kabulPuani(S, k, p).kabul);
  S.eylem = Math.max(0, S.eylem - 1);
  if (red.length) {
    for (const p of red) S.iliski[p] = yuzde(S.iliski[p] - 4);
    haber(S, `Koalisyon görüşmeleri sonuçsuz kaldı. Reddeden: ${red.map(p => PARTILER[p].kisa).join(', ')}.`, 'kotu');
    k.red = red; return { kabul: false, red };
  }
  const h = hukumetNesnesi(S, k); h.tepki = partiTepkisi(S, k); S.kurma = null;
  oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: h });
  return { kabul: true };
}
function aiHukumet(S, kuran) {
  const aday = [['AP', 'MSP', 'CGP', 'MHP'], ['AP', 'DP', 'CGP', 'MHP'], ['AP', 'DP', 'MSP'], ['CHP', 'MSP'], ['CHP', 'DP'], ['CHP', 'CGP'], ['AP', 'MSP', 'DP', 'CGP', 'MHP'], ['CHP', 'CGP', 'MSP']]
    .map(u => ['DP', 'CGP', 'MHP'].includes(S.parti) ? u.filter(p => p !== S.parti) : u).filter(u => u.length > 1)
    .flatMap(u => [u, ...KURULACAK.filter(y => S.sandalye[y]).map(y => [...u, y])]).filter(u => u.every(p => S.sandalye[p]) && !u.includes(S.parti) && u.includes(kuran) && !u.some(p => masayaOturmaz(S, u, p)));
  let iyi = null;
  for (const u of aday) {
    const bas = kuran, k = { uyeler: u, basbakan: bas, bakanlik: {}, protokol: [] };
    const sakla = S.kurma; S.kurma = k; bakanlikOtomatik(S); S.kurma = sakla;
    const ortalama = Math.min(...u.map(p => kabulPuani(S, k, p).toplam)), h = { ...hukumetNesnesi(S, k), sadakat: Object.fromEntries(u.map(p => [p, 62])) };
    let e = 0, r = 0; for (const b of S.bloklar) { const x = blokTahmini(S, b, { tur: 'guven', hukumet: h, ikna: {}, tutum: 'hayir' }).evet; e += b.n * x; r += b.n * (1 - x); }
    const puan = ortalama + Math.min(30, (e - r) * .15) + gurultu(S, 12);
    if (!iyi || puan > iyi.puan) iyi = { puan, h };
  }
  return iyi && iyi.puan > 16 ? iyi.h : null;
}

// Görevli parti sizi ortaklığa çağırır. Listeyi o yazar: kilit bakanlıkları ve başbakanlığı kendine ayırır, protokole önce kendi maddesini koyar.
export function ortaklikTeklifi(S) {
  const kuran = S.gorev?.parti; if (!kuran || kuran === S.parti || hukumetVar(S)) return null;
  const otekiler = SIRA.filter(p => p !== 'BGS' && p !== kuran && p !== S.parti && S.sandalye[p]);
  let iyi = null;
  for (const u of [[], ...otekiler.map(p => [p]), ...otekiler.flatMap((p, i) => otekiler.slice(i + 1).map(q => [p, q]))]) {
    const uyeler = [kuran, S.parti, ...u], top = uyeler.reduce((a, p) => a + S.sandalye[p], 0);
    if (uyeler.some(p => masayaOturmaz(S, uyeler, p))) continue;
    const k = { uyeler, basbakan: kuran, bakanlik: {}, protokol: [] }, sakla = S.kurma; S.kurma = k; bakanlikOtomatik(S); S.kurma = sakla;
    const benim = BAKANLIKLAR.filter(b => k.bakanlik[b.id] === S.parti).map(b => b.id);
    if (benim.length > 3) k.bakanlik[benim.find(b => ISTEK[S.parti]?.includes(b)) || benim[0]] = kuran;
    const acik = maddeler().filter(y => !S.yasalar[y.id]);
    const onun = [...acik].sort((a, b) => maddeSever(kuran, b.id) - maddeSever(kuran, a.id))[0]; if (onun && maddeSever(kuran, onun.id) > 0) k.protokol.push(onun.id);
    const bizim = acik.filter(y => OYNANIR[S.parti].program.includes(y.id) && !k.protokol.includes(y.id) && maddeSever(kuran, y.id) > -3).sort((a, b) => maddeSever(kuran, b.id) - maddeSever(kuran, a.id))[0]; if (bizim) k.protokol.push(bizim.id);
    if (kabulPuani(S, k, kuran).toplam < 35 || u.some(p => !kabulPuani(S, k, p).kabul)) continue;
    const h = hukumetNesnesi(S, k); let fark = 0;
    for (const b of S.bloklar) fark += b.n * (2 * blokTahmini(S, b, { tur: 'guven', sahibi: 'oyuncu', hukumet: h, ikna: {}, tutum: 'evet' }).evet - 1);
    const puan = Math.min(60, fark) - u.length * 12 + (top >= 226 ? 20 : 0) + gurultu(S, 8);
    if (fark > -20 && (!iyi || puan > iyi.puan)) iyi = { puan, k };
  }
  return iyi?.k ?? null;
}
export function ortaklikKabul(S) {
  const k = S.bayrak.ortaklik; S.bayrak.ortaklik = null;
  const h = hukumetNesnesi(S, k); h.tepki = partiTepkisi(S, k);
  for (const p in h.sadakat) h.sadakat[p] = Math.max(34, h.sadakat[p] - 12); // aceleyle imzalanan liste: güven düşük başlar
  oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: h });
}
export function ortaklikPazarlik(S) { S.kurma = S.bayrak.ortaklik; S.bayrak.ortaklik = null; S.ekran = { tur: 'kurma' }; }

/* ---------------- ay döngüsü ---------------- */
// Ekonominin hükûmet partilerine aylık oy etkisi (puan, başbakanın partisi için). %30'un üstündeki enflasyon da götürmeye devam eder.
export const ekonomiEtkisi = S => Math.max(-.325, (17 - S.enf) * .025) - Math.min(.5, Math.max(0, S.enf - 30) * .0125) + (S.buy - 5) * .05 - S.kitlik * .3;
const ORTAK_PAYI = .4; // ortağın yükü; %12'den küçük partide oyuyla orantılı azalır
function ekonomiOyu(S) {
  const d = ekonomiEtkisi(S), o = oyOrani(S), u = S.hukumet.uyeler, top = u.reduce((a, p) => a + S.sandalye[p], 0) || 1;
  for (const p of u) { const pay = .35 * S.sandalye[p] / top; herkeseKaydir(S, p, d * (p === S.hukumet.basbakan ? .65 + pay : Math.max(pay, ORTAK_PAYI * Math.min(1, o[p] / 12)))); }
}
function ekonomiIslet(S) {
  const c = ZORLUKLAR[S.zorluk].carpan, eskiKitlik = S.kitlik;
  S.kitlik = S.dov < 250 ? 2 : S.dov < 600 ? 1 : 0;
  if (S.kitlik > eskiKitlik) haber(S, S.kitlik === 2 ? 'Döviz bitti. Akaryakıt, yağ ve ilaç bulunmuyor.' : 'Döviz azaldı, bazı mallar karaborsaya düştü.', 'kotu');
  const hedef = 9.5 + S.petrol * 5 * c + Math.max(0, -S.but) * 1.5 + S.kitlik * 6 + S.ambargo * 1;
  S.enf = sinirla(S.enf + (hedef - S.enf) * .09 + gurultu(S, .7), 2, 80);
  S.buy = sinirla(S.buy + ((6.4 - S.kitlik * 3 - S.petrol * .6 - Math.max(0, S.enf - 22) * .08 + sinirla(-S.but, -2, 3) * .35) - S.buy) * .1 + gurultu(S, .35), -8, 14);
  S.isz = sinirla(S.isz + (5.2 - S.buy) * .035 + .02, 3, 25);
  S.dov = sinirla(S.dov + 34 - S.petrol * 78 * c - S.ambargo * 14 - Math.max(0, S.enf - 20) * 1.5 + S.dovA + gurultu(S, 24), 0, 6000);
  S.dovA *= .985;
  S.but = sinirla(S.but - .035 * c, -9, 4);
}
function toplumIslet(S) {
  const c = ZORLUKLAR[S.zorluk].carpan;
  const gHedef = 30 + S.ay * .75 * c + Math.max(0, S.enf - 18) * .8 + S.kitlik * 5 + (S.isz - 8) * 1.2 + (hukumetVar(S) ? 0 : 5) + (50 - S.dem) * .12;
  S.ger = yuzde(S.ger + (gHedef - S.ger) * .1 + gurultu(S, 2));
  const oHedef = 72 - Math.max(0, S.ger - 40) * .95 * c - (hukumetVar(S) ? 0 : Math.min(18, S.bosluk * 1.6)) - S.kitlik * 4 + (S.kom - 50) * .2;
  S.ord = yuzde(S.ord + (oHedef - S.ord) * .1 + gurultu(S, 1.5));
  if (hukumetVar(S)) { ekonomiOyu(S); hukumetOyu(S, -Math.max(0, S.ger - 38) * .012 - .05); }
  // Uzayan hükümetsizlik büyük partileri de yıpratır
  if (!hukumetVar(S) && S.bosluk > 3) for (const p of ['CHP', 'AP']) herkeseKaydir(S, p, -.12);
  // Kazanılan destek ilgi görmezse zamanla eski yerine kayar
  const fark = oyOrani(S)[S.parti] - PARTILER[S.parti].oy; herkeseKaydir(S, S.parti, -fark * (fark > 0 ? .045 : .02));
  // Küçük sağ partilerin erimesi, büyüklerin toparlaması
  if (S.parti !== 'DP') { oyKaydir(S, 'koylu', 'DP', -.12); oyKaydir(S, 'esnaf', 'DP', -.1); }
  if (S.ger > 42 && S.parti !== 'MHP') { oyKaydir(S, 'genc', 'MHP', .16); oyKaydir(S, 'esnaf', 'MHP', .1); }
  for (const p of ['CHP', 'AP']) if (p !== S.parti) herkeseKaydir(S, p, .1 + gurultu(S, .3));
  if (S.parti !== 'MSP') herkeseKaydir(S, 'MSP', gurultu(S, .2) - .04);
}
const KRIZLER = ['bir atama yüzünden kapıyı çarptı', 'bakanlar kurulunda masayı terk etti', 'grup toplantısında ortaklığı tartışmaya açtı', 'genelgenin kendisinden habersiz çıktığını söyledi', 'gazeteye "her şeye mecbur değiliz" demeci verdi', 'kadro dağıtımında hakkının yendiğini açıkladı'];
function siyasetIslet(S) {
  const Z = ZORLUKLAR[S.zorluk];
  if (iktidarda(S)) {
    S.karne.iktidarAy++; if (basbakanMi(S)) S.karne.basbakanAy++;
    // Ortakların güveni dalgalıdır: her ay iner çıkar, arada bir kriz ya da yakınlaşma yaşanır
    for (const p of ortaklar(S)) {
      const once = S.hukumet.sadakat[p], olta = rast(S), kriz = (Z.oynaklik + Math.max(0, 50 - S.iliski[p]) * .3) / 60;
      let v = -Z.asinma * (1 + (S.ay - S.hukumet.ay) / 24) + (S.iliski[p] - 50) * .035 + S.hukumet.uyeler.reduce((a, q) => a + (q === p ? 0 : Math.min(0, iliski(S, p, q) - 40) * .05), 0) + gurultu(S, Z.oynaklik);
      if (olta < kriz) { v -= 9 + rast(S) * 11; haber(S, `${PARTILER[p].ad} ${KRIZLER[Math.floor(rast(S) * KRIZLER.length)]}. Ortağın güveni sarsıldı.`, 'kotu'); }
      else if (olta > .88) { v += 8 + rast(S) * 9; haber(S, `${PARTILER[p].ad} ile hava yumuşadı, ortağın güveni arttı.`, 'hukumet'); }
      S.hukumet.sadakat[p] = yuzde(once + v); (S.hukumet.egilim ??= {})[p] = Math.round(S.hukumet.sadakat[p] - once);
    }
    for (const m of S.hukumet.protokol) if (!m.durum && S.ay > m.son && !senatoda(S, m.id)) {
      m.durum = 'bozuldu'; S.karne.bozulan++;
      const kizan = ortaklar(S).filter(p => maddeSever(p, m.id) > 0); for (const p of kizan) { S.hukumet.sadakat[p] = yuzde(S.hukumet.sadakat[p] - 16); hatirla(S, p, 'bozuk'); }
      if (kizan.length) haber(S, `Protokoldeki "${YASA[m.id].ad}" sözü tutulmadı. Ortaklar öfkeli.`, 'kotu');
    }
  } else if (hukumetVar(S)) for (const p of S.hukumet.uyeler) S.hukumet.sadakat[p] = yuzde((S.hukumet.sadakat[p] ?? 62) - 1.2 + gurultu(S, Z.oynaklik));
  if (!hukumetVar(S)) S.bosluk++;
  for (const b of oyuncuHizipleri(S)) b.sadakat = yuzde(b.sadakat + (55 - b.sadakat) * .02 - (b.id.endsWith('merkez') ? -.4 : .15));
  // İlişkiler yavaşça dönemin havasına döner; aynı kabinede yakınlaşılır, iktidar ile muhalefet uzaklaşır
  const kab = hukumetVar(S) ? S.hukumet.uyeler : [];
  for (const c in ILISKILER) {
    const [a, b] = c.split('|'), ia = kab.includes(a), ib = kab.includes(b), x = iliski(S, a, b);
    iliskiDegis(S, a, b, (ILISKILER[c] - x) * .02 + (ia && ib ? .7 : ia !== ib ? -.25 : 0) + (a === S.parti || b === S.parti ? 0 : gurultu(S, .8)));
  }
  const birlik = partiBirligi(S) > 62, cift = S.ay % 2 === 0;
  const gelir = { kolay: 1 + iktidarda(S) + birlik, normal: 1 + (cift && iktidarda(S)) + (!cift && birlik), zor: +(cift || iktidarda(S) || birlik) }[S.zorluk];
  S.kaynak = Math.min(12, S.kaynak + (S.huzursuz >= 85 ? 0 : gelir)); // parti dağılırken siyasi güç gelmez
}
export function ayBitir(S) {
  if (S.bitti) return;
  const once = ozetOncesi(S);
  S.ay++;
  S.eylem = ZORLUKLAR[S.zorluk].eylem; if (S.danisman > 0) S.danisman--;
  S.cekis = 0;
  for (const k in S.bekle) if (--S.bekle[k] <= 0) delete S.bekle[k];
  ekonomiIslet(S); toplumIslet(S); siyasetIslet(S); sozIslet(S); orduIslet(S); const hareket = dolasimIslet(S); baskiIslet(S); gecmisYaz(S);
  ozetYaz(S, once); if (S.ord < 20) S.sayac.ucurum = 1;
  if (S.ord <= DARBE) { if (S.sayac.muhtira) return bitir(S, 'darbe'); S.ord = DARBE + 1; } // tanklardan önce bir kez muhtıra gelir
  if (S.ay >= SON_AY) { S.kuyruk = ['genel_kampanya', 'ersun', 'taksim_mektup', 'genel_secim']; return siradaki(S); }
  S.kuyruk = []; const q = olaylariTopla(S); if (hareket) q.unshift(hareket.hedef === S.parti ? 'vekil_katildi' : 'meclis_hareketi'); baskiOlaylari(S, q); senatoIslet(S, q); orduOlaylari(S, q); S.kuyruk = [...new Set([...S.kuyruk, ...q])];
  siradaki(S);
}
function olaylariTopla(S) {
  const q = [];
  const uygun = OLAYLAR.filter(o => !S.gorulen[o.id] && o.ay !== undefined && (!o.p || o.p.includes(S.parti)) && !S.akis.atla.includes(o.id) && S.ay >= o.ay + (o.pencere !== 0 && S.akis.gec.includes(o.id) ? 1 : 0) && S.ay <= o.ay + (o.pencere ?? 1) && (!o.kosul || o.kosul(S))).sort((a, b) => a.ay + (a.pencere ?? 1) - b.ay - (b.pencere ?? 1)); // süresi dolacak olan önce
  q.push(...uygun.slice(0, S.ay === SON_AY - 1 ? 3 : 2).map(o => o.id)); // seçim öncesi son ay yoğundur
  if (tarih(S.ay).ay === 1 && hukumetVar(S)) q.push('butce');
  // siyasi zorunlu gelişmeler
  if (hukumetVar(S)) {
    const kacan = ortaklar(S).find(p => S.hukumet.sadakat[p] < 20);
    if (kacan) { S.bayrak.kacan = kacan; q.push('ortak_cekildi'); }
    else if (iktidarda(S)) {
      const g = (S.enf - 18) * .006 + (S.ger - 45) * .003 + Math.max(0, 240 - iktidarSandalye(S)) * .004 + .05;
      if (S.ay - S.hukumet.ay > 2 && !S.bekle.gensoru && rast(S) < g) { S.bekle.gensoru = 5; q.push('gensoru_geldi'); }
    } else {
      const zayif = S.hukumet.uyeler.filter(p => p !== S.hukumet.basbakan).find(p => (S.hukumet.sadakat[p] ?? 60) < 26);
      if (zayif && rast(S) < .4) { haber(S, `${PARTILER[zayif].ad} ortaklıktan ayrıldı. ${S.hukumet.ad} istifa etti.`, 'hukumet'); hukumetDussun(S); q.push('hukumet_dustu'); }
      else if (S.ay - S.hukumet.ay > 1 && !S.bekle.tasari && rast(S) < .3) {
        const u = S.hukumet.uyeler, y = YASALAR.filter(y => !S.yasalar[y.id] && !senatoda(S, y.id) && !(S.ay - S.reddedilen[y.id] < 10) && y.prot)
          .map(y => [u.reduce((a, p) => a + maddeSever(p, y.id) * S.sandalye[p], 0) / iktidarSandalye(S) + gurultu(S, 6), y]).sort((a, b) => b[0] - a[0])[0];
        if (y && y[0] > 2) { S.bekle.tasari = 4; S.bayrak.tasari = y[1].id; q.push('hukumet_tasarisi'); }
      }
    }
  } else if (S.gorev) {
    const davet = !gorevBende(S) && !S.gorev.geldi && rast(S) < (S.sandalye[S.gorev.parti] > S.sandalye[S.parti] ? .55 : .15) ? ortaklikTeklifi(S) : null; // her görevlendirmede en çok bir kez
    const h = !davet && !gorevBende(S) && rast(S) < .5 + S.gorev.tur * .15 ? aiHukumet(S, S.gorev.parti) : null;
    if (davet) { S.gorev.geldi = true; S.bayrak.ortaklik = davet; q.push('ortaklik_teklifi'); }
    else if (h) { S.bayrak.aday = h; q.push('rakip_hukumet'); }
    else if (--S.gorev.kalan <= 0) gorevDevret(S);
  }
  const yaris = yarisVar(S); if (yaris) { S.bekle.yaris = 12; S.bekle.isyan = 6; q.push('baskanlik_yarisi'); }
  if (partiBirligi(S) < 34 && !S.bekle.isyan) { S.bekle.isyan = 6; q.push('parti_isyani'); }
  const zayifKanat = oyuncuHizipleri(S).filter(b => b.n > 5).sort((a, b) => a.sadakat - b.sadakat)[0];
  if (zayifKanat && zayifKanat.sadakat < 45 && !S.bekle.kopma && !q.includes('parti_isyani') && rast(S) < .45) { S.bekle.kopma = 7; S.bayrak.kanat = zayifKanat.id; q.push('kanat_kopuyor'); }
  if (S.ord < 28 && S.ord >= 20 && !S.bekle.uyari) { S.bekle.uyari = 9; q.push('ordu_uyarisi'); }
  // eski bir karar geri döner
  const z = zincirAdaylari(S); if (q.length < 3 && z.length && rast(S) < .4) q.push(sec(S, z).id);
  // boş kalan aylara genel olay
  if (q.length < 2) {
    const g = OLAYLAR.filter(o => o.genel && !(S.bekle['o_' + o.id]) && (!o.kosul || o.kosul(S)));
    const yeni = g.filter(o => S.gorulen[o.id] === undefined); // önce bu oyunda görülmeyenler
    if (g.length && rast(S) < .9) { const o = sec(S, yeni.length && rast(S) < .7 ? yeni : g); S.bekle['o_' + o.id] = o.tekrar || 14; q.push(o.id); }
  }
  return q;
}
// Sırada beklerken anlamı kalmayan siyasi olayları atlar
function gecerli(S, id) {
  if (['butce', 'hukumet_tasarisi'].includes(id)) return hukumetVar(S);
  if (['gensoru_geldi'].includes(id)) return hukumetVar(S) && iktidarda(S);
  if (['kibris_red', 'kibris_harekat', 'kibris_ateskes'].includes(id)) return adaSuruyor(S);
  if (id === 'ortak_cekildi') return S.hukumet.uyeler.includes(S.bayrak.kacan);
  if (id.startsWith('senato_')) return !!S.bayrak.senato;
  if (id === 'erken_secim') return !!S.askida;
  if (id === 'ortaklik_teklifi') return !hukumetVar(S) && !!S.bayrak.ortaklik && S.gorev?.parti === S.bayrak.ortaklik.basbakan;
  if (id === 'gorev_verildi') return !hukumetVar(S) && !!S.gorev;
  if (['rakip_hukumet', 'hukumet_dustu', 'irmak'].includes(id)) return !hukumetVar(S);
  return true;
}
export function siradaki(S) {
  if (S.bitti) return;
  const id = S.kuyruk.shift() ?? (S.askida ? 'erken_secim' : undefined); // bekleyen oylama varken masaya dönülmez
  if (!id) { S.ekran = { tur: 'masa' }; eliDoldur(S); return; }
  const o = OLAY[id];
  if (!gecerli(S, id)) return siradaki(S);
  S.gorulen[id] = S.ay;
  S.ekran = { tur: 'olay', id };
  if (o.giris) o.giris(S, API);
}
const cagir = (f, S) => typeof f === 'function' ? f(S) : f;
export function secenekler(S, tanim) {
  let l = cagir(tanim.secenek, S);
  if (!l) l = cagir(iktidarda(S) ? tanim.iktidar : tanim.muhalefet, S);
  const sag = !tanim.deste && SAG[tanim.id]; if (sag) l = [...l, ...sag.filter(x => !x.yer || (x.yer === 'i') === iktidarda(S))];
  const ek = PARTI_EK[(tanim.deste ? '@' : '') + tanim.id]; if (ek) l = [...l, ...ek.filter(([p, x]) => p.includes(S.parti) && (!x.yer || (x.yer === 'i') === iktidarda(S))).map(([, x]) => ({ ...x, ozel: S.parti }))];
  const ozel = OZEL[(tanim.deste ? '@' : '') + tanim.id]?.[S.parti]; if (ozel) l = [...l, { ...ozel, ozel: S.parti }];
  return l.filter(x => (!x.p || x.p.includes(S.parti)) && (!x.goster || x.goster(S))).map(x => ({ ...x, not: cagir(x.not, S), engel: (x.kosul && !x.kosul(S) ? x.engel || 'Koşullar uygun değil.' : null) || (x.etki?.kay < 0 && S.kaynak < -x.etki.kay ? `En az ${-x.etki.kay} siyasi güç gerekir.` : null) }));
}
function secenekUygula(S, x, tanim, kaynakTur) {
  etkiUygula(S, x.etki, x.yon);
  if (kaynakTur === 'olay') { izBirak(S, tanim.id, x.ad); if (tanim.iz) say(S, 'zincir'); if (iktidarda(S) && x.etki?.kibris === 'harekat1') say(S, 'harekat'); if (iktidarda(S) && ['serbest', 'denetimli'].includes(x.etki?.hashas)) say(S, 'hashas'); }
  const ulke = kaynakTur === 'olay' ? (iktidarda(S) ? tanim.gelis : tanim.gidis) : null; // seçimden bağımsız, olayın kendi getirdiği
  if (ulke) etkiUygula(S, ulke);
  const once = S.ekran, baslik = cagir(tanim.ad, S); // başlık seçimden önceki duruma göre: yap görevi askıya alabilir
  if (x.yap) x.yap(S, API);
  if (S.bitti) return;
  if (S.ekran === once) S.ekran = { tur: 'sonuc', baslik, metin: cagir(x.sonuc, S) || '', etki: x.etki || {}, yon: x.yon, ek: x.ek, ulke };
}
export function olaySec(S, i) {
  const o = OLAY[S.ekran.id], x = secenekler(S, o)[i]; if (!x || x.engel) return false;
  secenekUygula(S, x, o, 'olay'); return true;
}

/* ---------------- kartlar ---------------- */
export function kartUygun(S, k, eldeki) {
  if (!k || S.bekle['k_' + k.id] || (!eldeki && S.el.includes(k.id))) return false;
  if ((k.deste === 'hukumet' || k.deste === 'dis') && !iktidarda(S)) return false;
  if ((k.deste === 'muhalefet' || k.deste === 'dismuh') && iktidarda(S)) return false;
  if (k.p && !k.p.includes(S.parti)) return false;
  return !k.kosul || !!k.kosul(S);
}
export const desteler = S => ['parti', iktidarda(S) ? 'hukumet' : 'muhalefet', iktidarda(S) ? 'dis' : 'dismuh'].map(d => ({ id: d, sayi: KARTLAR.filter(k => k.deste === d && kartUygun(S, k)).length }));
export const EL_SINIRI = 4;
export function kartCek(S, deste) {
  if (S.el.length >= EL_SINIRI) return false;
  const l = KARTLAR.filter(k => k.deste === deste && kartUygun(S, k)); if (!l.length) return false;
  const k = sec(S, l); S.el.push(k.id); return k.id;
}
function eliDoldur(S) { // ay başında bir kart kendiliğinden gelir
  if (S.cekis) return; S.cekis = 1;
  S.el = S.el.filter(k => kartUygun(S, KART[k], true));
  if (S.el.length < 3) kartCek(S, sec(S, ['parti', iktidarda(S) ? 'hukumet' : 'muhalefet']));
}
export function kartAt(S, id) { S.el = S.el.filter(x => x !== id); S.bekle['k_' + id] = 3; }
export function kartAc(S, id) { if (!S.el.includes(id) || S.eylem < 1) return false; S.ekran = { tur: 'kart', id }; return true; }
export function kartSec(S, i) {
  const k = KART[S.ekran.id], x = secenekler(S, k)[i]; if (!x || x.engel || S.eylem < 1) return false;
  S.eylem--; S.el = S.el.filter(a => a !== k.id); S.bekle['k_' + k.id] = k.bekle || 8;
  secenekUygula(S, x, k, 'kart'); return true;
}
export function kartKapat(S) { if (S.ekran?.tur === 'kart') S.ekran = { tur: 'masa' }; } // hamle harcamadan ele geri döner
// Devlet yetkisi isteyen görevler (iktidar: 1) yalnızca hükûmetteyken, karşılıkları (muhalefet: 1) dışarıdayken görünür.
export const danismanlar = S => DANISMANLAR[S.parti].map(d => ({ ...d, eylemler: d.eylemler.filter(x => iktidarda(S) ? !x.muhalefet : !x.iktidar) }));
export function danismanAc(S, id) { if (!danismanlar(S).some(d => d.id === id)) return false; S.ekran = { tur: 'danisman', id }; return true; }
export function danismanSec(S, id, i) {
  const d = danismanlar(S).find(d => d.id === id), e = d?.eylemler[i]; if (!e || S.danisman > 0 || (e.etki.kay < 0 && S.kaynak < -e.etki.kay)) return false;
  S.danisman = 4; etkiUygula(S, e.etki, e.yon);
  S.ekran = { tur: 'sonuc', baslik: d.ad, metin: e.sonuc, etki: e.etki, yon: e.yon }; return true;
}
export function masayaDon(S) {
  if (S.sandik) { delete S.sandik; return secimYap(S); }
  S.ekran = null; if (S.kuyruk.length || S.askida) siradaki(S); else S.ekran = { tur: 'masa' };
}

/* ---------------- yasa teklifi ---------------- */
export function yasaDurumu(S, y) {
  if (S.yasalar[y.id]) return { kapali: 'Yürürlükte' };
  if (senatoda(S, y.id)) return { kapali: 'Senatoda bekliyor' };
  if (S.ay - S.reddedilen[y.id] < 6) return { kapali: 'Yakın zamanda reddedildi' };
  if (!hukumetVar(S)) return { kapali: 'Hükûmet kurulmadan Meclis yasa çıkarmıyor' };
  if (S.bekle.yasa) return { kapali: `Komisyon dolu (${S.bekle.yasa} ay)` };
  if (S.eylem < 1) return { kapali: 'Bu ay hamle kalmadı' };
  return {};
}
export function yasaTeklif(S, id) {
  if (yasaDurumu(S, YASA[id]).kapali) return false;
  S.eylem--; S.bekle.yasa = 3; oylamaBaslat(S, { tur: 'yasa', id, sahibi: 'oyuncu' }); return true;
}
export function oylamaVazgec(S) { // yalnızca teklif aşamasında
  const o = S.oylama; if (o.sonuc || o.sahibi !== 'oyuncu' || o.tur !== 'yasa' || o.israr) return false;
  for (const k in o.ikna) S.kaynak += o.ikna[k] * iknaBedeli(S, k);
  S.eylem++; delete S.bekle.yasa; S.oylama = null; S.ekran = { tur: 'masa' }; return true;
}

/* ---------------- seçim ve bitiş ---------------- */
export function secimYap(S) {
  const o = oyOrani(S), c = {}; let t = 0;
  for (const p of SIRA) { c[p] = S.kapali[p] ? 0 : Math.max(.1, o[p] * (1 + gurultu(S, .05))); t += c[p]; }
  for (const p of SIRA) c[p] = c[p] / t * 100;
  const eski = { ...S.sandalye }, son = sandigiSay(S, c, S.ay >= SON_AY);
  S.sandalye = son.sandalye; S.secim++; S.basarisiz = 0; S.erkenRet = 0; S.askida = null;
  S.sonSecim = { oy: son.oy, il: son.il, sandalye: { ...S.sandalye }, eski, ay: S.ay, final: S.ay >= SON_AY };
  bloklariKur(S);
  const bir = SIRA.reduce((a, p) => S.sandalye[p] > S.sandalye[a] ? p : a);
  haber(S, `Seçim yapıldı. ${PARTILER[bir].kisa} ${S.sandalye[bir]} vekille birinci.`, 'hukumet');
  if (S.ay < SON_AY) { if (hukumetVar(S)) hukumetDussun(S, 'secim'); else { S.kurma = null; S.bosluk = 0; gorevBaslat(S); } } // sandık sırayı baştan kurar: görev önce yeni birinci partinin
  S.ekran = { tur: 'secim' };
}
export function secimSonrasi(S) { if (S.sonSecim.final) bitir(S, 'secim'); else siradaki(S); }
export function bitir(S, neden) {
  S.bitti = true; S.kuyruk = [];
  const o = S.sonSecim?.final ? S.sonSecim.oy : oyOrani(S), P = S.parti, ilk = PARTILER[P].oy;
  const program = OYNANIR[P].program, yapilan = program.filter(id => S.yasalar[id]).length;
  const n = {
    secim: sinirla(5 + (o[P] - ilk) * .45 + (S.sandalye[P] >= 226 ? 2 : 0), 0, 10),
    program: sinirla(yapilan / program.length * 8 + Math.min(2, S.karne.protokol * .5) - S.karne.bozulan * .5, 0, 10),
    ekonomi: sinirla(8.5 - Math.max(0, S.enf - 14) * .3 - S.kitlik * 1.5 + (S.buy - 5) * .4 - Math.max(0, S.isz - 8) * .4, 0, 10),
    huzur: sinirla((100 - S.ger) * .06 + S.dem * .055, 0, 10),
    dis: sinirla((S.abd + S.aet + S.ssc) / 3 * .1 + (100 - S.yun) * .04 - S.ambargo + .6, 0, 10),
    yonetim: sinirla(S.karne.basbakanAy / 44 * 10 + (S.karne.iktidarAy - S.karne.basbakanAy) / 44 * 8 + S.karne.guvenoyu * .5, 0, 10),
  };
  let puan = Math.round((n.secim * 2.5 + n.program * 2 + n.ekonomi * 1.5 + n.huzur * 1.5 + n.dis + n.yonetim * 1.5));
  const hedefler = hedefSonuclari(S);
  puan += hedefler.filter(h => h.tamam).length - 2; // hedeflerin payı en çok iki puan aşağı ya da yukarı
  let son;
  const sirali = [...SIRA].sort((a, b) => S.sandalye[b] - S.sandalye[a]);
  if (neden === 'darbe') { son = 'darbe'; puan = Math.round(puan * .35); }
  else if (neden === 'koltuk') { son = 'koltuk'; puan = Math.round(puan * .5); }
  else if (S.sandalye[P] >= 226) son = 'tekbasina';
  else if (sirali[0] === P) son = 'birinci';
  else if (P !== 'CHP' && P !== 'AP' && S.sandalye[P] >= Math.max(20, PARTILER[P].sandalye) && Math.max(S.sandalye.CHP, S.sandalye.AP) < 226) son = 'kilit';
  else if (o[P] >= ilk) son = 'yukselis';
  else if (o[P] < ilk * .72) son = 'hezimet';
  else son = 'muhalefet';
  S.son = { id: son, puan: sinirla(puan, 0, 100), notlar: n, yapilan, toplam: program.length, hedefler };
  S.ekran = { tur: 'son' };
}

export const API = { blokKop, birles, iliski, iliskiDegis, kurmaBaslat, gorevDevret, gorevBende, erkenOyla, ortaklikKabul, ortaklikPazarlik, partiBirligi, oylamaBaslat, hukumetDussun, secimYap, vekilTasi, haber, rast, siradaki, etkiUygula, herkeseKaydir, bitir, iktidarda, basbakanMi, ortaklar, HUKUMET_ADI };
