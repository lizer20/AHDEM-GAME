// 9 Aralık 1973 yerel seçimi: hazırlık, kampanya, sonuç. DOM bilmez.
// Kazananların başlangıç dengesi 1973'ün gerçek sonucuna uyar; şehirlerdeki oy oranları oyun için tahminîdir.
// S.yerel = { yontem, soylem, ittifak, hafta: { şehir: 0-3 }, ek, sonuc: { sehir: { id: { kazanan, oy } }, meclis, fark, etki } | null }
import { gurultu, oyOrani } from './motor.js';
import { PARTILER } from './partiler.js';

const o = (CHP, AP, DP, MSP, CGP, MHP, BGS) => ({ CHP, AP, DP, MSP, CGP, MHP, BGS });
export const SEHIRLER = [
  { id: 'istanbul', ad: 'İstanbul', buyuk: 1, oy: o(44, 36, 7, 7, 3, 1, 2), dert: 'Su kesik, çöp yığılı, gecekondu büyüyor', soylem: { hizmet: 1, ekmek: 3, maneviyat: 1 } },
  { id: 'ankara', ad: 'Ankara', buyuk: 1, oy: o(47, 33, 7, 6, 4, 2, 1), dert: 'Kışın nefes alınmıyor, otobüs yetmiyor', soylem: { hizmet: 2, ekmek: 2, durust: 3 } },
  { id: 'izmir', ad: 'İzmir', buyuk: 1, oy: o(45, 40, 8, 3, 2, 1, 1), dert: 'Körfez kokuyor, liman çevresi yol bekliyor', soylem: { hizmet: 3, ekmek: 2, durust: 1, maneviyat: -1 } },
  { id: 'adana', ad: 'Adana', oy: o(42, 36, 8, 5, 3, 4, 2), dert: 'Pamuk işçisi barakada yatıyor', soylem: { ekmek: 3, hizmet: 1 } },
  { id: 'bursa', ad: 'Bursa', oy: o(36, 41, 12, 6, 3, 1, 1), dert: 'Fabrikalar çoğaldı, mahalleler yolsuz kaldı', soylem: { hizmet: 3, ekmek: 1, maneviyat: 1 } },
  { id: 'konya', ad: 'Konya', oy: o(22, 25, 29, 21, 1, 1, 1), dert: 'Esnaf çarşıya yol ve itibar istiyor', soylem: { maneviyat: 3, durust: 2, hizmet: 1 } },
  { id: 'erzurum', ad: 'Erzurum', oy: o(31, 28, 8, 27, 2, 3, 1), dert: 'Kömür pahalı, kar temizlenmiyor', soylem: { maneviyat: 3, ekmek: 2 } },
  { id: 'diyarbakir', ad: 'Diyarbakır', oy: o(35, 27, 9, 17, 5, 1, 6), dert: 'Surların dışında su şebekesi yok', soylem: { hizmet: 3, ekmek: 2, durust: 1 } },
  { id: 'kayseri', ad: 'Kayseri', oy: o(33, 29, 7, 25, 3, 2, 1), dert: 'Sanayi çarşısı genişlemek istiyor', soylem: { durust: 3, maneviyat: 2, hizmet: 1 } },
  { id: 'samsun', ad: 'Samsun', oy: o(26, 28, 8, 5, 1, 1, 31), dert: 'Parti kavgasından bıkanlar bağımsız adaya bakıyor', soylem: { durust: 3, hizmet: 2 } },
  { id: 'trabzon', ad: 'Trabzon', oy: o(38, 35, 8, 9, 5, 2, 3), dert: 'Fındık parası geç geldi, sahil yolu dar', soylem: { ekmek: 2, hizmet: 2, maneviyat: 1 } },
  { id: 'tokat', ad: 'Tokat', oy: o(24, 25, 6, 31, 5, 7, 2), dert: 'Kasaba dini de yolu da soruyor', soylem: { maneviyat: 3, hizmet: 2 } },
];
export const SOYLEMLER = {
  ekmek: { ad: 'Ucuz ekmek, ucuz ulaşım', aciklama: 'İşçinin ve dar gelirlinin kentleri dinler' },
  hizmet: { ad: 'Yol, su, kanalizasyon', aciklama: 'Her yerde anlaşılır, hiçbir yerde coşturmaz' },
  durust: { ad: 'Dürüst belediye', aciklama: 'Memur ve kırgın seçmen arar' },
  maneviyat: { ad: 'Maneviyat ve mahalle', aciklama: 'Anadolu\'da güçlü, kıyıda zayıf' },
};
export const UYUM = { CHP: { maneviyat: -2 }, AP: {}, MSP: { maneviyat: 1 }, DP: { durust: 1, ekmek: -1 }, CGP: { durust: 1, maneviyat: -2 }, MHP: { maneviyat: 1, hizmet: -1 } }; // partinin ağzına yakışan ve yakışmayan söylem
export const YONTEMLER = { onsecim: { ad: 'Önseçim', hepsi: .6, buyuk: 0 }, merkez: { ad: 'Genel merkez listesi', hepsi: 0, buyuk: 2 }, isim: { ad: 'Tanınmış adaylar', hepsi: 1.1, buyuk: .5 } };
const HAFTA_PUANI = [0, 1.9, 3.2, 4];
export const EK_SINIR = 2, SEHIR_SINIRI = 3;
const SEHIR = Object.fromEntries(SEHIRLER.map(s => [s.id, s]));

export function yerelKur(S) { return S.yerel ??= { yontem: null, soylem: 'hizmet', ittifak: null, hafta: {}, ek: 0, sonuc: null }; }
export const haftaHakki = S => ({ kolay: 7, normal: 6, zor: 5 }[S.zorluk]) + S.yerel.ek;
export const kalanHafta = S => haftaHakki(S) - Object.values(S.yerel.hafta).reduce((a, b) => a + b, 0);
export const ittifakAdaylari = S => ['CHP', 'AP', 'DP', 'MSP', 'CGP', 'MHP'].filter(p => p !== S.parti && S.iliski[p] >= 45);

// Bir şehrin şu anki nabzı. kampanya=false: siz hiçbir şey yapmasaydınız ne olurdu?
export function nabiz(S, id, kampanya = true) {
  const c = SEHIR[id], y = S.yerel, genel = oyOrani(S), s = {}, ben = S.parti;
  for (const p in c.oy) s[p] = Math.max(.3, c.oy[p] + (p === 'BGS' ? 0 : (genel[p] - PARTILER[p].oy) * 1.1));
  if (kampanya) {
    const t = YONTEMLER[y.yontem];
    s[ben] += HAFTA_PUANI[y.hafta[id] || 0] + (t ? t.hepsi + (c.buyuk ? t.buyuk : 0) : 0) + Math.max(-2, (c.soylem[y.soylem] || 0) + (UYUM[ben]?.[y.soylem] || 0) - 1.5) * .8;
    if (y.ittifak) { const o = y.ittifak, [veren, alan] = s[o] > s[ben] ? [ben, o] : [o, ben]; s[alan] += s[veren] * .45; s[veren] *= .25; }
  }
  const top = Object.values(s).reduce((a, b) => a + b, 0); for (const p in s) s[p] = s[p] / top * 100;
  return s;
}
export const birinci = s => Object.keys(s).reduce((a, p) => s[p] > s[a] ? p : a);

// Küçük partinin belediye kazanması beklenmez: bir şehirde bu oyu geçmesi başarı sayılır
export const IZ = 8;
export const kucukMu = S => PARTILER[S.parti].oy < 8;
const basari = (S, s) => kucukMu(S) ? s[S.parti] >= IZ : birinci(s) === S.parti;
export const izler = S => S.yerel?.sonuc ? SEHIRLER.filter(c => S.yerel.sonuc.sehir[c.id].oy[S.parti] >= IZ) : [];
const agirlik = id => SEHIR[id].buyuk ? 2 : 1;
export function haftaDegis(S, id, d) {
  const y = S.yerel, n = (y.hafta[id] || 0) + d; if (!SEHIR[id] || n < 0 || n > SEHIR_SINIRI || d > 0 && kalanHafta(S) < 1) return false;
  if (n) y.hafta[id] = n; else delete y.hafta[id]; return true;
}
export function ekHafta(S) { if (S.yerel.ek >= EK_SINIR || S.kaynak < 1) return false; S.kaynak--; S.yerel.ek++; return true; }
export function soylemSec(S, d) { if (SOYLEMLER[d]) S.yerel.soylem = d; }
export function ittifakSec(S, p) { S.yerel.ittifak = S.yerel.ittifak === p ? null : ittifakAdaylari(S).includes(p) ? p : S.yerel.ittifak; }

const yuvarla = x => Math.round(x * 10) / 10;
export function sandikAc(S, A, kampanya = true) {
  const y = yerelKur(S), sehir = {}; if (y.sonuc) return null;
  let bek = 0, ben = 0;
  for (const c of SEHIRLER) {
    if (basari(S, nabiz(S, c.id, false))) bek += agirlik(c.id);
    const s = nabiz(S, c.id, kampanya); for (const p in s) s[p] = Math.max(.2, s[p] + gurultu(S, s[p] > 12 ? 3.6 : 1));
    const t = Object.values(s).reduce((a, b) => a + b, 0), k = birinci(s); if (basari(S, Object.fromEntries(Object.entries(s).map(([p, v]) => [p, v / t * 100])))) ben += agirlik(c.id);
    sehir[c.id] = { kazanan: k, oy: Object.fromEntries(Object.entries(s).map(([p, v]) => [p, yuvarla(v / t * 100)])) };
  }
  const fark = Math.max(-5, Math.min(5, ben - bek)), e = {}, f = k => yuvarla(fark * k);
  if (fark) { e.oy = { isci: f(.35), memur: f(.3), esnaf: f(.3), koylu: f(.2) }; e.mer = f(1.4); if (fark >= 2) e.kay = 1; else if (fark <= -2) e.kay = -1; }
  if (kampanya && y.ittifak) { e.il = { [y.ittifak]: 7 }; e.mer = yuvarla((e.mer || 0) - 3); }
  if (!e.mer) delete e.mer;
  A.etkiUygula(S, e);
  const genel = oyOrani(S), meclis = Object.fromEntries(Object.keys(genel).filter(p => p !== 'BGS' && genel[p] > .5).map(p => [p, yuvarla(genel[p])]));
  y.sonuc = { sehir, meclis, fark, etki: e };
  A.haber(S, `Yerel seçim yapıldı. ${PARTILER[S.parti].kisa} on iki büyük şehrin ${sizinki(S).length} tanesini kazandı.`, fark >= 0 ? 'iyi' : 'kotu');
  S.ekran = { tur: 'yerelSonuc' };
  return y.sonuc;
}
export const sizinki = S => S.yerel?.sonuc ? SEHIRLER.filter(c => S.yerel.sonuc.sehir[c.id].kazanan === S.parti) : [];
export function yerelAc(S) { yerelKur(S); S.ekran = { tur: 'yerel' }; }

const PARTI = new Set(Object.keys(PARTILER));
export const yerelUygun = (y, tur) => {
  if (y === null || y === undefined) return !['yerel', 'yerelSonuc'].includes(tur);
  if (typeof y !== 'object' || !SOYLEMLER[y.soylem] || (y.yontem !== null && !YONTEMLER[y.yontem]) || (y.ittifak !== null && !PARTI.has(y.ittifak)) || ![0, 1, 2].includes(y.ek)) return false;
  if (!y.hafta || typeof y.hafta !== 'object' || !Object.entries(y.hafta).every(([k, v]) => SEHIR[k] && [1, 2, 3].includes(v))) return false;
  const s = y.sonuc; if (!s) return tur !== 'yerelSonuc';
  return Number.isFinite(s.fark) && !!s.etki && !!s.meclis && Object.keys(s.meclis).every(p => PARTI.has(p) && Number.isFinite(s.meclis[p])) && SEHIRLER.every(c => PARTI.has(s.sehir?.[c.id]?.kazanan) && Object.entries(s.sehir[c.id].oy || {}).every(([p, v]) => PARTI.has(p) && Number.isFinite(v)) && Number.isFinite(s.sehir[c.id].oy?.[s.sehir[c.id].kazanan]));
};
