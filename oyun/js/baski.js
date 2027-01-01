// Baskı grupları, kaybedilen kesimler ve parti içi huzursuzluk. motor.js çağırır; DOM bilmez.
import { PARTILER, SIRA, HIZIPLER, GRUPLAR, KESIMLER } from './partiler.js';
import { API, rast, haber, oyOrani, oyKaydir, oyAktar, iktidarda, oyuncuHizipleri, partiBirligi } from './motor.js';

const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
// kayip: düşüşlerin çarpanı, kazanc: ilginin çarpanı, huzur: huzursuzluğun çarpanı
const AYAR = { kolay: { kayip: .72, kazanc: 1.15, huzur: .9 }, normal: { kayip: 1, kazanc: 1, huzur: 1 }, zor: { kayip: 1.18, kazanc: .9, huzur: 1.1 } };
export const KIRGIN = 35, KOPUK = 20; // partiden ne kadar giden olursa olsun en az bu kadar vekil kalır
export const altSinir = S => Math.min(10, PARTILER[S.parti].sandalye);

const baslangic = (parti, g) => Math.round(sinirla(68 - 11 * Math.hypot(PARTILER[parti].konum[0] - GRUPLAR[g].konum[0], PARTILER[parti].konum[1] - GRUPLAR[g].konum[1]), 40, 68));
export function baskiKur(S) {
  S.grup ??= Object.fromEntries(Object.keys(GRUPLAR).map(g => [g, baslangic(S.parti, g)]));
  S.grupTaban ??= Object.fromEntries(Object.keys(GRUPLAR).map(g => [g, baslangic(S.parti, g)]));
  S.grupIlgi ??= Object.fromEntries(Object.keys(GRUPLAR).map(g => [g, S.ay]));
  S.grupOnce ??= { ...S.grup }; S.grupEgilim ??= {}; S.grupKopuk ??= {};
  S.taban ??= Object.fromEntries(Object.keys(KESIMLER).map(k => [k, S.oy[k][S.parti]]));
  S.huzursuz ??= 0; S.dayanilmaz ??= 0;
  S.ayrilik ??= { istifa: null, kopma: null, sayi: 0 };
}

/* ---------- seçeneklerin gruplara etkisi ---------- */
// İlgili kesime verilen ya da alınan destek ile siyasi yönün grubun çizgisine uyumu; ayrıca açık `grup` anahtarı
export function grupDelta(S, e = {}, yon) {
  const d = {}, z = AYAR[S.zorluk];
  for (const [g, t] of Object.entries(GRUPLAR)) {
    // Güven zor kazanılır kolay yitirilir: halka hoş gelen söz grubu az, incitici söz çok oynatır
    const oy = e.oy?.[t.kesim] || 0, n = yon ? yon[0] * t.konum[0] + yon[1] * t.konum[1] : 0;
    let v = oy * (oy > 0 ? 1.6 : 3.5) + sinirla(n * (n > 0 ? .8 : 1.6), -7, 3) + (e.grup?.[g] || 0);
    v *= v > 0 ? z.kazanc * sinirla((100 - S.grup[g]) / 55, .15, 1) : z.kayip; // zirveye yakın güven daha az artar
    if (Math.abs(v) >= .5) d[g] = v;
  }
  return d;
}
export function grupUygula(S, e, yon) {
  for (const [g, v] of Object.entries(grupDelta(S, e, yon))) { S.grup[g] = sinirla(S.grup[g] + v, 0, 100); if (v >= 3) S.grupIlgi[g] = S.ay; }
}

/* ---------- kayıplar ve nedenleri ---------- */
// 0: yerinde, 1: kırgın / kayıp, 2: kopmuş / ağır kayıp
export const grupDurumu = (S, g) => S.grup[g] < KOPUK ? 2 : S.grup[g] < KIRGIN ? 1 : 0;
export function kesimDurumu(S, k) {
  if (S.taban[k] < 5) return 0; // partinin zaten tutunamadığı kesim sayılmaz
  const o = S.oy[k][S.parti] / S.taban[k]; return o < .7 ? 2 : o < .85 ? 1 : 0;
}
const agirlik = (S, g) => sinirla((S.grupTaban[g] - 37) / 17, .2, 1.3); // baştan yakın olan grubu yitirmek ağır, zaten uzak olanı yitirmek hafif gelir
export function huzursuzNedenleri(S) {
  const l = [], ekle = (metin, puan) => puan >= 1 && l.push({ metin, puan });
  for (const [g, t] of Object.entries(GRUPLAR)) {
    const d = grupDurumu(S, g), w = agirlik(S, g), dusus = S.grupTaban[g] - S.grup[g], uzak = S.ay - S.grupIlgi[g];
    if (d === 2) ekle(`${t.ad} kopma noktasında`, 17 * w);
    else if (d === 1) ekle(`${t.ad} kırgın`, 11 * w);
    else if (dusus >= 6) ekle(`${t.ad} uzaklaşıyor`, Math.min(11, 5 + (dusus - 8) * .5) * w);
    else if (uzak > 6) ekle(`${t.ad} aylardır aranmadı`, 4 * w);
  }
  for (const [k, t] of Object.entries(KESIMLER)) { const d = kesimDurumu(S, k); if (d) ekle(`${t.ad.split(' ')[0]} desteği ${d === 2 ? 'eridi' : 'geriliyor'}`, (4 + t.pay * .2) * (d === 2 ? 1.9 : 1)); }
  const oran = oyOrani(S)[S.parti] / PARTILER[S.parti].oy;
  if (oran < .93) ekle('Partinin oyu düşüyor', Math.min(22, (.93 - oran) * 90));
  if (S.karne.bozulan) ekle('Protokol sözleri tutulmadı', Math.min(18, S.karne.bozulan * 6));
  const birlik = partiBirligi(S); if (birlik < 50) ekle('Grupta kavga bitmiyor', (50 - birlik) * .5);
  return l.sort((a, b) => b.puan - a.puan);
}
// Kanadın gözettiği grup ve kesimlerden hangileri kaybedildi
const bagi = (S, b) => HIZIPLER[S.parti].find(h => S.parti + '.' + h.id === b.id)?.bag || { grup: [], kesim: [] };
export const kanatBagi = (S, b) => { const x = bagi(S, b); return [...x.grup.map(g => GRUPLAR[g].ad), ...x.kesim.map(k => KESIMLER[k].ad)]; };
export function kanatDerdi(S, b) {
  const x = bagi(S, b);
  const l = [...x.grup.map(g => ({ tur: 'grup', id: g, ad: GRUPLAR[g].ad, d: (grupDurumu(S, g) || (S.grupTaban[g] - S.grup[g] >= 15 ? .5 : 0)) * Math.min(1, agirlik(S, g) + .2) })), ...x.kesim.map(k => ({ tur: 'kesim', id: k, ad: KESIMLER[k].ad, d: kesimDurumu(S, k) }))];
  return l.filter(a => a.d).sort((a, b) => b.d - a.d);
}
export const kizginKanat = S => oyuncuHizipleri(S).filter(b => b.n > 3 && !b.id.endsWith('merkez')).map(b => [b.sadakat - kanatDerdi(S, b).reduce((a, x) => a + x.d, 0) * 8, b]).sort((a, b) => a[0] - b[0])[0]?.[1];

/* ---------- aylık işleyiş ---------- */
export function baskiIslet(S) {
  const z = AYAR[S.zorluk], ik = iktidarda(S);
  for (const [g, t] of Object.entries(GRUPLAR)) {
    const uzak = S.ay - S.grupIlgi[g];
    let v = (uzak > 3 ? Math.min(3.6, 1.6 + (uzak - 4) * .4) : 0) + Math.max(0, S.grup[g] - S.grupTaban[g]) * .05; // sıcaklık da zamanla soğur
    if (ik) { // iktidarda ekonomi de vurur
      if (S.enf > 25 && ['turkis', 'disk', 'esnafk', 'tobder'].includes(g)) v += Math.min(1.5, (S.enf - 25) * .08);
      if (S.kitlik && ['tusiad', 'esnafk'].includes(g)) v += S.kitlik * .7;
    } else v *= .75;
    // Zaten en dipteki grup daha yavaş düşer
    S.grup[g] = sinirla(S.grup[g] - v * z.kayip * (S.grup[g] < KOPUK ? .4 : 1), 0, 100);
    const d = grupDurumu(S, g);
    if (d && S.oy[t.kesim][S.parti] > S.taban[t.kesim] * .65) oyKaydir(S, t.kesim, S.parti, -(d === 2 ? .35 : .1) * z.kayip); // kırgın grup seçmenin ancak bir kısmını götürür
    if (d === 2 && !S.grupKopuk[g]) haber(S, `${t.ad} partinizle bağını koparma noktasına geldi.`, 'kotu');
    S.grupKopuk[g] = d === 2 ? 1 : 0;
    S.grupEgilim[g] = Math.round(S.grup[g] - S.grupOnce[g]); S.grupOnce[g] = S.grup[g];
  }
  // Huzursuzluk yavaş birikir, yavaş diner
  const hedef = Math.min(100, huzursuzNedenleri(S).reduce((a, x) => a + x.puan, 0) * 1.15 * z.huzur), once = S.huzursuz;
  S.huzursuz = sinirla(S.huzursuz + sinirla((hedef - S.huzursuz) * .28, -6, 7), 0, 100);
  const h = S.huzursuz;
  if (once < 40 && h >= 40) haber(S, 'Parti içinde homurtu başladı. Kanatlar yönetimden hesap soruyor.', 'kotu');
  if (once < 85 && h >= 85) haber(S, 'Parti içi huzursuzluk dayanılmaz hale geldi. Teşkilat iş yapmıyor, siyasi güç gelmiyor.', 'kotu');
  S.dayanilmaz = h >= 85 ? S.dayanilmaz + 1 : 0;
  // Kanatlar, gözettikleri taban kaybedildikçe küser. Huzursuz partide kendiliğinden toparlanma da zayıflar
  for (const b of oyuncuHizipleri(S)) {
    const dert = kanatDerdi(S, b).reduce((a, x) => a + x.d, 0), merkez = b.id.endsWith('merkez') ? .4 : 1;
    let v = -Math.min(4, dert * 1.1) * z.kayip * merkez;
    if (b.sadakat < 55) v -= (55 - b.sadakat) * .02 * Math.min(1, h / 55);
    if (h > 45) v -= (h - 45) * .045 * merkez;
    b.sadakat = sinirla(b.sadakat + v, 0, 100);
  }
  // Kişisel ayrılıklar
  if (h >= 55 && S.ay > 3 && rast(S) < Math.min(.85, (h - 48) / 40) * z.huzur) istifaEt(S, 1 + Math.floor(rast(S) * (h >= 70 && S.sandalye[S.parti] > 80 ? 3 : 2))); // küçük partide ayrılanlar tek tük
}
export function ayril(S, n, hedef) {
  const P = S.parti; n = Math.min(n, S.sandalye[P] - altSinir(S)); if (n < 1) return 0;
  const oran = n / S.sandalye[P]; n = API.vekilTasi(S, P, hedef, n);
  if (hedef !== 'BGS') oyAktar(S, P, hedef, oran * .4); else oyAktar(S, P, 'BGS', oran * .25);
  S.ayrilik.istifa ??= S.ay;
  return n;
}
function istifaEt(S, n) {
  const yakin = SIRA.filter(p => p !== S.parti && p !== 'BGS' && S.sandalye[p] > 0).sort((a, b) => Math.hypot(PARTILER[a].konum[0] - PARTILER[S.parti].konum[0], PARTILER[a].konum[1] - PARTILER[S.parti].konum[1]) - Math.hypot(PARTILER[b].konum[0] - PARTILER[S.parti].konum[0], PARTILER[b].konum[1] - PARTILER[S.parti].konum[1]));
  const hedef = rast(S) < .5 || !yakin.length ? 'BGS' : yakin[rast(S) < .7 ? 0 : Math.min(1, yakin.length - 1)];
  n = ayril(S, n, hedef); if (!n) return;
  S.bayrak.giden = { n, hedef };
  haber(S, `${n} vekiliniz partiden ayrıldı, ${hedef === 'BGS' ? 'bağımsız kaldı' : PARTILER[hedef].ad + ' sıralarına geçti'}.`, 'kotu');
}
// Bu ayın baskı olayı: en ağır olandan yalnızca biri sıraya girer
export function baskiOlaylari(S, q) {
  const h = S.huzursuz, koy = (id, ad, ay) => { if (S.bekle[ad]) return false; S.bekle[ad] = ay; q.push(id); return true; };
  if (q.includes('parti_isyani') || q.includes('kanat_kopuyor')) return;
  if (S.dayanilmaz >= 3 && koy('cozulme', 'cozulme', 10)) return;
  const b = kizginKanat(S);
  if (h >= 70 && b && !S.bekle.kopma && rast(S) < .85) { S.bayrak.kanat = b.id; koy('kanat_kopuyor', 'kopma', 6); return; }
  const kopuk = Object.keys(GRUPLAR).filter(g => S.grup[g] < KOPUK && !S.bekle['eylem_' + g]).sort((a, b) => S.grup[a] - S.grup[b])[0];
  if (kopuk && !S.bekle.eylemAra) { S.bekle.eylemAra = 3; koy('eylem_' + kopuk, 'eylem_' + kopuk, 9); return; }
  if (S.bayrak.giden && koy('rozet_birakan', 'rozet', 6)) { S.bayrak.rozet = S.bayrak.giden; S.bayrak.giden = null; return; }
  if (h >= 40 && b) { S.bayrak.mektup = b.id; koy('acik_mektup', 'mektup', 9); }
}
