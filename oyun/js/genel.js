// 1977 genel seçim kampanyası, illere göre oy ve vekil dağılımı, ortak liste. DOM bilmez.
// S.genel = { tarz, ek, konu, gezi: { il: [konu, …] }, butce: { afis, sandik, ekip }, ortak, iller: [il], radyo }
import { oyOrani, sandalyeDagit, gurultu, iktidarda, etkiUygula, haber } from './motor.js';
import { PARTILER, SIRA } from './partiler.js';
import { IL, ILLER } from './iller.js';
import { say } from './hafiza.js';

export const KONULAR = {
  ekmek: { ad: 'Geçim ve pahalılık', slogan: 'Tencere kaynamıyorsa siyaset boş laftır.' },
  toprak: { ad: 'Toprak ve taban fiyatı', slogan: 'Terin parası tarlada kalmayacak.' },
  is: { ad: 'Fabrika ve iş', slogan: 'Gurbete giden gençler kendi kentinde çalışacak.' },
  hizmet: { ad: 'Yol, okul, hastane', slogan: 'Karda kapanan yol, doktorsuz köy kalmayacak.' },
  huzur: { ad: 'Can güvenliği ve huzur', slogan: 'Çocuklarımız okuldan eve sağ dönecek.' },
  maneviyat: { ad: 'Maneviyat ve gelenek', slogan: 'Bu millet kökünden kopmadan kalkınacak.' },
};
// Konunun partinin ağzına yakışması (oyun için)
const YAKISAN = { CHP: { ekmek: 1, toprak: 1, maneviyat: -1 }, AP: { is: 1, hizmet: 1 }, MSP: { maneviyat: 1, is: 1, ekmek: -.5 }, DP: { hizmet: 1, toprak: .5 }, CGP: { huzur: 1, hizmet: .5, maneviyat: -1 }, MHP: { huzur: 1, maneviyat: .7, ekmek: -.5 } };
// Ülkenin hâli konuyu büyütür ya da elinizde patlatır
export function konuUyumu(S, k) {
  const ik = iktidarda(S); let x = YAKISAN[S.parti]?.[k] || 0;
  if (k === 'ekmek') x += S.enf > 22 ? (ik ? -1 : .8) : ik ? .4 : -.2;
  if (k === 'huzur') x += S.ger > 52 ? (ik ? -.8 : .8) : ik ? .5 : -.2;
  if (k === 'is') x += S.isz > 9 ? (ik ? -.5 : .5) : 0;
  if (k === 'toprak' && S.yasalar.toprak) x += S.yasalar.toprak.sahibi === S.parti ? .6 : 0;
  return Math.max(-1.5, Math.min(1.8, x));
}
export const TARZ = { otobus: { ad: 'Otobüsle il il gezi', miting: 4 }, merkez: { ad: 'Ankara\'dan yönetim', butce: 2 }, teskilat: { ad: 'Kapı kapı teşkilat', miting: 1, butce: 1 } };
export const BUTCE = { afis: { ad: 'Afiş ve gazete ilanı', aciklama: 'Her yerde az miktarda oy getirir' }, sandik: { ad: 'Sandık başı görevlisi', aciklama: 'Kıl payı illerde işe yarar' }, ekip: { ad: 'Ses düzeni ve öncü ekip', aciklama: 'Mitinglerin etkisini artırır' } };
export const EN_COK = 2, LISTE_SINIRI = 9, EK_SINIRI = 2, BUTCE_UST = 4;
export const mitingHakki = S => ({ kolay: 17, normal: 14, zor: 12 }[S.zorluk]) + (TARZ[S.genel.tarz]?.miting || 0) + S.genel.ek * 2;
export const kalanMiting = S => mitingHakki(S) - Object.values(S.genel.gezi).reduce((a, g) => a + g.length, 0);
export const kalanButce = S => ({ kolay: 6, normal: 5, zor: 4 }[S.zorluk]) + (TARZ[S.genel.tarz]?.butce || 0) - Object.values(S.genel.butce).reduce((a, b) => a + b, 0);
export function genelAc(S, tarz) { S.genel = { tarz, ek: 0, konu: 'ekmek', gezi: {}, butce: { afis: 0, sandik: 0, ekip: 0 }, ortak: null, iller: [], radyo: 0 }; S.ekran = { tur: 'kampanya' }; }
export function mitingYap(S, il) { const g = S.genel, l = g.gezi[il] || []; if (!IL[il] || l.length >= EN_COK || kalanMiting(S) < 1) return false; g.gezi[il] = [...l, g.konu]; return true; }
export function mitingGeri(S, il) { const l = S.genel.gezi[il]; if (!l) return false; if (l.length > 1) S.genel.gezi[il] = l.slice(0, -1); else delete S.genel.gezi[il]; return true; }
export function butceDegis(S, k, d) { const b = S.genel.butce; if (!BUTCE[k] || b[k] + d < 0 || b[k] + d > BUTCE_UST || (d > 0 && kalanButce(S) < 1)) return false; b[k] += d; return true; }
export function ekMiting(S) { if (S.genel.ek >= EK_SINIRI || S.kaynak < 1) return false; S.kaynak--; S.genel.ek++; return true; }

/* ---------- ortak liste ---------- */
const BUYUK = ['CHP', 'AP'];
export const ortakAdaylari = S => ['CHP', 'AP', 'DP', 'MSP', 'CGP', 'MHP', 'TBP'].filter(p => p !== S.parti && !S.kapali[p] && S.sandalye[p] > 0 && !(BUYUK.includes(p) && BUYUK.includes(S.parti)) && S.iliski[p] >= 52);
export function ortakSec(S, p) { const g = S.genel; if (g.ortak === p) { g.ortak = null; g.iller = []; return true; } if (!ortakAdaylari(S).includes(p)) return false; g.ortak = p; g.iller = []; return true; }
export function ortakIl(S, il) { const g = S.genel; if (!g.ortak || !IL[il]) return false; if (g.iller.includes(il)) g.iller = g.iller.filter(x => x !== il); else if (g.iller.length < LISTE_SINIRI) g.iller.push(il); else return false; return true; }
export const kontenjan = S => Math.floor(S.genel.iller.length / 3);

/* ---------- illere göre oy ---------- */
const TOPLAM = ILLER.reduce((a, c) => a + c.agirlik, 0);
const taban = (c, p) => p === 'HYP' ? c.oy.CHP * .01 : p === 'YUP' ? c.oy.AP * .01 : Math.max(.15, c.oy[p]);
export const ulusal = iller => { const o = {}; for (const p of SIRA) o[p] = ILLER.reduce((a, c) => a + (iller[c.id][p] || 0) * c.agirlik, 0) / TOPLAM; return o; };
const yuzdele = s => { let t = 0; for (const p in s) t += s[p]; for (const p in s) s[p] = s[p] / t * 100; return s; };
// Ülke oranını 1973'ün il dağılımına oturtur; ağırlıklı toplam yine ülke oranını verir
export function ilDagit(oran) {
  const f = {}; for (const p of SIRA) f[p] = 1; let r;
  for (let n = 0; n < 14; n++) { r = {}; for (const c of ILLER) { const s = {}; for (const p of SIRA) s[p] = oran[p] > 0 ? taban(c, p) * f[p] : 0; r[c.id] = yuzdele(s); } const u = ulusal(r); for (const p of SIRA) if (u[p] > 0) f[p] *= oran[p] / u[p]; }
  return r;
}
const sirali = s => Object.keys(s).sort((a, b) => s[b] - s[a]);
export const onde = s => sirali(s)[0];
export const fark = (s, p) => { const l = sirali(s); return l[0] === p ? s[p] - s[l[1]] : s[p] - s[l[0]]; };
// Bir ilde kampanyanın getirdiği puan
export function ilEki(S, c, s) {
  const g = S.genel, P = S.parti, olcek = .45 + s[P] * .05, say = {}; for (const l of Object.values(g.gezi)) for (const k of l) say[k] = (say[k] || 0) + 1;
  let x = g.butce.afis * .11 * olcek;
  (g.gezi[c.id] || []).forEach((k, i) => { const uy = c.konu[0] === k ? 1 : c.konu[1] === k ? .7 : .2; x += olcek * 1.25 * (i ? .5 : 1) * Math.max(.1, uy + konuUyumu(S, k) * .25) * Math.min(1, 6 / say[k]) * (1 + g.butce.ekip * .09); });
  if (Math.abs(fark(s, P)) < 4) x += g.butce.sandik * .3 * olcek;
  return x;
}
const RAKIP = { kolay: 1, normal: 1.6, zor: 2.2 }; // öteki liderler de meydanlarda
export function kampanyaUygula(S, iller) {
  const g = S.genel, P = S.parti;
  for (const c of ILLER) {
    const s = iller[c.id]; s[P] = Math.max(.1, s[P] + ilEki(S, c, s) - RAKIP[S.zorluk] * (.25 + s[P] * .022));
    if (g.ortak && g.iller.includes(c.id)) { const [v, a] = s[P] < s[g.ortak] ? [P, g.ortak] : [g.ortak, P]; s[a] += s[v] * .7; s[v] *= .12; }
    yuzdele(s);
  }
  return iller;
}
export const ilNabzi = S => { const r = ilDagit(oyOrani(S)); return S.genel ? kampanyaUygula(S, r) : r; };

/* ---------- vekiller ---------- */
// Ülke toplamı hedefe, il toplamı ilin vekil sayısına eşit olacak biçimde dağıtır
export function ilVekilleri(iller, hedef) {
  const L = {}; for (const p of SIRA) L[p] = 1; let r, top;
  const dagit = () => { r = {}; top = {}; for (const p of SIRA) top[p] = 0; for (const c of ILLER) { const s = {}, v = iller[c.id]; for (let i = 0; i < c.mv; i++) { let en = null, x = -1; for (const p of SIRA) if (hedef[p] > 0) { const y = v[p] * L[p] / ((s[p] || 0) + 1); if (y > x) { x = y; en = p; } } s[en] = (s[en] || 0) + 1; top[en]++; } r[c.id] = s; } };
  for (let n = 0; n < 60; n++) { dagit(); let tamam = true; for (const p of SIRA) if (top[p] !== hedef[p]) { tamam = false; L[p] *= Math.pow((hedef[p] + .5) / (top[p] + .5), .6); } if (tamam) return r; }
  dagit();
  for (;;) {
    const cok = SIRA.find(p => top[p] > hedef[p]), az = SIRA.find(p => top[p] < hedef[p]); if (!cok || !az) return r;
    let en = null, x = Infinity; for (const c of ILLER) { const s = r[c.id]; if (s[cok]) { const y = iller[c.id][cok] * L[cok] / s[cok] / (iller[c.id][az] * L[az] / ((s[az] || 0) + 1) + 1e-9); if (y < x) { x = y; en = s; } } }
    if (!--en[cok]) delete en[cok]; en[az] = (en[az] || 0) + 1; top[cok]--; top[az]++;
  }
}
// Sandık: ülke oranından illere, kampanyaya, vekillere. { oy, sandalye, il: { id: { oy, vekil } } }
export function sandigiSay(S, oran, final) {
  let iller = ilDagit(oran); const g = final ? S.genel : null;
  for (const c of ILLER) { const s = iller[c.id]; for (const p of SIRA) if (s[p] > 0) s[p] = Math.max(.05, s[p] * (1 + gurultu(S, .09))); yuzdele(s); }
  if (!final) iller = olcekle(iller, oran); if (g) kampanyaUygula(S, iller);
  const oy = ulusal(iller), sandalye = sandalyeDagit(oy, !!S.yasalar.secim), vekil = ilVekilleri(iller, sandalye);
  if (g?.ortak && g.iller.length) {
    const a = sandalye[S.parti] >= sandalye[g.ortak] ? S.parti : g.ortak, v = a === S.parti ? g.ortak : S.parti; let n = kontenjan(S);
    for (const id of [...g.iller].sort((x, y) => (vekil[y][a] || 0) - (vekil[x][a] || 0))) if (n && vekil[id][a]) { if (!--vekil[id][a]) delete vekil[id][a]; vekil[id][v] = (vekil[id][v] || 0) + 1; sandalye[a]--; sandalye[v]++; n--; }
  }
  const il = {}; for (const c of ILLER) il[c.id] = { oy: Object.fromEntries(SIRA.filter(p => iller[c.id][p] >= .05).map(p => [p, Math.round(iller[c.id][p] * 10) / 10])), vekil: vekil[c.id] };
  return { oy, sandalye, il };
}
const olcekle = (iller, oran) => { const u = ulusal(iller); for (const c of ILLER) { for (const p of SIRA) if (u[p] > 0) iller[c.id][p] *= oran[p] / u[p]; yuzdele(iller[c.id]); } return iller; };
export const kazanan73 = id => onde(IL[id].oy);
export function kampanyaBitir(S) {
  const g = S.genel; if (!g || S.ekran.tur !== 'kampanya') return false;
  if (g.ortak && g.iller.length) { etkiUygula(S, { mer: -4, il: { [g.ortak]: 8 } }); haber(S, `${PARTILER[g.ortak].kisa} ile ${g.iller.length} ilde ortak liste kuruldu.`, 'hukumet'); say(S, 'ortakliste'); }
  else { g.ortak = null; g.iller = []; }
  say(S, 'miting', Object.keys(g.gezi).length);
  haber(S, `Kampanya bitti: ${Object.keys(g.gezi).length} ilde miting yapıldı.`, 'hukumet'); S.ekran = { tur: 'masa' }; return true;
}
export const genelUygun = (g, tur) => !g ? tur !== 'kampanya' : typeof g === 'object' && !!KONULAR[g.konu] && !!g.gezi && Object.entries(g.gezi).every(([i, l]) => IL[i] && Array.isArray(l) && l.length <= EN_COK && l.every(k => KONULAR[k])) && !!g.butce && Object.keys(BUTCE).every(k => Number.isInteger(g.butce[k]) && g.butce[k] >= 0 && g.butce[k] <= BUTCE_UST) && Number.isInteger(g.ek) && g.ek >= 0 && g.ek <= EK_SINIRI && (g.ortak === null || !!PARTILER[g.ortak]) && Array.isArray(g.iller) && g.iller.length <= LISTE_SINIRI && g.iller.every(i => IL[i]);
export const secimIlUygun = s => !s?.il || ILLER.every(c => { const x = s.il[c.id]; return x && x.oy && x.vekil && [x.oy, x.vekil].every(o => typeof o === 'object' && Object.entries(o).every(([p, v]) => PARTILER[p] && Number.isFinite(v))) && Object.keys(x.oy).length > 0; });
export const KAMPANYA_OLAYLARI = [
{ id: 'genel_kampanya', simge: 'megafon', ust: 'MEYDANLAR ISINDI', ad: 'Son haftalar: kampanya başlıyor',
  metin: 'Sandığa birkaç hafta kaldı. Radyoda parti konuşmaları, meydanlarda kürsüler hazır. Zamanınız ve paranız her yere yetmeyecek, önce çalışma biçimini seçin.',
  secenek: [
    { ad: 'Otobüse bin, il il dolaş', etki: { mer: 2 }, not: 'Dört miting hakkı daha.', yap: S => genelAc(S, 'otobus'), sonuc: '' },
    { ad: 'Ankara\'dan yönet', etki: { kay: 1 }, not: 'Kampanya bütçesi iki birim artar.', yap: S => genelAc(S, 'merkez'), sonuc: '' },
    { ad: 'Teşkilata kapı kapı dolaştır', etki: { mer: 1, oy: { koylu: .3 } }, not: 'Bir miting hakkı ve bir birim bütçe daha.', yap: S => genelAc(S, 'teskilat'), sonuc: '' }] },
];
