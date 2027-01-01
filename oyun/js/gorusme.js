// Liderlerle birebir görüşme. Konu seçilir, üç turda hava ısıtılır; eşiği geçerse istenen alınır. DOM bilmez.
// S.gorusme = { p, konu, tur, hava, esik, soz, sayi: { yöntem: kaç kez }, konusma: [{ kim, metin }], sonuc }
// S.soz = { parti: { yasa: son ay, gensoru: son ay, kabine: son ay } } · S.sozum = [{ p, id, son }] sizin verdiğiniz yasa sözleri
import { rast, gurultu, haber, iktidarda, hukumetVar, ortaklar, maddeSever, maddeler, iliskiDegis, teklifBedeli, uyum, etkiUygula } from './motor.js';
import { PARTILER } from './partiler.js';
import { YASA } from './yasalar.js';
import { hafizaPuani, hatirla, say } from './hafiza.js';
import { senatoda } from './senato.js';

export const TURLAR = 3, ARA = 5, SOZ_SURESI = 10, GECERLI = 6;
// Mizaç çarpanları oyun için kurgudur
const M0 = { ikna: 1, taviz: 1, tehdit: 0, hatir: 1, aciklama: 'Sözü tartar, acele etmez.' };
export const MIZAC = {
  CHP: { ikna: 1.35, taviz: .9, tehdit: -1.2, hatir: 1, aciklama: 'Fikir tartışmayı sever. Tehdide kapanır.' },
  AP: { ikna: .8, taviz: 1.25, tehdit: -.3, hatir: 1.1, aciklama: 'Hesabını iyi bilir. Somut karşılık görmek ister.' },
  MSP: { ikna: 1, taviz: 1.35, tehdit: -.6, hatir: .9, aciklama: 'Pazarlığı uzatmayı sever. Programından bir madde kapısını açar.' },
  DP: { ikna: 1.1, taviz: .9, tehdit: -.8, hatir: 1.4, aciklama: 'Nezakete ve eski hukuka değer verir.' },
  CGP: { ikna: 1.4, taviz: .7, tehdit: -.7, hatir: 1, aciklama: 'Hukukçudur. Gerekçesi sağlam söze kulak verir.' },
  MHP: { ikna: .9, taviz: 1, tehdit: -1, hatir: 1.35, aciklama: 'Kısa konuşur. Verilen söze ve vefaya bakar.' },
  TBP: { ikna: 1.2, taviz: 1.1, tehdit: -.9, hatir: 1.1, aciklama: 'Küçük grubuna gösterilen saygıyı önemser.' },
};
const mizac = p => MIZAC[p] || M0;
export const KONULAR = {
  baris: { ad: 'Aradaki buzları erit', aciklama: 'İlişkiniz 10 puan ısınır', esik: 52, kosul: () => true },
  ortak: { ad: 'Ortaklığı sağlamlaştır', aciklama: 'Ortağınızın güveni 15 puan artar', esik: 56, kosul: (S, p) => ortaklar(S).includes(p) },
  yasa: { ad: 'Yasalara destek iste', aciklama: `${GECERLI} ay boyunca yasa tekliflerinize yaklaşır`, esik: 62, kosul: S => hukumetVar(S) },
  gensoru: { ad: 'Gensoruya ret sözü al', aciklama: `${GECERLI} ay boyunca sizi düşürmeye yanaşmaz`, esik: 64, kosul: (S, p) => iktidarda(S) && !ortaklar(S).includes(p) },
  kabine: { ad: 'Kabine kapısını arala', aciklama: 'Koalisyon masasında 8 puan daha istekli olur', esik: 64, kosul: S => !hukumetVar(S) },
};
export const YONTEMLER = {
  ikna: { ad: 'Gerekçelerini anlat', ben: ['Rakamları önüne koyalım. Bu yol ikimizin de seçmenine yarıyor.', 'Yarın ikimiz de aynı soruya cevap vereceğiz. Gelin cevabı bugün birlikte yazalım.', 'Sizi sevdiğim için değil, doğru olduğu için istiyorum.'] },
  taviz: { ad: 'Bir yasa sözü ver', ben: ['Programınızdaki bir maddeyi Meclise ben getireyim.'] },
  tehdit: { ad: 'Sıkıştır', ben: ['Kapıyı kapatırsanız bunu meydanlarda anlatırım.', 'Yarın gazeteler masadan kimin kalktığını yazacak.'] },
  hatir: { ad: 'Geçmişi hatırlat', ben: ['Birlikte az gün görmedik. O günlerin hatırına konuşalım.', 'Zor zamanlarda birbirimize ne yaptığımızı ikimiz de biliyoruz.'] },
  cay: { ad: 'Çayları tazele, havadan sudan konuş', ben: ['Siyaseti beş dakika bırakalım. Çocuklar nasıl?', 'Ankara\'nın bu ayazı insanı aynı sobanın başına topluyor.'] },
};
const IYI = { ikna: ['Bu açıdan bakmamıştım. Devam edin.', 'Gerekçeniz ayakta duruyor.'], taviz: ['Bunu yazılı görürsem konuşuruz.', 'İşte şimdi aynı dili konuşuyoruz.'], tehdit: ['Sesinizi yükseltmeyin. Ama ne dediğinizi duydum.', 'Hesabı ben de yaptım. Haklı olduğunuz yer var.'], hatir: ['Unutmadım. Siyasette vefa az bulunur.', 'O günleri ben de anıyorum.'], cay: ['Siz de yorgun görünüyorsunuz. Bir çay daha içelim.', 'Büyüyorlar. Biz burada yaşlanıyoruz.'] };
const KOTU = { ikna: ['Bunu kürsüde de söylediniz. O gün de ikna olmamıştım.', 'Rakam çok, cevap az.'], taviz: ['Söz ucuz, yasa pahalı.', 'Bunu daha önce de duymuştum.'], tehdit: ['Beni korkutarak masada tutamazsınız.', 'O hâlde meydanda görüşürüz.'], hatir: ['Geçmişi açarsanız benim de söyleyeceklerim var.', 'Hatır bir kere kırıldı.'], cay: ['Havadan konuşmaya gelmedim.', 'Çay güzel, konu aynı yerde duruyor.'] };
const sec = (S, l) => l[Math.floor(rast(S) * l.length)];
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));

export const gorusulebilir = S => Object.keys(S.iliski).filter(p => PARTILER[p].lider && S.sandalye[p] > 0 && p !== 'HYP' && p !== 'YUP');
export function gorusmeEngeli(S, p) {
  if (S.bekle['g_' + p]) return `${S.bekle['g_' + p]} ay sonra`;
  if (S.eylem < 1) return 'hamle kalmadı';
  if (S.kaynak < teklifBedeli(S)) return 'siyasi güç yetersiz';
  return null;
}
export const baslangicHavasi = (S, p) => Math.round(sinirla(14 + S.iliski[p] * .42 + hafizaPuani(S, p) * .9 - { kolay: 0, normal: 4, zor: 8 }[S.zorluk], 4, 58));
export function gorusmeAc(S, p) {
  if (S.ekran.tur !== 'masa' || !gorusulebilir(S).includes(p) || gorusmeEngeli(S, p)) return false;
  S.gorusme = { p, konu: null, tur: 0, hava: baslangicHavasi(S, p), esik: 0, soz: null, sayi: {}, konusma: [], sonuc: null };
  S.ekran = { tur: 'gorusme' }; return true;
}
export const konular = S => Object.entries(KONULAR).filter(([, k]) => k.kosul(S, S.gorusme.p)).map(([id]) => id);
// Görüşme konu seçilince başlar: hamle ve siyasi güç o an harcanır
export function konuSec(S, id) {
  const g = S.gorusme; if (!g || g.konu || !konular(S).includes(id) || gorusmeEngeli(S, g.p)) return false;
  S.eylem--; S.kaynak -= teklifBedeli(S); S.bekle['g_' + g.p] = ARA; say(S, 'gorusme');
  g.konu = id; g.esik = KONULAR[id].esik;
  g.konusma.push({ kim: 'o', metin: g.hava > 40 ? 'Hoş geldiniz. Kapım size açık, söyleyin.' : g.hava > 24 ? 'Buyurun, dinliyorum. Vaktim az.' : 'Gelmenize şaşırdım. Ne istediğinizi açık söyleyin.' });
  return true;
}
// Ona sözü verilecek yasa: en çok istediği, henüz çıkmamış ve söz verilmemiş madde
export const sozlukYasa = (S, p) => maddeler().filter(y => !S.yasalar[y.id] && !senatoda(S, y.id) && maddeSever(p, y.id) > 2 && !S.sozum.some(s => s.id === y.id)).sort((a, b) => maddeSever(p, b.id) - maddeSever(p, a.id))[0] ?? null;
export function yontemler(S) {
  const g = S.gorusme, y = sozlukYasa(S, g.p);
  return Object.keys(YONTEMLER).map(id => ({ id, ad: YONTEMLER[id].ad, not: id === 'taviz' ? (y ? `"${y.ad}" ${SOZ_SURESI} ay içinde çıkmalı, yoksa unutmaz` : '') : id === 'tehdit' ? 'İşe yarasa da ilişkiniz 4 puan soğur' : id === 'hatir' ? 'Aklında iyi şeyler kaldıysa işler' : id === 'cay' ? 'Az kazandırır, pek bozmaz' : 'Görüşleri yakın olana daha çok işler', engel: id === 'taviz' ? (g.soz ? 'Sözü zaten verdiniz' : !y ? 'İstediği bir yasa kalmadı' : null) : null, tekrar: g.sayi[id] || 0 }));
}
export function soyle(S, id) {
  const g = S.gorusme; if (!g?.konu || g.sonuc) return false;
  const y = yontemler(S).find(x => x.id === id); if (!y || y.engel) return false;
  const p = g.p, z = mizac(p), guc = sinirla((S.sandalye[S.parti] - S.sandalye[p]) / 80, -1, 1);
  let v = { ikna: 11 * z.ikna + sinirla(uyum(S, S.parti, p) * .25, -6, 6), taviz: 17 * z.taviz, tehdit: 4 + 12 * guc + 10 * z.tehdit + (hukumetVar(S) && iktidarda(S) ? 3 : 0), hatir: 3 + sinirla(hafizaPuani(S, p) * 1.6, -14, 11) * z.hatir, cay: 5 }[id];
  v = v * (v > 0 ? 1 / (1 + y.tekrar) : 1 + y.tekrar * .5) + gurultu(S, id === 'cay' ? 3 : 8); v = Math.round(v);
  g.konusma.push({ kim: 'ben', metin: id === 'taviz' ? `"${sozlukYasa(S, p).ad}" teklifini ${SOZ_SURESI} ay içinde ben geçireyim.`.replaceAll('"', '') : sec(S, YONTEMLER[id].ben) }, { kim: 'o', metin: sec(S, (v > 2 ? IYI : KOTU)[id]), v });
  if (id === 'taviz') g.soz = sozlukYasa(S, p).id; if (id === 'tehdit') iliskiDegis(S, S.parti, p, -4);
  g.sayi[id] = y.tekrar + 1; g.hava = sinirla(g.hava + v, 0, 100); g.tur++;
  if (g.tur >= TURLAR || g.hava <= 0) bitir(S);
  return true;
}
function bitir(S) {
  const g = S.gorusme, p = g.p, ok = g.hava >= g.esik, e = {};
  if (ok) {
    say(S, 'ikna');
    if (g.konu === 'baris') e.il = { [p]: 10 };
    if (g.konu === 'ortak') S.hukumet.sadakat[p] = Math.min(100, S.hukumet.sadakat[p] + 15);
    if (['yasa', 'gensoru', 'kabine'].includes(g.konu)) (S.soz[p] ??= {})[g.konu] = S.ay + GECERLI;
    if (g.soz) S.sozum.push({ p, id: g.soz, son: S.ay + SOZ_SURESI });
    haber(S, `${PARTILER[p].lider} ile görüşme sonuç verdi: ${KONULAR[g.konu].ad.toLocaleLowerCase('tr')}.`, 'hukumet');
  } else { e.il = { [p]: -2 }; haber(S, `${PARTILER[p].lider} ile görüşme sonuçsuz kaldı.`); }
  etkiUygula(S, e);
  g.konusma.push({ kim: 'o', metin: ok ? 'Peki. El sıkışalım, ama sözümüz söz olsun.' : g.hava > g.esik - 12 ? 'Yakınız ama bugün değil. Yine konuşuruz.' : 'Ben size cevabımı verdim. Kapıyı kapatmayın, belki başka zaman.' });
  g.sonuc = { ok, etki: e };
}
export function gorusmeKapat(S) { if (S.gorusme && S.gorusme.konu && !S.gorusme.sonuc) return false; S.gorusme = null; S.ekran = { tur: 'masa' }; return true; }
export const sozVar = (S, p, konu) => (S.soz[p]?.[konu] ?? -1) >= S.ay;
// Ay başında: süresi geçen yasa sözleri hafızaya yazılır
export function sozIslet(S) {
  for (const s of S.sozum.filter(s => S.ay > s.son && !senatoda(S, s.id))) { hatirla(S, s.p, 'bozuk'); iliskiDegis(S, S.parti, s.p, -8); haber(S, `${PARTILER[s.p].lider}, "${YASA[s.id].ad}" sözünün tutulmadığını söyledi.`, 'kotu'); }
  S.sozum = S.sozum.filter(s => S.ay <= s.son || senatoda(S, s.id));
}
export const gorusmeUygun = (g, tur) => !g ? tur !== 'gorusme' : !!PARTILER[g.p] && (g.konu === null || !!KONULAR[g.konu]) && Array.isArray(g.konusma) && g.konusma.every(k => k && typeof k.metin === 'string') && ['tur', 'hava', 'esik'].every(a => Number.isFinite(g[a])) && !!g.sayi && typeof g.sayi === 'object' && (g.soz === null || !!YASA[g.soz]);
