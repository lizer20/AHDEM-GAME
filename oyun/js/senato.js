// Yasa pazarlığı ve Cumhuriyet Senatosu. DOM bilmez.
// Pazarlık: teklif sahibi üç başlığı yumuşatır ya da sertleştirir; gruplar yeni metne göre oy verir, yürürlüğe giren de o metindir.
// Senato: Millet Meclisinden geçen metin bir ay sonra Senatoda oylanır. S.senato = { uye: { parti: n }, bekleyen: [{ id, sahibi, destek, madde, ay, kulis }] }
import { YASA } from './yasalar.js';
import { PARTILER, OYNANIR } from './partiler.js';
import { rast, gurultu, haber, iktidarda, basbakanMi, hukumetVar, ortaklar, maddeSever, iliskiDegis, oylamaBaslat, oyOrani, yuzde } from './motor.js';
import { hatirla, say } from './hafiza.js';

export const AYARLAR = {
  kapsam: { ad: 'Kapsam', secim: { '-1': ['Dar tut', 'Karşı çıkan yumuşar, yasanın etkisi azalır'], 0: ['Olduğu gibi', ''], 1: ['Geniş tut', 'İsteyen daha çok ister, karşı çıkan daha çok direnir'] } },
  kaynak: { ad: 'Ödenek', secim: { '-1': ['Kısıtlı', 'Hazine rahatlar, sağ gruplar yaklaşır, seçmen az hisseder'], 0: ['Olduğu gibi', ''], 1: ['Bol', 'Seçmen sever, sol gruplar yaklaşır, bütçe ağırlaşır'] } },
  takvim: { ad: 'Yürürlük', secim: { '-1': ['Aşamalı', 'Herkes biraz yumuşar, oy getirisi azalır'], 0: ['Olduğu gibi', ''], 1: ['Hemen', 'Seçmen çabuk görür, gruplar biraz soğur'] } },
};
const KAPSAM = { '-1': .55, 0: 1, 1: 1.35 };
export const maddeUygun = m => !m || Object.keys(AYARLAR).every(a => m[a] === undefined || [-1, 0, 1].includes(m[a]));
// Grupların oyunda kullanılan: siyasi yön, partilere özel puanların çarpanı, herkese eklenen puan
export function metinYonu(y, m = {}) {
  const k = KAPSAM[m.kapsam || 0];
  return { yon: [y.yon[0] * k - (m.kaynak || 0) * .3, y.yon[1] * k], ozel: k, puan: -(m.takvim || 0) * 3 };
}
const carp = (v, c) => Math.round(v * c * 100) / 100;
export function metinEtkisi(y, m = {}) {
  const k = { '-1': .7, 0: 1, 1: 1.3 }[m.kapsam || 0], h = { '-1': .5, 0: 1, 1: 1.5 }[m.kaynak || 0], o = k * { '-1': .8, 0: 1, 1: 1.2 }[m.kaynak || 0] * { '-1': .85, 0: 1, 1: 1.15 }[m.takvim || 0], e = {};
  for (const a in y.etki) {
    const v = y.etki[a];
    if (a === 'oy') { e.oy = {}; for (const q in v) e.oy[q] = carp(v[q], o); }
    else e[a] = typeof v !== 'number' ? v : carp(v, (a === 'but' && v < 0) || (a === 'enf' && v > 0) ? k * h : k);
  }
  return e;
}
export function ayarDegis(S, a, v) {
  const o = S.oylama; if (!o || o.sonuc || o.tur !== 'yasa' || o.sahibi !== 'oyuncu' || o.israr || !AYARLAR[a] || ![-1, 0, 1].includes(v)) return false;
  o.madde = { kapsam: 0, kaynak: 0, takvim: 0, ...o.madde, [a]: v }; return true;
}

/* ---------- yürürlük ---------- */
const programMi = (S, b) => b.destek && OYNANIR[S.parti].program.includes(b.id) && (b.madde?.kapsam || 0) >= 0;
export function yururlukEtkisi(S, b) {
  const e = metinEtkisi(YASA[b.id], b.madde), benim = b.sahibi === 'oyuncu';
  for (const q in e.oy || {}) e.oy[q] = carp(e.oy[q], !benim ? (b.destek ? .35 : -.15) : basbakanMi(S) || !hukumetVar(S) ? 1 : .8);
  if (programMi(S, b)) { e.mer = (e.mer || 0) + 4; e.kay = (e.kay || 0) + 1; }
  return e;
}
export const yururlukYonu = (S, b) => b.destek ? metinYonu(YASA[b.id], b.madde).yon : undefined;
// Etkisi dışında kalan her şey: kayıt, protokol, verilen sözler
export function yururluge(S, b) {
  const y = YASA[b.id], benim = b.sahibi === 'oyuncu', tam = (b.madde?.kapsam || 0) >= 0;
  S.yasalar[y.id] = { ay: S.ay, sahibi: benim ? S.parti : S.hukumet.basbakan };
  const m = S.hukumet.protokol.find(m => m.id === y.id && !m.durum);
  if (m) {
    m.durum = 'yapildi'; if (iktidarda(S)) S.karne.protokol++;
    for (const p of ortaklar(S)) { const sever = maddeSever(p, y.id) > 0; S.hukumet.sadakat[p] = yuzde(S.hukumet.sadakat[p] + (sever ? (tam ? 14 : 6) : 3)); if (sever && tam) hatirla(S, p, 'soz'); }
  }
  for (const s of S.sozum.filter(s => s.id === y.id)) { hatirla(S, s.p, 'soz'); iliskiDegis(S, S.parti, s.p, 6); }
  S.sozum = S.sozum.filter(s => s.id !== y.id);
  haber(S, `${y.ad} Resmî Gazete'de yayımlandı.`, 'yasa');
}

/* ---------- Senato ---------- */
// 1973 sonrası dağılım oyun için yaklaşıktır. BGS: kontenjan, tabii ve bağımsız üyeler
export const senatoKur = () => ({ uye: { CHP: 44, AP: 76, CGP: 10, DP: 5, MSP: 3, BGS: 45 }, bekleyen: [] });
const KONUM = { BGS: [-.2, -.8] };
export const senatoyaGonder = (S, o) => { S.senato.bekleyen.push({ id: o.id, sahibi: o.sahibi, destek: o.tutum === 'evet', madde: o.madde || {}, ay: S.ay, kulis: 0 }); };
export const senatoda = (S, id) => S.senato.bekleyen.some(b => b.id === id) || S.bayrak.senato?.id === id;
function grupPayi(S, b, p, g) {
  const t = metinYonu(YASA[b.id], b.madde), k = KONUM[p] || PARTILER[p].konum, benim = b.sahibi === 'oyuncu', uye = S.hukumet.uyeler.includes(p);
  let x = -2 + (t.yon[0] * k[0] + t.yon[1] * k[1]) * 8 + (YASA[b.id].ozel?.[p] || 0) * .7 * t.ozel + t.puan + b.kulis * 9 + g;
  if (p === S.parti) x += b.destek ? 26 : -26; else if (benim && p !== 'BGS') x += (S.iliski[p] - 50) * .25;
  if (uye && p !== S.parti) x += benim && !iktidarda(S) ? -10 : 15; else if (p !== S.parti && p !== 'BGS' && hukumetVar(S)) x -= 9;
  return 1 / (1 + Math.exp(-x / 8));
}
export function senatoTahmini(S, b) { let e = 0, t = 0; for (const p in S.senato.uye) { const n = S.senato.uye[p]; e += n * grupPayi(S, b, p, 0); t += n; } return e / t; }
export const KULIS_SINIRI = 2;
export function kulisYap(S, id) {
  const b = S.senato.bekleyen.find(b => b.id === id); if (!b || !b.destek || b.kulis >= KULIS_SINIRI || S.kaynak < 1) return false;
  S.kaynak--; b.kulis++; return true;
}
function oyla(S, b) {
  let evet = 0, hayir = 0;
  for (const p in S.senato.uye) { const n = Math.round(S.senato.uye[p] * (.86 + rast(S) * .1)), e = Math.round(n * grupPayi(S, b, p, gurultu(S, 7))); evet += e; hayir += n - e; }
  return { evet, hayir, gecti: evet >= hayir };
}
// Ekim 1975: üçte birin yenilenmesi
function yenile(S) {
  const o = oyOrani(S), l = Object.keys(S.senato.uye).filter(p => p !== 'BGS'), us = p => Math.pow(o[p] || .01, 1.4), t = l.reduce((a, p) => a + us(p), 0), top = l.reduce((a, p) => a + S.senato.uye[p], 0);
  for (const p of l) S.senato.uye[p] = Math.round(S.senato.uye[p] * (1 - 50 / top) + 50 * us(p) / t);
  haber(S, 'Cumhuriyet Senatosunun üçte biri yenilendi, dengeler oylara göre değişti.', 'hukumet');
}
export const YENILEME_AYI = 24;
// Ay başında çağrılır: sırası gelen metni oylar, haberini kuyruğa koyar
export function senatoIslet(S, q) {
  if (S.ay === YENILEME_AYI) yenile(S);
  const i = S.senato.bekleyen.findIndex(b => S.ay > b.ay); if (i < 0 || S.bayrak.senato) return;
  const b = S.senato.bekleyen.splice(i, 1)[0]; b.sonuc = oyla(S, b); S.bayrak.senato = b;
  haber(S, `${YASA[b.id].ad} Senatoda ${b.sonuc.gecti ? 'kabul edildi' : 'geri çevrildi'} (${b.sonuc.evet} kabul, ${b.sonuc.hayir} ret).`, b.sonuc.gecti ? 'yasa' : 'kotu');
  q.unshift(b.sonuc.gecti ? 'senato_kabul' : 'senato_dondu');
}
const dosya = S => S.bayrak.senato, kapat = S => { S.bayrak.senato = null; };
const yumusak = b => ({ ...b, madde: { ...b.madde, kapsam: -1 } });
const yayimla = (S, b) => { yururluge(S, b); if (b.sahibi === 'oyuncu' && !iktidarda(S)) say(S, 'yasaMuhalefet'); say(S, 'senato'); kapat(S); };
export const SENATO_OLAYLARI = [
{ id: 'senato_kabul', simge: 'yasa', ust: 'SENATODAN DA GEÇTİ', ad: S => dosya(S) ? `${YASA[dosya(S).id].ad} yasalaştı` : 'Yasa Senatodan geçti',
  metin: S => { const b = dosya(S); return b ? `Cumhuriyet Senatosu metni ${b.sonuc.evet} kabul, ${b.sonuc.hayir} ret oyuyla onayladı. Çankaya imzaladı, sıra Resmî Gazete'de.` : 'Metin Çankaya\'ya gönderildi.'; },
  secenek: S => { const b = dosya(S); return b ? [{ ad: b.destek ? 'Yürürlüğe girsin' : 'Sonucu kabullen', etki: yururlukEtkisi(S, b), yon: yururlukYonu(S, b), yap: S => yayimla(S, b), sonuc: b.destek ? 'Yasa bu sabah yürürlüğe girdi. Ayrıntılar gazetelerin iç sayfalarında.' : 'Karşı oyunuz tutanakta kaldı, yasa yürürlükte.' }] : [{ ad: 'Devam', etki: {}, sonuc: 'Gündem değişti.' }]; } },
{ id: 'senato_dondu', simge: 'yasa', ust: 'SENATO GERİ ÇEVİRDİ', ad: S => dosya(S) ? `${YASA[dosya(S).id].ad} Meclise döndü` : 'Yasa Meclise döndü',
  metin: S => { const b = dosya(S); return b ? `Senato metni ${b.sonuc.hayir} ret, ${b.sonuc.evet} kabul oyuyla geri gönderdi. Üyeler kapsamın daraltılmasını istiyor. Son söz yine Millet Meclisinin, ama bu kez salt çoğunluk aranacak.` : 'Son söz Millet Meclisinin.'; },
  secenek: S => { const b = dosya(S); if (!b) return [{ ad: 'Devam', etki: {}, sonuc: 'Gündem değişti.' }]; const d = yumusak(b);
    return b.sahibi === 'oyuncu' ? [
      { ad: 'Senatonun metnini kabul et', etki: yururlukEtkisi(S, d), yon: yururlukYonu(S, d), not: 'Daraltılmış metin yürürlüğe girer.', yap: S => yayimla(S, d), sonuc: 'Üç madde çıkarıldı, iki madde yumuşadı. Kalanı bugün yürürlükte.' },
      { ad: 'Kendi metninde ısrar et', etki: {}, not: 'Meclis yeniden oylar. Bu kez en az 226 kabul oyu gerekir.', kosul: hukumetVar, engel: 'Hükûmet yokken Meclis yasa çıkarmıyor.', yap: S => { kapat(S); oylamaBaslat(S, { tur: 'yasa', id: b.id, sahibi: 'oyuncu', madde: b.madde, israr: 1 }); }, sonuc: '' },
      { ad: 'Teklifi geri çek', etki: { mer: -2 }, yap: S => { S.reddedilen[b.id] = S.ay; kapat(S); }, sonuc: 'Dosya rafa kalktı. Altı ay sonra yeniden konuşulabilir.' }]
    : [
      { ad: 'Senatonun metnini savun', etki: yururlukEtkisi(S, d), yon: yururlukYonu(S, d), not: 'Daraltılmış metin yürürlüğe girer.', yap: S => yayimla(S, d), sonuc: 'Hükûmet sayıyı bulamadı, Senatonun metnine razı oldu.' },
      { ad: 'Son söz Meclisin de', etki: yururlukEtkisi(S, { ...b, destek: true }), yon: metinYonu(YASA[b.id], b.madde).yon, not: 'Hükûmetin metni değişmeden geçer, siz de desteklemiş olursunuz.', yap: S => yayimla(S, { ...b, destek: true }), sonuc: 'Oylarınızla ilk metin yeniden kabul edildi.' }]; } },
];
