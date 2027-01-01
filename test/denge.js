// Botlarla çok sayıda oyun oynatır: node test/denge.js [oyun sayısı] [baski]
// usta, acemi ve ihmalci (usta gibi oynar ama kesimleri, baskı gruplarını ve parti içi huzuru umursamaz)
import * as M from '../oyun/js/motor.js';
import { grupDelta } from '../oyun/js/baski.js';
import { OYNANIR, ISTEK } from '../oyun/js/partiler.js';
import { YASALAR, YASA } from '../oyun/js/yasalar.js';
import { OLAY } from '../oyun/js/olaylar.js';
import { KART } from '../oyun/js/kartlar.js';
import * as K from '../oyun/js/kibris.js';
import * as Y from '../oyun/js/yerel.js';
import * as G from '../oyun/js/gorusme.js';
import * as KY from '../oyun/js/kurultay.js';
import * as GN from '../oyun/js/genel.js';
import * as RD from '../oyun/js/radyo.js';
import { ILLER } from '../oyun/js/iller.js';
import { ayarDegis, kulisYap } from '../oyun/js/senato.js';
import { fileURLToPath } from 'node:url';

const pay = { isci: .2, koylu: .4, esnaf: .14, memur: .11, tuccar: .04, genc: .11 };
// ihmalci: kesimleri, grupları ve parti içi huzuru hesaba katmaz
const GRUP_KART = ['sendika', 'odalar', 'dernek', 'kuskun'];
function deger(S, x, ihmalci) {
  const e = x.etki || {}; let p = 0;
  if (!ihmalci) {
    for (const k in e.oy || {}) p += e.oy[k] * pay[k] * 6;
    for (const [g, v] of Object.entries(grupDelta(S, e, x.yon))) p += v * (S.grup[g] < 38 ? .22 : S.grup[g] < 50 ? .12 : v < 0 ? .06 : .02);
    p -= (e.huz || 0) * (S.huzursuz > 30 ? .25 : .08);
  }
  p += (e.kay || 0) * .5 + (e.mer || 0) * .25 + (e.huk || 0) * (M.iktidarda(S) ? 2 : -1) + (e.ortak || 0) * .2;
  p += (e.but || 0) * .8 - (e.enf || 0) * .8 + (e.dov || 0) * (S.dov < 900 ? .012 : .004) + (e.dovA || 0) * .12 + (e.buy || 0);
  p += (e.dem || 0) * .12 - (e.ger || 0) * (S.ger > 45 ? .4 : .2) + (e.ord || 0) * (S.ord < 40 ? .4 : .08);
  for (const q in e.il || {}) p += e.il[q] * .12;
  return p;
}
export function botOyna(parti, zorluk, tohum, usta = true, denetle, ihmalci = false) {
  let S = M.yeniOyun(parti, zorluk, tohum), n = 0, teklif = 0; const r = () => Math.abs(Math.sin(++n * 12.9898 + tohum) * 43758.5453) % 1;
  const en = l => { const u = l.map((x, i) => [x, i]).filter(a => !a[0].engel); return usta ? u.sort((a, b) => deger(S, b[0], ihmalci) - deger(S, a[0], ihmalci))[0][1] : u[Math.floor(r() * u.length)][1]; };
  const erkenSay = { oy: 0, kabul: 0 };
  while (!S.bitti) {
    if (++n > 3000) throw new Error('Sonsuz döngü: ' + JSON.stringify(S.ekran));
    denetle?.(S);
    const e = S.ekran;
    if (e.tur === 'olay' && e.id === 'erken_secim') M.olaySec(S, (usta ? M.sandalyeDagit(M.oyOrani(S), !!S.yasalar.secim)[parti] >= S.sandalye[parti] * .97 : r() < .5) ? 0 : 1);
    else if (e.tur === 'olay' && e.id === 'ortaklik_teklifi') { S.davetSay = (S.davetSay || 0) + 1; M.olaySec(S, (usta ? M.partiTepkisi(S, S.bayrak.ortaklik) > -13 : r() < .5) ? 0 : 2); }
    else if (e.tur === 'olay') { const l = M.secenekler(S, OLAY[e.id]); M.olaySec(S, usta && !ihmalci && e.id === 'kanat_kopuyor' && !l[0].engel ? 0 : en(l)); }
    else if (e.tur === 'kart') { const l = M.secenekler(S, KART[e.id]); if (l.every(x => x.engel)) { M.kartKapat(S); M.kartAt(S, e.id); } else M.kartSec(S, en(l)); }
    else if (e.tur === 'sonuc' || e.tur === 'yerelSonuc' || e.tur === 'oylamaSonuc') M.masayaDon(S);
    else if (e.tur === 'secim') M.secimSonrasi(S);
    else if (e.tur === 'oylama') {
      if (usta) for (let i = 0; i < 4; i++) { const o = S.oylama, b = [...S.bloklar].filter(b => (o.ikna[b.id] || 0) < 2 && Math.abs(M.blokTahmini(S, b).evet - .5) < .42).sort((a, b) => b.n - a.n)[0]; if (b) M.iknaEt(S, b.id); }
      const erken = S.oylama.tur === 'erken', son = M.oyla(S);
      if (erken) { erkenSay.oy++; erkenSay.kabul += son.gecti; }
    } else if (e.tur === 'kurma') {
      const k = S.kurma, istek = OYNANIR[parti].program;
      const g = S.gorev.parti, adaylar = !M.gorevBende(S) ? (['DP', 'CGP', 'MHP'].includes(parti) ? [[g], [g, 'MSP'], [g, 'MSP', 'DP'], [g, 'DP', 'CGP'], [g, 'MSP', 'CGP', 'MHP']].map(u => u.filter(p => p !== parti)) : [[g], [g, 'CGP']]) : parti === 'CHP' ? [['MSP'], ['DP'], ['CGP', 'MSP'], ['DP', 'CGP']] : parti === 'AP' ? [['MSP', 'DP'], ['MSP', 'CGP', 'MHP'], ['DP', 'CGP', 'MHP']] : [['CHP'], ['AP', 'DP'], ['AP', 'CGP', 'MHP']];
      const u = adaylar[teklif++ % adaylar.length];
      k.uyeler = [parti, ...u]; k.basbakan = S.gorev.parti; M.bakanlikOtomatik(S);
      k.protokol = usta ? M.maddeler().map(y => [u.reduce((a, p) => a + M.maddeSever(p, y.id), 0) + (istek.includes(y.id) ? 5 : 0), y.id]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]) : [];
      if (usta) for (const p of k.uyeler) if (p !== parti) for (const b of ISTEK[p] || []) if (!M.kabulPuani(S, k, p).kabul) k.bakanlik[b] = p;
      if (usta && k.uyeler.some(p => p !== parti && !M.kabulPuani(S, k, p).kabul)) { S.kurma = null; S.ekran = { tur: 'masa' }; continue; }
      if (!M.kurmaTeklif(S).kabul) { S.kurma = null; S.ekran = { tur: 'masa' }; }
    } else if (e.tur === 'yerel') {
      if (usta) Y.soylemSec(S, parti === 'MSP' ? 'maneviyat' : 'hizmet');
      while (Y.kalanHafta(S) > 0) {
        const l = Y.SEHIRLER.filter(c => (S.yerel.hafta[c.id] || 0) < Y.SEHIR_SINIRI).map(c => { const s = Y.nabiz(S, c.id), en = Math.max(...Object.keys(s).filter(p => p !== parti).map(p => s[p])); return [usta ? Math.abs(s[parti] - en) - (c.buyuk ? 2 : 0) : r(), c.id]; }).sort((a, b) => a[0] - b[0]);
        Y.haftaDegis(S, l[0][1], 1);
      }
      Y.sandikAc(S, M.API);
    } else if (e.tur === 'konferans') {
      S.ada.oran = usta ? 18 : K.EN_AZ + Math.floor(r() * 46); S.ada.duzen = usta ? 'kanton' : Object.keys(K.DUZENLER)[Math.floor(r() * 3)];
      S.ada.taviz = usta ? ['donus'] : r() < .5 ? [] : ['asker']; K.teklifEt(S, M.API);
    } else if (e.tur === 'kampanya') {
      if (!S.genel.radyo && r() < .8) { RD.radyoAc(S, 'kampanya'); continue; }
      const a = GN.ortakAdaylari(S)[0]; if (a && r() < .4) { GN.ortakSec(S, a); for (const c of ILLER.slice(0, 9)) GN.ortakIl(S, c.id); }
      while (GN.kalanButce(S) > 0) GN.butceDegis(S, usta ? (S.genel.butce.afis < 3 ? 'afis' : 'ekip') : Object.keys(GN.BUTCE)[Math.floor(r() * 3)], 1);
      const l = usta ? [...ILLER].sort((a, b) => b.agirlik - a.agirlik) : ILLER;
      for (let i = 0; GN.kalanMiting(S) > 0 && i < 400; i++) { const c = usta ? l[i % l.length] : l[Math.floor(r() * l.length)]; S.genel.konu = usta ? [...c.konu].sort((x, y) => GN.konuUyumu(S, y) - GN.konuUyumu(S, x))[0] : Object.keys(GN.KONULAR)[Math.floor(r() * 6)]; GN.mitingYap(S, c.id); }
      GN.kampanyaBitir(S); M.masayaDon(S);
    } else if (e.tur === 'radyo') {
      const sec = (a, l) => { let en = l[0], x = -99; if (!usta) return RD.parcaSec(S, a, l[Math.floor(r() * l.length)]); for (const v of l) { RD.parcaSec(S, a, v); const y = RD.beklenen(S); if (y > x) { x = y; en = v; } } RD.parcaSec(S, a, en); };
      sec('konu', Object.keys(GN.KONULAR)); sec('ton', Object.keys(RD.TONLAR)); sec('hedef', [null, ...RD.hedefler(S)]); sec('kapanis', Object.keys(RD.KAPANIS)); RD.yayinla(S); if (RD.radyoKapat(S) === 'masa') M.masayaDon(S);
    } else if (e.tur === 'gorusme') {
      if (!S.gorusme.konu) { const l = G.konular(S); G.konuSec(S, usta ? l.at(-1) : l[Math.floor(r() * l.length)]); }
      while (!S.gorusme.sonuc) { const l = G.yontemler(S).filter(x => !x.engel); G.soyle(S, (usta ? [...l].sort((a, b) => a.tekrar - b.tekrar || (G.MIZAC[S.gorusme.p]?.[b.id] ?? .5) - (G.MIZAC[S.gorusme.p]?.[a.id] ?? .5))[0] : l[Math.floor(r() * l.length)]).id); }
      G.gorusmeKapat(S);
    } else if (e.tur === 'kurultay') {
      while (S.kurultay.gece > 0) { const l = KY.hamleler(S).filter(x => !x.engel), b = S.kurultay; KY.hamleYap(S, (usta ? [...l].sort((a, c) => M.oyuncuHizipleri(S).reduce((t, h) => t + (c.d[h.id] - a.d[h.id]) * h.n, 0))[0] : l[Math.floor(r() * l.length)]).id); void b; }
      KY.delegeOyla(S); KY.kurultayKapat(S);
    } else if (e.tur === 'danisman') { S.ekran = { tur: 'masa' }; }
    else if (e.tur === 'masa') {
      for (const b of S.senato.bekleyen) if (usta && b.destek && S.kaynak > 2) kulisYap(S, b.id);
      if (S.eylem > 0 && S.ay > 2 && r() < .25) { const p = G.gorusulebilir(S).filter(p => !G.gorusmeEngeli(S, p)).sort((a, b) => M.ortaklar(S).includes(b) - M.ortaklar(S).includes(a) || S.sandalye[b] - S.sandalye[a])[0]; if (p) { G.gorusmeAc(S, p); continue; } }
      if (S.eylem < 1) { M.ayBitir(S); continue; }
      if (!M.hukumetVar(S) && S.kaynak >= M.teklifBedeli(S) && (M.gorevBende(S) || !['CHP', 'AP'].includes(parti)) && (usta || r() < .3) && S.sonTeklif !== S.ay) { S.sonTeklif = S.ay; M.kurmaBaslat(S); continue; }
      const y = [...S.hukumet.protokol.filter(m => !m.durum).map(m => m.id), ...OYNANIR[parti].program].map(id => YASA[id]).find(y => !M.yasaDurumu(S, y).kapali);
      if (M.iktidarda(S) && y && (usta || r() < .2)) { M.yasaTeklif(S, y.id); if (usta && M.oylamaTahmini(S).ihtimal < .6) { ayarDegis(S, 'takvim', -1); if (M.oylamaTahmini(S).ihtimal < .5) ayarDegis(S, 'kapsam', -1); } if (usta && M.oylamaTahmini(S).ihtimal < .4) { M.oylamaVazgec(S); S.bekle.yasa = 1; } continue; }
      const ilgili = usta && !ihmalci, dertli = ilgili && (S.huzursuz > 20 || Object.keys(S.grup).some(g => S.grup[g] < 45 || S.ay - S.grupIlgi[g] > 8));
      if (ihmalci) for (const id of S.el.filter(k => GRUP_KART.includes(k))) M.kartAt(S, id);
      const d = M.desteler(S).filter(d => d.sayi); if (S.el.length < 3 && d.length) M.kartCek(S, dertli && !S.el.some(k => GRUP_KART.includes(k)) && d.some(x => x.id === 'parti') ? 'parti' : d[Math.floor(r() * d.length)].id);
      const oncelik = dertli ? S.el.find(k => GRUP_KART.includes(k)) : null; if (oncelik) { M.kartAc(S, oncelik); continue; }
      if (S.danisman === 0) { const l = M.danismanlar(S); if (M.danismanSec(S, l[Math.floor(r() * l.length)].id, 0)) continue; }
      if (S.el.length) M.kartAc(S, S.el[Math.floor(r() * S.el.length)]); else M.ayBitir(S);
    }
  }
  S.erkenSay = erkenSay; // yalnızca ölçüm için
  return S;
}
const orta = l => l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : '-';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const N = +process.argv[2] || 150, hangi = process.argv[3]; // 'baski': yalnızca parti içi ölçümler
  const E = { oy: 0, kabul: 0, oyun: 0 };
  for (const tip of ['usta', 'acemi', 'ihmalci'].filter(t => !process.argv[4] || t === process.argv[4])) for (const p of (process.argv[5] || 'CHP,AP,MSP,DP,CGP,MHP').split(',')) for (const z of ['kolay', 'normal', 'zor']) {
    const s = {}, t = { puan: 0, oy: 0, enf: 0, dov: 0, ger: 0, ord: 0, dem: 0, yasa: 0, ikt: 0, ay: 0 }, istifa = [], kopma = []; let sayi = 0, cok = 0, huz = 0, vekil = 0;
    for (let i = 0; i < N; i++) { const S = botOyna(p, z, i * 7919 + 13, tip !== 'acemi', null, tip === 'ihmalci'); s[S.son.id] = (s[S.son.id] || 0) + 1; t.puan += S.son.puan; t.oy += M.oyOrani(S)[p]; t.enf += S.enf; t.dov += S.dov; t.ger += S.ger; t.ord += S.ord; t.dem += S.dem; t.yasa += S.son.yapilan; t.ikt += S.karne.iktidarAy; t.ay += S.ay; t.erken = (t.erken || 0) + S.erkenSay.oy; t.davet = (t.davet || 0) + (S.davetSay || 0); E.oy += S.erkenSay.oy; E.kabul += S.erkenSay.kabul; E.oyun++;
      if (S.ayrilik.istifa !== null) istifa.push(S.ayrilik.istifa); if (S.ayrilik.kopma !== null) kopma.push(S.ayrilik.kopma); sayi += S.ayrilik.sayi; cok += S.ayrilik.sayi > 1; huz += S.huzursuz; vekil += S.sandalye[p]; }
    const y = n => Math.round(n / N * 100) + '%';
    if (hangi !== 'baski') console.log(tip.padEnd(7), p, z.padEnd(6), Object.entries(t).map(([k, v]) => `${k}:${(v / N).toFixed(1)}`).join(' '), JSON.stringify(s));
    console.log(tip.padEnd(7), p, z.padEnd(6), `istifa ${y(istifa.length)} (orta ay ${orta(istifa)}), kanat kopması ${y(kopma.length)} (orta ay ${orta(kopma)}), oyun başı ${(sayi / N).toFixed(2)}, birden çok ${y(cok)}, son huzursuzluk ${(huz / N).toFixed(0)}, son vekil ${(vekil / N).toFixed(0)}`);
  }
  console.log(`erken seçim oylaması: oyun başına ${(E.oy / E.oyun).toFixed(2)}, oyun başına erken seçim ${(E.kabul / E.oyun).toFixed(2)}, kabul oranı %${(100 * E.kabul / Math.max(1, E.oy)).toFixed(0)}`);
}
void YASALAR;
