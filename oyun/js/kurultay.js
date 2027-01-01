// Kurultayda genel başkanlık yarışı: birlik düşükse bir kanat aday çıkarır. Üç gece, sonra delege oyu. DOM bilmez.
// S.kurultay = { rakip: blok id, destek: { blok id: % }, gece, yapilan: [ad], sonra: etki, sonuc }
import { oyuncuHizipleri, partiBirligi, gurultu, haber, etkiUygula, bitir } from './motor.js';
import { say } from './hafiza.js';

export const GECE = 3, DELEGE = 1200, YARIS_ESIGI = 64, OLAGANUSTU = 44;
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
const merkezMi = b => b.id.endsWith('.merkez');
export const rakipKanat = S => oyuncuHizipleri(S).filter(b => !merkezMi(b)).sort((a, b) => a.sadakat - b.sadakat)[0];
export function yarisKur(S) {
  const r = rakipKanat(S), d = {};
  for (const b of oyuncuHizipleri(S)) d[b.id] = Math.round(sinirla(5 + b.sadakat * .72 + (merkezMi(b) ? 12 : 0) - (b.id === r.id ? 20 : 0) - { kolay: 0, normal: 2, zor: 4 }[S.zorluk], 4, 96));
  S.kurultay = { rakip: r.id, destek: d, gece: GECE, yapilan: [], sonra: {}, sonuc: null }; S.ekran = { tur: 'kurultay' };
}
const agirlik = S => { const h = oyuncuHizipleri(S), n = h.reduce((a, b) => a + b.n, 0) || 1; return h.map(b => [b, Math.max(.12, b.n / n)]); };
export function destekOrani(S) { const l = agirlik(S), t = l.reduce((a, x) => a + x[1], 0); return l.reduce((a, [b, n]) => a + (S.kurultay.destek[b.id] ?? 50) * n, 0) / t; }
export function hamleler(S) {
  const k = S.kurultay, h = oyuncuHizipleri(S), r = k.rakip;
  return [
    { id: 'otel', ad: 'Delege otellerini dolaş', aciklama: 'Her kanatta biraz destek toplar', d: Object.fromEntries(h.map(b => [b.id, 4])), sonra: {} },
    ...h.filter(b => !merkezMi(b)).map(b => ({ id: b.id, ad: `${b.ad} ile pazarlık et`, aciklama: '1 siyasi güç. O kanat yaklaşır, ötekiler biraz küser', kay: 1, d: Object.fromEntries(h.map(x => [x.id, x.id === b.id ? 15 : -3])), sonra: {} })),
    { id: 'kursu', ad: 'Kürsüden sert konuş', aciklama: 'Kendi kanadınız coşar, rakibin kanadı kapanır', d: Object.fromEntries(h.map(b => [b.id, merkezMi(b) ? 11 : b.id === r ? -7 : 2])), sonra: {} },
    { id: 'liste', ad: 'Liste sözü dağıt', aciklama: 'Herkes yaklaşır, sonra parti içi huzursuzluk artar', d: Object.fromEntries(h.map(b => [b.id, 8])), sonra: { huz: 7 } },
    { id: 'acik', ad: 'Rakibin dosyasını aç', aciklama: 'Kararsızlar döner, sonra parti birliği düşer', d: Object.fromEntries(h.map(b => [b.id, b.id === r ? -5 : 9])), sonra: { mer: -4 } },
  ].map(x => ({ ...x, engel: k.yapilan.includes(x.id) ? 'Bu gece için yeni bir yol bulun' : x.kay && S.kaynak < x.kay ? 'En az 1 siyasi güç gerekir' : null }));
}
export function hamleYap(S, id) {
  const k = S.kurultay; if (!k || k.sonuc || k.gece < 1) return false;
  const x = hamleler(S).find(x => x.id === id); if (!x || x.engel) return false;
  if (x.kay) S.kaynak -= x.kay;
  for (const b in x.d) k.destek[b] = Math.round(sinirla(k.destek[b] + x.d[b] + gurultu(S, 3), 1, 99));
  for (const a in x.sonra) k.sonra[a] = (k.sonra[a] || 0) + x.sonra[a];
  k.yapilan.push(id); k.gece--; return true;
}
export function delegeOyla(S) {
  const k = S.kurultay; if (!k || k.sonuc) return false;
  const oran = sinirla(destekOrani(S) + gurultu(S, 4), 2, 98), siz = Math.round(DELEGE * .96 * oran / 100), o = Math.round(DELEGE * .96) - siz, ok = siz > o;
  const e = ok ? { mer: 9 + (k.sonra.mer || 0), kay: 1, huz: -5 + (k.sonra.huz || 0) } : {};
  k.sonuc = { ok, siz, o, etki: e };
  if (ok) { etkiUygula(S, e); say(S, 'kurultay'); haber(S, `Kurultayda genel başkanlığı korudunuz (${siz} - ${o}).`, 'hukumet'); }
  else haber(S, `Kurultayda genel başkanlığı kaybettiniz (${siz} - ${o}).`, 'kotu');
  return true;
}
export function kurultayKapat(S) { const s = S.kurultay?.sonuc; if (!s) return false; S.kurultay = null; if (s.ok) { S.ekran = { tur: 'masa' }; return 'devam'; } bitir(S, 'koltuk'); return 'son'; }
// Yarış ne zaman açılır: olağan kurultayın ertesi ayı birlik düşükse, ya da parti iyice dağılmışsa
export function yarisVar(S) {
  if (S.bekle.yaris || S.ay < 6 || S.ay > 42) return false;
  const olagan = ['kurultay74', 'kurultay76'].some(id => S.gorulen[id] === S.ay - 1), b = partiBirligi(S);
  return olagan ? b < YARIS_ESIGI : b < OLAGANUSTU;
}
export const KURULTAY_OLAYLARI = [
{ id: 'baskanlik_yarisi', simge: 'kursu', ust: 'GENEL BAŞKANIN KARŞISINA ADAY ÇIKTI', ad: 'Koltuk tehlikede',
  metin: S => `${rakipKanat(S).ad} kendi adayını çıkardı ve kurultayı topladı. Delegeler üç gece sonra oy verecek. Sandıktan çıkamazsanız genel başkanlığı, yani bu oyunu kaybedersiniz.`,
  secenek: [
    { ad: 'Yarışa gir', etki: {}, not: 'Üç geceniz var, sonra delegeler oylar.', yap: S => yarisKur(S), sonuc: '' },
    { ad: 'Adayla anlaş, yönetimi paylaş', etki: { kay: -3, huz: 9 }, ek: [['Rakip kanat', 14]], yap: S => { const r = rakipKanat(S); r.sadakat = Math.min(100, r.sadakat + 14); }, sonuc: 'Aday son gece çekildi. Yeni yönetim kurulunda onun listesi çoğunlukta.' }] },
];
export const kurultayUygun = (k, tur) => !k ? tur !== 'kurultay' : typeof k.rakip === 'string' && !!k.destek && Object.values(k.destek).every(Number.isFinite) && Number.isFinite(k.gece) && Array.isArray(k.yapilan) && !!k.sonra && typeof k.sonra === 'object';
