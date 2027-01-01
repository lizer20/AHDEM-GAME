// Arayüz: motorun durumunu çizer, tıklamaları motora iletir.
import * as M from './motor.js';
import { huzursuzNedenleri, kanatBagi, grupDurumu, kesimDurumu } from './baski.js';
import { PARTILER, SIRA, OYNANIR, KESIMLER, GRUPLAR, BAKANLIKLAR, ISTEK } from './partiler.js';
import { YASALAR, YASA } from './yasalar.js';
import { OLAY } from './olaylar.js';
import { OLAY_FOTO } from './olayfoto.js';
import { KART } from './kartlar.js';
import { simge } from './simgeler.js';
import * as K from './kibris.js';
import * as Y from './yerel.js';
import { adaHaritasi } from './harita.js';
import { muzikBaslat, sesDugmesi } from './ses.js';
import { hedefSonuclari } from './hedefler.js';
import { IPUCLARI, rehberDurumu, adim } from './rehber.js';
import { FOTO, FOTO_ALBUM, FOTO_KAYNAK, SONLAR, KITAPLIK, NASIL, TARIH, HEDEF_SONU } from './metinler.js';
import { skorOku, skorKaydet } from './skorlar.js';
import { bagla, kisiMaddesi, MADDELER, MADDE, TURLER } from './ansiklopedi.js';
import { BASARIMLAR, BASARIM, BOLUMLER, basarimTara, kasaOku, kasaYaz } from './basarimlar.js';
import { anilar, hafizaPuani, ANILAR } from './hafiza.js';
import * as GN from './genel.js';
import * as RD from './radyo.js';
import { IL, ILLER } from './iller.js';
import { KUTU, SINIR, ORTA } from './turkiye.js';
import * as G from './gorusme.js';
import * as KU from './kurultay.js';
import { AYARLAR, ayarDegis, metinEtkisi, metinYonu, senatoTahmini, kulisYap, KULIS_SINIRI } from './senato.js';
import { ASAMALAR, asama } from './ordu.js';
import { dosyaOku, dosyaAdi, DOSYA_SINIRI } from './dosya.js';

const KAYIT = 'ahdem-guvenoyu-yuva-', ESKI = 'ahdem-guvenoyu-1', YUVALAR = Array.from({ length: 12 }, (_, i) => i + 1);
const $ = (s, k = document) => k.querySelector(s);
const kok = $('#uygulama'), pencere = $('#pencere');
let S = null, yuva = null, sekme = 'durum', secim = { parti: null }, mobil = false, sonOdak = null;
let ilSecili = null, haritaMod = 'simdi', gece = null; // gece: seçim gecesi açılışının zamanlayıcısı

const yaz = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const f = (x, n = 0) => Number(x).toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n });
const cagir = x => typeof x === 'function' ? x(S) : x;
const P = p => PARTILER[p];
const dugme = (e, ic, o = {}) => `<button type="button" class="${o.s || 'dugme'}" data-e="${e}"${o.d ? ` data-d="${o.d}"` : ''}${o.kapali ? ' disabled' : ''}${o.ek || ''}>${ic}</button>`;

/* ---------- kayıt ---------- */
function yuvayaYaz(n, durum) { try { localStorage.setItem(KAYIT + n, JSON.stringify({ ...durum, kayitZamani: Date.now() })); return true; } catch { return false; } }
function kaydet() { if (S && yuva) yuvayaYaz(yuva, S); }
const ham = n => { try { return JSON.parse(localStorage.getItem(KAYIT + n)); } catch { return null; } };
const saglam = k => !!(k && OYNANIR[k.parti] && k.sandalye && k.oy && k.iliski && k.ekran && Array.isArray(k.kuyruk) && Array.isArray(k.hukumet?.uyeler) && M.ZORLUKLAR[k.zorluk] && (!k.bitti || SONLAR[k.son?.id]));
function yukle(n) { try { const k = ham(n); if (k?.surum !== M.SURUM || !saglam(k)) return null; k.el = (k.el || []).filter(id => KART[id] && M.kartUygun(k, KART[id], true)); return k; } catch { return null; } }
function sil(n) { try { localStorage.removeItem(KAYIT + n); } catch { /* */ } }
(() => { // tek kayıtlı ilk sürümden kalan oyunu 1. yuvaya taşı
  try { const e = localStorage.getItem(ESKI); if (e && !localStorage.getItem(KAYIT + 1)) { localStorage.setItem(KAYIT + 1, e); localStorage.removeItem(ESKI); } } catch { /* */ }
})();
const kayitlar = () => YUVALAR.map(n => [n, yukle(n)]).filter(x => x[1]).sort((a, b) => (b[1].kayitZamani || 0) - (a[1].kayitZamani || 0));
// Kayıt yeri oyuncuya sorulmaz: önce boş yer, hepsi doluysa en eski biten oyun, o da yoksa en eski kayıt
function bosYuva() {
  const k = kayitlar(), dolu = n => k.some(x => x[0] === n) || (ham(n)?.surum ?? M.SURUM) !== M.SURUM, bos = YUVALAR.find(n => !dolu(n)); if (bos) return bos; // başka sürümün kaydı da dolu sayılır
  const aday = k.filter(x => x[0] !== yuva).reverse(); return (aday.find(x => x[1].bitti) || aday[0] || YUVALAR)[0];
}
const zaman = z => z ? new Date(z).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
const kayitOzet = k => `<b style="color:${P(k.parti).renk}">${P(k.parti).kisa}</b> <strong>${k.bitti ? 'Bitti' : M.tarihYaz(k.ay)}</strong><span>${k.bitti ? `${SONLAR[k.son.id].ad}, ${k.son.puan}/100` : `${M.ZORLUKLAR[k.zorluk].ad}, ${k.hukumet.uyeler.includes(k.parti) ? 'iktidarda' : 'muhalefette'}`}</span><small>${zaman(k.kayitZamani)}</small>`;

/* ---------- kayıt dosyası ---------- */
let gelen = null; // dosyadan okunmuş, henüz yerine konmamış oyun
function dosyaIndir() {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
  a.href = url; a.download = dosyaAdi(S); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function dosyaSec() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = async () => {
    const d = i.files?.[0]; if (!d) return;
    let r; try { r = d.size > DOSYA_SINIRI ? { hata: 'Dosya çok büyük. Kayıt dosyası 300 KB\'ı geçmez.' } : dosyaOku(await d.text()); } catch { r = { hata: 'Dosya okunamadı.' }; }
    if (r.hata) return pencereAc('uyari', r.hata);
    gelen = r.S; gelen.el = (gelen.el || []).filter(id => M.kartUygun(gelen, KART[id], true));
    // üstüne yazılacak yer: açık oyunun ya da aynı oyunun kaydı, yoksa boş yer
    const ayni = kayitlar().find(([, k]) => k.tohum === gelen.tohum && k.parti === gelen.parti && k.zorluk === gelen.zorluk);
    const n = (S && yuva) || ayni?.[0] || bosYuva();
    if (doluMu(n)) pencereAc('yukle', n); else dosyaKoy(n);
  };
  i.click();
}
const doluMu = n => { try { return localStorage.getItem(KAYIT + n) !== null; } catch { return false; } };
// Önce ekrana çizilir ve yazılır; ikisinden biri olmazsa eski oyun ve kaydı olduğu gibi kalır
function dosyaKoy(n) {
  const eski = { S, yuva, sekme }, yeni = gelen; gelen = null; pencereKapat(); if (!yeni) return;
  const oncekiHam = (() => { try { return localStorage.getItem(KAYIT + n); } catch { return null; } })();
  try {
    S = M.kayitUyarla(yeni); yuva = +n; sekme = 'durum'; mobil = false; ciz();
    if (!yuvayaYaz(yuva, S)) throw new Error('yazılamadı');
    bildir('Kayıt dosyadan yüklendi.');
  } catch (h) {
    ({ S, yuva, sekme } = eski);
    try { if (oncekiHam !== null) localStorage.setItem(KAYIT + n, oncekiHam); } catch { /* */ }
    if (S) ciz(); else giris();
    pencereAc('uyari', h.message === 'yazılamadı' ? 'Tarayıcı kayda izin vermedi. Mevcut kayıt korundu.' : 'Dosya bozuk ya da bu oyunun kaydı değil.');
  }
}

/* ---------- küçük parçalar ---------- */
const ETIKET = {
  enf: ['Enflasyon', -1], buy: ['Büyüme', 1], isz: ['İşsizlik', -1], dov: ['Döviz', 1], dovA: ['Aylık döviz akışı', 1], but: ['Bütçe dengesi', 1],
  ger: ['Sokak gerilimi', -1], ord: ['Ordunun sabrı', 1], kom: ['Komutanlarla ilişki', 1], dem: ['Demokrasi', 1], abd: ['ABD', 1], ssc: ['SSCB', 1], aet: ['AET', 1], yun: ['Ege gerginliği', -1],
  kay: ['Siyasi güç', 1], huz: ['Parti içi huzursuzluk', -1], mer: ['Parti birliği', 1], huk: ['Hükûmete destek', 1], ortak: ['Ortakların güveni', 1],
};
// Bu büyüklükten sonrası iki okla gösterilir
const GUCLU = { enf: 1.2, buy: .5, isz: .2, dov: 300, dovA: 12, but: .8, ger: 5, ord: 5, kom: 7, dem: 4, abd: 6, ssc: 6, aet: 6, yun: 8, mer: 5, huk: 1, ortak: 8, oy: 1.2, il: 5, huz: 8, grup: 7 };
function etkiRozet(etki = {}, yon, ekler, sinif = '') {
  const l = [], e = M.gorunenEtki(S, etki, yon);
  const ek = (ad, v, iyi, tur) => {
    if (!v) return; const b = Math.abs(v), cok = b >= GUCLU[tur], ok = v > 0 ? '▲' : '▼';
    l.push(`<span class="rozet ${v * iyi > 0 ? 'iyi' : 'kotu'}">${ad} <b aria-hidden="true">${tur === 'kay' ? ok + b : cok ? ok + ok : ok}</b><i class="sr">${tur === 'kay' ? b + ' ' : cok ? 'çok ' : ''}${v > 0 ? 'artar' : 'azalır'}</i></span>`);
  };
  for (const k in e) {
    if (k === 'huk') ek('Hükûmete destek', e.huk, M.iktidarda(S) ? 1 : -1, 'huk');
    else if (ETIKET[k]) ek(ETIKET[k][0], e[k], ETIKET[k][1], k);
    else if (k === 'oy') for (const q in e.oy) ek(KESIMLER[q].ad, e.oy[q], 1, 'oy');
    else if (k === 'il') { for (const q in e.il) if (q !== S.parti) ek(P(q).kisa + ' ile ilişki', e.il[q], 1, 'il'); }
    else if (k === 'grup') for (const [q, v] of Object.entries(e.grup).filter(x => Math.abs(x[1]) >= 4).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2)) ek(GRUPLAR[q].ad, v, 1, 'grup');
    else if (k === 'ortaklar') { const o = Object.entries(e.ortaklar); for (const [p, v] of o) ek(P(p).kisa + ' güveni', v, 1, 'ortak'); }
  }
  for (const [ad, v, tur = 'mer'] of ekler || []) ek(ad, v, 1, tur);
  return l.length ? `<span class="rozetler ${sinif}">${l.join('')}</span>` : '';
}
function foto(ad, sim, sinif = '') {
  const u = FOTO[ad];
  return u ? `<span class="foto ${sinif}"><img src="img/${u}" alt="${yaz(ad)}" loading="lazy"></span>` : `<span class="foto bos ${sinif}">${simge(sim)}</span>`;
}
const yuz = p => FOTO[P(p).lider] ? `<img class="yuz" src="img/${FOTO[P(p).lider]}" alt="">` : '';
const cubuk = (ad, v, renk, not = '') => `<div class="olcu"><div><span>${ad}</span><b>${not || f(v)}</b></div><i><em style="width:${Math.max(1, Math.min(100, v))}%;background:${renk}"></em></i></div>`;
const iyiKotu = (v, ters) => { const x = ters ? 100 - v : v; return x > 58 ? 'var(--yesil)' : x > 34 ? 'var(--gold)' : 'var(--kirmizi)'; };

/* ---------- Meclis şeması ---------- */
const NOKTALAR = (() => {
  const halka = 11, r0 = 78, r1 = 192, yari = [...Array(halka)].map((_, i) => r0 + (r1 - r0) * i / (halka - 1)), top = yari.reduce((a, b) => a + b, 0);
  const say = yari.map(r => Math.round(450 * r / top)); say[halka - 1] += 450 - say.reduce((a, b) => a + b, 0);
  const n = [];
  yari.forEach((r, i) => { for (let j = 0; j < say[i]; j++) { const a = Math.PI * (1 - j / (say[i] - 1)); n.push([200 + r * Math.cos(a), 204 - r * Math.sin(a), j / (say[i] - 1), i]); } });
  return n.sort((a, b) => a[2] - b[2] || b[3] - a[3]);
})();
function meclis(gruplar, orta = '', alt = '') { // gruplar: [{n, renk, ad, sinif}]
  gruplar = gruplar.filter(g => g.n);
  let i = 0, c = '';
  for (const g of gruplar) { c += `<g fill="${g.renk}" class="${g.sinif || ''}"><title>${yaz(g.ad)}: ${g.n}</title>`; for (let k = 0; k < g.n && i < 450; k++, i++) c += `<circle cx="${NOKTALAR[i][0].toFixed(1)}" cy="${NOKTALAR[i][1].toFixed(1)}" r="4.1"/>`; c += '</g>'; }
  return `<svg class="meclis" viewBox="0 0 400 214" role="img" aria-label="Meclis dağılımı: ${yaz(gruplar.map(g => g.ad + ' ' + g.n).join(', '))}">${c}<text x="200" y="178" class="m1${String(orta).length > 5 ? ' uzun' : ''}">${orta}</text><text x="200" y="199" class="m2">${alt}</text></svg>`;
}
const partiGruplari = (vurgu) => SIRA.map(p => ({ n: S.sandalye[p], renk: P(p).renk, ad: P(p).ad, sinif: vurgu && vurgu.length && !vurgu.includes(p) ? 'soluk' : '' }));
const partiAciklama = () => `<ul class="lejant">${SIRA.filter(p => S.sandalye[p]).map(p => `<li${p === S.parti ? ' class="ben"' : ''}><i style="background:${P(p).renk}"></i>${P(p).kisa} <b>${S.sandalye[p]}</b></li>`).join('')}</ul>`;

/* ---------- giriş ekranı ---------- */
function giris() {
  const k = kayitlar(), sec = secim.parti;
  kok.innerHTML = `
  <header class="ust"><div class="ust-in"><a class="marka" href="https://ahdem.online/"><img src="img/logo.png" alt=""><span>AHDEM <i>·</i> Demokrasi Müzakereleri</span></a><div class="ust-sag">${dugme('pencere', 'Nasıl oynanır?', { s: 'bag', d: 'nasil' })}${dugme('pencere', 'Kitaplık', { s: 'bag', d: 'kitaplik' })}${dugme('pencere', 'En iyiler', { s: 'bag', d: 'skor', ek: ' aria-label="En iyi oyunlar"' })}${sesDugmesi()}</div></div></header>
  <main class="kapak${sec ? ' adim2' : ''}">
    <section class="kapak-ust"><div class="izgara"></div><div class="kapak-in">
      <div><h1>Güvenoyu</h1><p class="alt">Ekim 1973. Sandıktan kimse tek başına çıkamadı.</p>
      <p class="kapak-metin">Bir partinin başına geçin. Koalisyon kurun, güvenoyu alın, yasalarınızı geçirin ve ülkeyi petrol krizinden, Kıbrıs'tan, sokak çatışmalarından geçirip 1977 seçimine taşıyın.</p><div class="kapak-d">${dugme('pencere', 'Buraya nasıl geldik?', { s: 'dugme ince', d: 'tarih' })}${dugme('pencere', `Başarımlar ${Object.keys(kasa()).length}/${BASARIMLAR.length}`, { s: 'dugme ince', d: 'basarim' })}${dugme('pencere', 'Dönem ansiklopedisi', { s: 'dugme ince', d: 'ansiklopedi' })}</div></div>
      <div class="kapak-meclis">${meclis(SIRA.map(p => ({ n: P(p).sandalye, renk: P(p).renk, ad: P(p).ad })), '450', '14 Ekim 1973 Meclisi')}</div>
    </div></section>
    <section class="secim-alani">${sec ? `<div class="secilen" style="--pr:${P(sec).renk}">${foto(P(sec).lider, 'kursu')}<div><h2 tabindex="-1">${P(sec).lider}</h2><p>${P(sec).ad}</p>${dugme('liderDon', 'Başka lider seç', { s: 'dugme ince' })}</div></div>
      <h2>Zorluğu seçin, oyun başlasın</h2>
      <div class="zorluklar">${Object.entries(M.ZORLUKLAR).map(([z, d]) => `<button type="button" class="zor" data-e="basla" data-d="${z}"><b>${d.ad}</b><span>${d.aciklama}</span></button>`).join('')}</div>` : `${k.length ? `<h2>Kaldığınız yerden devam edin</h2><div class="yuvalar">${k.map(([n, x]) => `<div class="yuva">${kayitOzet(x)}<div>${dugme('devam', x.bitti ? 'Karneyi gör' : 'Devam et', { s: 'dugme kucuk-d', d: n })}${dugme('silSor', 'Sil', { s: 'bag', d: n, ek: ` aria-label="${P(x.parti).kisa}, ${M.tarihYaz(x.ay)} kaydını sil"` })}</div></div>`).join('')}</div>` : ''}
      <h2>${k.length ? 'Yeni oyun: liderinizi seçin' : 'Liderinizi seçin'}</h2>
      <div class="partiler">${Object.keys(OYNANIR).map(p => `
        <button type="button" class="parti-kart" data-e="parti" data-d="${p}" style="--pr:${P(p).renk}">
          ${foto(P(p).lider, 'kursu', 'buyuk')}
          <span class="pk-ic"><b>${P(p).kisa}</b><span class="pk-ad">${P(p).ad}</span><span class="pk-lider">${P(p).lider}</span>
          <span class="pk-say"><strong>${P(p).sandalye}</strong> vekil <strong>%${f(P(p).oy, 1)}</strong> oy</span>
          <span class="pk-metin">${OYNANIR[p].tanitim}</span><em>${OYNANIR[p].zorluk}</em></span>
        </button>`).join('')}</div>
      <div class="cekmeceler">${Object.keys(OYNANIR).map(p => `
        <details name="lider" class="cekmece" data-p="${p}" style="--pr:${P(p).renk}">
          <summary>${foto(P(p).lider, 'kursu')}<span><b>${P(p).kisa}</b><small>${P(p).lider}</small></span></summary>
          ${foto(P(p).lider, 'kursu', 'genis')}
          <div class="ck-ic"><strong>${P(p).ad}</strong><span class="pk-say"><strong>${P(p).sandalye}</strong> vekil <strong>%${f(P(p).oy, 1)}</strong> oy</span>
          <p>${OYNANIR[p].tanitim}</p><em>${OYNANIR[p].zorluk}</em>${dugme('parti', `${P(p).lider} ile oyna`, { d: p })}</div>
        </details>`).join('')}</div>`}
      ${sec ? '' : `<p>${dugme('dosyaSec', 'Dosyadan kayıt yükle', { s: 'bag' })}</p>`}
      <p class="dipnot">Bu bir alternatif tarih oyunudur. Başlangıç koşulları gerçektir, sonrası sizin kararlarınıza göre değişir. Gazete ve metinleri kurgudur; hiçbir partiyi övmek ya da yermek amacı taşımaz.</p>
    </section>
  </main>`;
}

/* ---------- yan panel ---------- */
function panel() {
  const ad = [['durum', 'Durum'], ['parti', 'Parti'], ['ulke', 'Ülke'], ['anket', 'Kamuoyu'], ['gunluk', 'Günlük']];
  return `<aside class="panel${mobil ? ' acik' : ''}"><div class="sekmeler" role="tablist">${ad.map(([i, a]) => `<button type="button" role="tab" aria-selected="${sekme === i}" data-e="sekme" data-d="${i}">${a}</button>`).join('')}</div><div class="panel-ic">${{ durum: pDurum, parti: pParti, ulke: pUlke, anket: pAnket, gunluk: pGunluk }[sekme]()}</div></aside>`;
}
function pDurum() {
  const h = S.hukumet, yurur = M.hukumetVar(S);
  return `<h3>Hükûmet</h3><p class="huk">${yaz(h.ad)}</p><p class="kucuk">${yurur ? `${h.uyeler.map(p => P(p).kisa).join(' + ')}, ${M.iktidarSandalye(S)} vekil` : 'Yeni kabine kurulana kadar vekâleten görevde.'}</p>
  ${S.gorev ? `<h3>Hükûmeti kurma görevi</h3><p class="huk" style="color:${P(S.gorev.parti).renk}">${P(S.gorev.parti).lider} (${P(S.gorev.parti).kisa})</p><p class="kucuk">${S.gorev.kalan} ay süresi var. Sonra sıra: ${P(S.gorev.sira[(S.gorev.sira.indexOf(S.gorev.parti) + 1) % S.gorev.sira.length]).kisa}.</p>${S.ay < M.ERKEN_SON ? `<p class="kucuk">Başarısız deneme: ${S.basarisiz}/${M.BASARISIZ_SINIRI}. Üçüncüde Meclis erken seçimi oylayacak.</p>` : ''}` : S.askida ? '<h3>Hükûmeti kurma görevi</h3><p class="kucuk">Üç deneme sonuçsuz kaldı. Meclis erken seçimi oylayacak.</p>' : ''}
  ${cekilDugmesi()}
  ${yurur && M.ortaklar(S).length ? `<h3>Ortakların güveni</h3>${M.ortaklar(S).map(p => cubuk(P(p).kisa + (h.egilim?.[p] ? ` <small class="${h.egilim[p] > 0 ? 'arti' : 'eksi'}">${h.egilim[p] > 0 ? '▲' : '▼'}${Math.abs(h.egilim[p])}</small>` : ''), h.sadakat[p], iyiKotu(h.sadakat[p]))).join('')}<p class="kucuk">20'nin altına düşen ortak çekilir.</p>` : ''}
  ${h.protokol.length ? `<h3>Protokol</h3><ul class="protokol">${h.protokol.map(m => `<li class="${m.durum || ''}">${YASA[m.id].ad}<span>${m.durum === 'yapildi' ? 'tamam' : m.durum === 'bozuldu' ? 'tutulmadı' : `son: ${M.tarihYaz(m.son)}`}</span></li>`).join('')}</ul>` : ''}
  <h3>Partilerle ilişki</h3>${Object.keys(S.iliski).filter(p => S.sandalye[p] && p !== 'BGS').sort((a, b) => S.sandalye[b] - S.sandalye[a]).map(p => cubuk(P(p).kisa, S.iliski[p], P(p).renk)).join('')}
  ${sozListesi()}${hafizaListesi()}${iliskiTablosu()}`;
}
function sozListesi() {
  const a = S.sozum.map(s => `<li>${P(s.p).kisa}: ${YASA[s.id].ad}<span>son: ${M.tarihYaz(s.son)}</span></li>`), ad = { yasa: 'yasalara destek', gensoru: 'gensoruya ret', kabine: 'kabineye sıcak bakma' };
  const b = Object.entries(S.soz).flatMap(([p, k]) => Object.entries(k).filter(([t]) => G.sozVar(S, p, t)).map(([t, v]) => `<li class="yapildi">${P(p).kisa}: ${ad[t]}<span>son: ${M.tarihYaz(v)}</span></li>`));
  return (a.length ? `<h3>Verdiğiniz yasa sözleri</h3><ul class="protokol">${a.join('')}</ul>` : '') + (b.length ? `<h3>Aldığınız sözler</h3><ul class="protokol">${b.join('')}</ul>` : '');
}
// Liderlerin aklında kalanlar: pazarlıkta puan olarak geri gelir
function hafizaListesi() {
  const l = Object.keys(S.iliski).filter(p => S.sandalye[p] && anilar(S, p).length); if (!l.length) return '';
  return `<h3>Liderlerin aklında kalanlar</h3><ul class="hafiza">${l.map(p => { const v = hafizaPuani(S, p); return `<li><b style="color:${P(p).renk}">${P(p).kisa}</b> <span class="${v < 0 ? 'kotu' : 'iyi'}">pazarlıkta ${v > 0 ? '+' : ''}${v}</span>${anilar(S, p).slice(0, 3).map(a => `<small>${ANILAR[a.tur].metin} (${M.tarihYaz(a.ay)})</small>`).join('')}</li>`; }).join('')}</ul><p class="kucuk">Anılar iki buçuk yılda yavaş yavaş silinir.</p>`;
}
// Küçük ortağın hükûmetten ayrılma yolu; onay penceresi açar
function cekilDugmesi() {
  const c = M.cekilme(S); if (!c) return '';
  const e = c.engel || (S.ekran.tur !== 'masa' ? 'Masaya dönünce çekilebilirsiniz.' : null);
  return `<p class="cekil">${dugme('cekil', 'Ortaklıktan çekil', { s: 'dugme ince', kapali: !!e })}</p>${e ? `<p class="kucuk">${yaz(e)}</p>` : ''}`;
}
function iliskiTablosu() {
  const l = SIRA.filter(p => p !== 'BGS' && S.sandalye[p]).sort((a, b) => S.sandalye[b] - S.sandalye[a]), cizgi = M.kirmiziCizgi(S);
  return `<h3>Partiler arası ilişkiler</h3><table class="ilt"><thead><tr><td></td>${l.map(p => `<th scope="col">${P(p).kisa}</th>`).join('')}</tr></thead><tbody>${l.map(a => `<tr><th scope="row">${P(a).kisa}</th>${l.map(b => { if (a === b) return '<td class="yok"></td>'; const v = M.iliski(S, a, b); return `<td class="${v < cizgi ? 'dusman' : v < 45 ? 'soguk' : v < 58 ? 'orta' : 'dost'}">${Math.round(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table>
  <p class="kucuk">Koyu kırmızı (${cizgi} altı): bu iki parti aynı kabinede oturmaz.</p>`;
}
function pParti() {
  const pr = OYNANIR[S.parti].program;
  return `${hedefListesi()}${huzursuzluk()}<h3>Kanatlar</h3>${M.oyuncuHizipleri(S).map(b => `<div class="hizip">${cubuk(`${b.ad} <small>${b.n} vekil</small>`, b.sadakat, iyiKotu(b.sadakat))}<p class="kucuk">${b.aciklama}<br>Gözü şunlarda: ${kanatBagi(S, b).join(', ')}.</p></div>`).join('')}
  ${gruplar()}
  <h3>Parti programı</h3><ul class="protokol">${pr.map(id => `<li class="${S.yasalar[id] ? 'yapildi' : ''}">${YASA[id].ad}<span>${S.yasalar[id] ? 'yasalaştı' : 'bekliyor'}</span></li>`).join('')}</ul>`;
}
function hedefListesi() {
  const l = hedefSonuclari(S);
  return `<h3>Dönem hedefleri <small>${l.filter(h => h.tamam).length}/${l.length}</small></h3><ul class="protokol hedefler">${l.map(h => `<li class="${h.tamam ? 'yapildi' : ''}">${h.tamam ? '✓ ' : ''}${h.ad}<span>${h.durum}<i class="sr">${h.tamam ? ', tamam' : ', henüz değil'}</i></span></li>`).join('')}</ul>`;
}
function huzursuzluk() {
  const h = S.huzursuz, n = huzursuzNedenleri(S).slice(0, 3), ad = h >= 85 ? 'dayanılmaz' : h >= 70 ? 'kopma eşiğinde' : h >= 55 ? 'istifalar başladı' : h >= 40 ? 'homurtu var' : 'sakin';
  return `<h3>Parti içi huzursuzluk</h3>${cubuk(ad[0].toLocaleUpperCase('tr-TR') + ad.slice(1), h, iyiKotu(h, 1))}${n.length ? `<ul class="nedenler kucuk">${n.map(x => `<li>${x.metin}</li>`).join('')}</ul>` : ''}<p class="kucuk">55'i geçince vekiller tek tek ayrılır, 70'i geçince bir kanat kopar.</p>`;
}
function gruplar() {
  return `<h3>Baskı grupları</h3>${Object.entries(GRUPLAR).map(([g, t]) => { const e = S.grupEgilim[g], u = S.ay - S.grupIlgi[g], d = grupDurumu(S, g);
    return `<div class="grup" title="${yaz(t.aciklama)}">${cubuk(`${t.ad}${e ? ` <small class="${e > 0 ? 'arti' : 'eksi'}">${e > 0 ? '▲' : '▼'}${Math.abs(e)}</small>` : ''}${d ? ` <small class="eksi">${d === 2 ? 'kopmuş' : 'kırgın'}</small>` : ''}`, S.grup[g], iyiKotu(S.grup[g]))}${u > 3 ? `<p class="kucuk">${u} aydır ilgi görmedi.</p>` : ''}</div>`; }).join('')}<p class="kucuk">Güven 35'in altında o kesimden oy götürür, 20'nin altında grup sokağa çıkar.</p>`;
}
function pUlke() {
  return `<h3>Ekonomi</h3><dl class="sayilar"><div><dt>Enflasyon</dt><dd>%${f(S.enf, 1)}</dd></div><div><dt>Büyüme</dt><dd>%${f(S.buy, 1)}</dd></div><div><dt>İşsizlik</dt><dd>%${f(S.isz, 1)}</dd></div><div><dt>Bütçe dengesi</dt><dd>${S.but < 0 ? '-' : ''}%${f(Math.abs(S.but), 1)}</dd></div><div><dt>Döviz rezervi</dt><dd class="${S.kitlik ? 'alarm' : ''}">${f(S.dov)} milyon $</dd></div></dl>
  ${cizgi()}${Y.sizinki(S).length ? `<h3>Belediyeleriniz</h3><p class="kucuk">${Y.sizinki(S).map(c => c.ad).join(', ')}</p>` : ''}<h3>Toplum</h3>${cubuk('Sokak gerilimi', S.ger, iyiKotu(S.ger, 1))}${cubuk('Ordunun sabrı', S.ord, iyiKotu(S.ord))}${cubuk('Komutanlarla ilişki', S.kom, iyiKotu(S.kom))}<ol class="merdiven" aria-label="Muhtıra hattı">${ASAMALAR.map((a, i) => `<li class="${i === asama(S) ? 'su' : i < asama(S) ? 'gecti' : ''}"${i === asama(S) ? ' aria-current="step"' : ''}>${a}</li>`).join('')}</ol>${cubuk('Demokrasi', S.dem, iyiKotu(S.dem))}
  <h3>Dış ilişkiler</h3>${cubuk('ABD', S.abd, iyiKotu(S.abd))}${cubuk('SSCB', S.ssc, iyiKotu(S.ssc))}${cubuk('AET', S.aet, iyiKotu(S.aet))}${cubuk('Ege gerginliği', S.yun, iyiKotu(S.yun, 1))}<p class="kucuk">Kıbrıs: ${K.durumYazisi(S)}.${S.ambargo ? ' Silah ambargosu sürüyor.' : ''} Haşhaş: ${S.hashas}.</p>`;
}
function cizgi() {
  const g = S.gecmis; if (g.length < 3) return '';
  const en = Math.max(25, ...g.map(x => x.enf)), pt = g.map((x, i) => `${(i / (g.length - 1) * 230 + 2).toFixed(1)},${(58 - x.enf / en * 52).toFixed(1)}`).join(' ');
  return `<figure class="cizgi"><svg viewBox="0 0 234 62" role="img" aria-label="Enflasyonun seyri"><polyline points="${pt}" fill="none" stroke="var(--kirmizi)" stroke-width="2"/></svg><figcaption>Enflasyonun seyri: %${f(g[0].enf)} → %${f(S.enf)}</figcaption></figure>`;
}
function pAnket() {
  const o = M.oyOrani(S), g = S.gecmis, n = g.length, l = SIRA.filter(p => o[p] >= .8).sort((a, b) => o[b] - o[a]), en = Math.max(...l.map(p => o[p]), 30);
  const hat = n < 3 ? '' : `<figure class="cizgi"><svg viewBox="0 0 234 104" role="img" aria-label="Partilerin oy seyri">${[...new Set(['CHP', 'AP', 'MSP', 'DP', 'MHP', S.parti])].map(p => `<polyline points="${g.map((x, i) => `${(i / (n - 1) * 230 + 2).toFixed(1)},${(100 - (x.oy[p] || 0) / 60 * 96).toFixed(1)}`).join(' ')}" fill="none" stroke="${P(p).renk}" stroke-width="${p === S.parti ? 3 : 1.7}"/>`).join('')}</svg><figcaption>Ekim 1973'ten bugüne oy oranları</figcaption></figure>`;
  return `<h3>Bugün seçim olsa</h3>${l.map(p => `<div class="olcu"><div><span>${P(p).kisa}</span><b>%${f(o[p], 1)}</b></div><i><em style="width:${o[p] / en * 100}%;background:${P(p).renk}"></em></i></div>`).join('')}${hat}
  <h3>${P(S.parti).kisa} kimden oy alıyor?</h3>${Object.entries(KESIMLER).map(([k, d]) => cubuk(`${d.ad} <small>seçmenin %${d.pay}'${{ 20: 'si', 40: 'ı', 14: 'ü', 11: 'i', 4: 'ü' }[d.pay]}</small>`, S.oy[k][S.parti], P(S.parti).renk, kayip(k) + '%' + f(S.oy[k][S.parti]))).join('')}`;
}
// Oyun başına göre belirgin destek kaybı
const kayip = k => kesimDurumu(S, k) ? `<small class="eksi">▼ ${f(S.taban[k] - S.oy[k][S.parti])} puan${kesimDurumu(S, k) === 2 ? ', ağır kayıp' : ''}</small> ` : '';
/* ---------- ay sonu özeti ---------- */
const OZET = { oy: ['Oy', 1, v => '%' + f(v, 1)], enf: ['Enflasyon', -1, v => '%' + f(v, 1)], dov: ['Döviz', 1, v => f(v) + ' milyon $'], ger: ['Sokak gerilimi', -1, f], ord: ['Ordunun sabrı', 1, f], birlik: ['Parti birliği', 1, f], huz: ['Parti içi huzursuzluk', -1, f], vekil: ['Vekil sayısı', 1, f] };
const OZET_KAPALI = 'ahdem-guvenoyu-ozet-kapali';
const ozetKapali = () => { try { return localStorage.getItem(OZET_KAPALI) === '1'; } catch { return false; } };
function ozetKutusu(sinif = '') {
  const o = S.ozet; if (!o || o.ay !== S.ay || !(o.satirlar.length || o.haber)) return '';
  return `<details class="ozet ${sinif}"${ozetKapali() ? '' : ' open'}><summary>Geçen ay ne değişti?</summary>${o.satirlar.length ? `<ul>${o.satirlar.map(x => { const [ad, iyi, yaz_] = OZET[x.ad]; return `<li><span>${ad}</span><b class="${(x.yeni - x.eski) * iyi >= 0 ? 'iyi' : 'kotu'}">${yaz_(x.eski)} → ${yaz_(x.yeni)}</b><small>${yaz(x.neden)}</small></li>`; }).join('')}</ul>` : '<p class="kucuk">Göstergelerde kayda değer bir oynama olmadı.</p>'}${o.haber ? `<p class="kucuk">${yaz(o.haber)}</p>` : ''}</details>`;
}
const pGunluk = () => `${ozetKutusu('dar')}<h3>Günlük</h3><ol class="gunluk">${S.gunluk.map(g => `<li class="${g.tur}"><span>${M.tarihYaz(g.ay)}</span>${yaz(g.metin)}</li>`).join('') || '<li>Henüz kayda değer bir şey olmadı.</li>'}</ol>`;

/* ---------- orta alan ---------- */
const olayFoto = o => o && (!o.parti || o.parti === S.parti) ? `<figure class="olay-foto${o.dik ? ' dik' : ''}"><div class="foto"><img src="img/olay/${o.dosya}" alt="${yaz(o.ne)}" style="object-position:50% ${o.odak ?? 40}%"></div><figcaption>${yaz(o.ne)}</figcaption></figure>` : '';
function gazete(ust, baslik, govde, sim, kisi, alt = '', resim = '') {
  return `<article class="gazete"><header><div class="logo-g">BAŞKENT POSTASI</div><div class="kunye"><span>${M.tarihYaz(S.ay)}</span><span>Bağımsız siyasî gazete</span><span>${S.ay < 14 ? '100' : S.ay < 30 ? '150' : '250'} kuruş</span></div></header>
  <p class="spot">${yaz(ust)}</p><h2 tabindex="-1">${yaz(baslik)}</h2>${resim}<div class="g-govde${resim ? ' resimli' : ''}">${resim ? '' : kisi ? (kisiMaddesi(kisi) ? `<button type="button" class="foto-d" data-e="madde" data-d="${kisiMaddesi(kisi)}" aria-label="${yaz(kisi)} kimdir?">${foto(kisi, sim, 'klise')}</button>` : foto(kisi, sim, 'klise')) : `<span class="klise-s">${simge(sim)}</span>`}<div>${govde}</div></div>${alt}</article>`;
}
const secenekListe = (l, e) => `<div class="secenekler">${l.map((x, i) => `<button type="button" class="secenek" data-e="${e}" data-d="${i}"${x.engel ? ' disabled' : ''}>${x.ozel ? `<em class="partice">${yaz(P(x.ozel).kisa)} çizgisi</em>` : ''}<b>${yaz(x.ad)}</b>${etkiRozet(x.etki, x.yon, x.ek)}${x.not ? `<small class="not">${yaz(x.not)}</small>` : ''}${x.engel ? `<small>${yaz(x.engel)}</small>` : ''}</button>`).join('')}</div>`;
function eOlay() {
  const o = OLAY[S.ekran.id], ki = { ortaklik_teklifi: S.bayrak.ortaklik && P(S.bayrak.ortaklik.basbakan).lider, rakip_hukumet: S.bayrak.aday && P(S.bayrak.aday.basbakan).lider, ktfd: 'Rauf Denktaş', gorev_verildi: 'Fahri Korutürk' }[o.id];
  return gazete(cagir(o.ust), cagir(o.ad), `${o.iz && S.iz[o.iz] !== undefined ? `<p class="zincir">${M.tarihYaz(S.iz[o.iz])} kararınızın devamı</p>` : ''}<p>${bagla(yaz(cagir(o.metin)))}</p>`, o.simge, ki && FOTO[ki] ? ki : null, o.id === 'secim_sonucu' ? `<p class="g-tarih">${dugme('pencere', 'Buraya nasıl geldik? 1960-1973', { s: 'dugme ince', d: 'tarih' })}</p>` : '', olayFoto(OLAY_FOTO[o.id])) + secenekListe(M.secenekler(S, o), 'olay');
}
function eSonuc() {
  const e = S.ekran;
  return `<div class="kutu sonuc"><h2 tabindex="-1">${yaz(e.baslik)}</h2><p class="buyuk">${bagla(yaz(e.metin), 2)}</p>${etkiRozet(e.etki, e.yon, e.ek)}${e.ulke ? `<div class="ulke"><small>Seçiminizden bağımsız, ülkede olanlar</small>${etkiRozet(e.ulke) || '<small>Gündem değişti.</small>'}</div>` : ''}<div class="alt-d">${dugme('devamEt', 'Devam')}</div></div>`;
}
function eKart() {
  const k = KART[S.ekran.id];
  return `<div class="kutu"><div class="kart-bas"><span class="klise-s">${simge(k.simge)}</span><div><h2 tabindex="-1">${yaz(cagir(k.ad))}</h2><p>${yaz(cagir(k.metin))}</p></div></div></div>${secenekListe(M.secenekler(S, k), 'kartSec')}<div class="alt-d">${dugme('kartKapat', 'Kartı elinde tut', { s: 'dugme ince' })}${dugme('kartAt', 'Kartı at', { s: 'dugme ince', d: k.id })}</div>`;
}
const DESTE = { parti: ['Parti işleri', 'el'], hukumet: ['Hükûmet işleri', 'kabine'], muhalefet: ['Muhalefet', 'megafon'], dis: ['Dış ilişkiler', 'dunya'], dismuh: ['Dış siyaset', 'dunya'] };
function eMasa() {
  const huk = M.hukumetVar(S), ik = M.iktidarda(S), bitti = S.eylem < 1, elDolu = S.el.length >= M.EL_SINIRI, g = S.gorev || S.askida, bende = M.gorevBende(S), gucsuz = S.kaynak < M.teklifBedeli(S);
  return `<div class="kutu masa-ust"><div class="masa-meclis">${meclis(partiGruplari(huk ? S.hukumet.uyeler : null), huk ? M.iktidarSandalye(S) : '450', huk ? 'hükûmet sandalyesi' : 'hükûmet yok')}</div>
  <div class="masa-metin"><h2 tabindex="-1">${ik ? (M.basbakanMi(S) ? 'Başbakanlık sizde' : 'Hükûmet ortağısınız') : huk ? 'Muhalefettesiniz' : bende ? 'Hükûmeti kurma görevi sizde' : `Görev ${P(g.parti).kisa} partisinde`}</h2>
  <p>${ik ? 'Ortakları memnun edin, protokoldeki yasaları süresinde geçirin.' : huk ? 'Kamuoyunu kazanın ya da gensoru ile hükûmeti düşürün.' : bende ? `Kabineyi kurmak için ${g.kalan} ayınız var. Sonra görev sıradaki partiye geçer.` : `Kabineyi ${P(g.parti).lider} kurmaya çalışıyor, ${g.kalan} ay süresi var. Onun kabinesine ortak olabilir ya da sıranızı bekleyebilirsiniz.`} Seçime ${M.SON_AY - S.ay} ay var.</p>${partiAciklama()}
  <div class="masa-d">${!huk ? dugme('kurma', bende ? 'Hükûmet kur' : `${P(g.parti).kisa} ile masaya otur`, { kapali: bitti || gucsuz }) + (bende && g.sira.length > 1 ? dugme('gorevIade', 'Görevi iade et', { s: 'dugme ince' }) : '') : dugme('yasalar', 'Yasa teklif et', { kapali: bitti || !!S.bekle.yasa })}${ik && M.basbakanMi(S) ? dugme('istifa', 'İstifa et', { s: 'dugme ince' }) : ''}${ik && !M.basbakanMi(S) ? dugme('cekil', 'Ortaklıktan çekil', { s: 'dugme ince', kapali: !!M.cekilme(S).engel }) : ''}${S.bekle.yasa && huk ? `<small>Komisyon ${S.bekle.yasa} ay dolu.</small>` : ''}${!huk && gucsuz ? '<small>Teklif için 1 siyasi güç gerekir.</small>' : ''}</div></div></div>
  ${ozetKutusu('kutu')}${senatoKutusu()}<section class="bolum"><h3>Elinizdeki kartlar <small>${S.el.length}/${M.EL_SINIRI}. Kart oynamak bir hamle harcar.</small></h3>${S.el.length ? `<div class="el">${S.el.map(id => { const k = KART[id]; return `<button type="button" class="kart" data-e="kart" data-d="${id}"${bitti ? ' disabled' : ''}><span>${simge(k.simge)}</span><b>${yaz(cagir(k.ad))}</b></button>`; }).join('')}</div>` : '<p class="bos-el">Elinizde kart yok. Aşağıdan bir konu seçip kart çekin.</p>'}</section>
  <section class="bolum"><h3>Konular <small>${elDolu ? 'Eliniz dolu. Yeni kart için önce birini oynayın ya da atın.' : 'Kart çekmek için bir konuya dokunun, hamle harcamaz.'}</small></h3><div class="konular">${M.desteler(S).map(d => `<button type="button" class="konu" data-e="cek" data-d="${d.id}"${elDolu || !d.sayi ? ' disabled' : ''}><span>${simge(DESTE[d.id][1])}</span><b>${DESTE[d.id][0]}</b><small>${d.sayi ? `${d.sayi} kart` : 'Bu konuda kart kalmadı'}</small></button>`).join('')}</div></section>
  <section class="bolum"><h3>Liderlerle görüşün <small>Bir hamle${M.teklifBedeli(S) ? ' ve 1 siyasi güç' : ''} harcar. Aynı liderle beş ayda bir görüşebilirsiniz.</small></h3><div class="cipler liderler">${G.gorusulebilir(S).sort((a, b) => S.sandalye[b] - S.sandalye[a]).map(p => { const e = G.gorusmeEngeli(S, p); return `<button type="button" class="cip" style="--pr:${P(p).renk}" data-e="gorus" data-d="${p}"${e ? ' disabled' : ''}>${yuz(p)}<span>${P(p).lider}<small>${e || `${P(p).kisa}, ilişki ${Math.round(S.iliski[p])}`}</small></span></button>`; }).join('')}</div></section>
  <section class="bolum"><h3>Danışmanlar <small>${S.danisman ? `${S.danisman} ay sonra yeniden görev alabilirler.` : 'Birine görev verebilirsiniz, hamle harcamaz.'}</small></h3><div class="danismanlar">${M.danismanlar(S).map(d => `<button type="button" class="dan" data-e="danisman" data-d="${d.id}"${S.danisman ? ' disabled' : ''}>${foto(d.ad, d.simge)}<b>${d.ad}</b><small>${d.gorev}</small></button>`).join('')}</div></section>`;
}
function senatoKutusu() {
  const l = S.senato.bekleyen; if (!l.length) return '';
  return `<section class="kutu senato"><h3>Senato gündemi <small>Millet Meclisinden geçen yasalar ay sonunda burada oylanır.</small></h3>${l.map(b => { const x = senatoTahmini(S, b); return `<div class="senato-s"><div><b>${YASA[b.id].ad}</b><small>${x > .62 ? 'Kabul bekleniyor' : x > .5 ? 'Kabul biraz daha olası' : x > .4 ? 'Geri dönebilir' : 'Büyük olasılıkla geri dönecek'}</small></div>${b.destek ? dugme('kulis', b.kulis >= KULIS_SINIRI ? 'Kulis tamam' : `Kulis yap (1 güç) ${b.kulis}/${KULIS_SINIRI}`, { s: 'dugme ince', d: b.id, kapali: S.kaynak < 1 || b.kulis >= KULIS_SINIRI }) : ''}</div>`; }).join('')}</section>`;
}
function eGorusme() {
  const g = S.gorusme, p = g.p, z = G.MIZAC[p], kabarcik = g.konusma.map(k => `<li class="${k.kim}"><p>${yaz(k.metin)}</p>${k.v ? `<small class="${k.v > 0 ? 'iyi' : 'kotu'}">hava ${k.v > 0 ? '▲' : '▼'} ${Math.abs(k.v)}</small>` : ''}</li>`).join('');
  return `<div class="kutu gorusme" style="--pr:${P(p).renk}"><div class="kart-bas">${foto(P(p).lider, 'kursu', 'dan-foto')}<div><h2 tabindex="-1">${P(p).lider}</h2><p>${P(p).ad} genel başkanı. ${z?.aciklama || ''}</p>${kisiMaddesi(P(p).lider) ? dugme('madde', 'Kimdir?', { s: 'dugme ince', d: kisiMaddesi(P(p).lider) }) : ''}</div></div>
  <div class="hava"><div><span>Masadaki hava</span><b>${g.hava}${g.esik ? ` / ${g.esik} gerekir` : ''}</b></div><i><em style="width:${g.hava}%;background:${iyiKotu(g.hava)}"></em>${g.esik ? `<u style="left:${g.esik}%"></u>` : ''}</i></div>
  ${anilar(S, p).length && !g.konu ? `<ul class="hafiza">${anilar(S, p).slice(0, 3).map(a => `<li><small>${ANILAR[a.tur].metin} (${M.tarihYaz(a.ay)})</small></li>`).join('')}</ul>` : ''}${kabarcik ? `<ol class="konusma">${kabarcik}</ol>` : ''}</div>
  ${g.sonuc ? `<div class="kutu sonuc"><h3>${g.sonuc.ok ? 'İstediğinizi aldınız' : 'Görüşme sonuçsuz kaldı'}</h3><p>${g.sonuc.ok ? `${G.KONULAR[g.konu].aciklama}.${g.soz ? ` Karşılığında "${YASA[g.soz].ad}" ${G.SOZ_SURESI} ay içinde çıkmalı.` : ''}` : g.soz ? 'Anlaşma olmadığı için verdiğiniz yasa sözü de düştü.' : 'Beş ay sonra yeniden deneyebilirsiniz.'}</p>${etkiRozet(g.sonuc.etki)}<div class="alt-d">${dugme('gorusKapat', 'Masaya dön')}</div></div>`
    : !g.konu ? `<h3 class="ara-b">Ne konuşacaksınız?</h3><div class="secenekler">${G.konular(S).map(id => `<button type="button" class="secenek" data-e="gKonu" data-d="${id}"><b>${G.KONULAR[id].ad}</b><small class="not">${G.KONULAR[id].aciklama}. Hava en az ${G.KONULAR[id].esik} olmalı.</small></button>`).join('')}</div><div class="alt-d">${dugme('gorusKapat', 'Vazgeç, masaya dön', { s: 'dugme ince' })}</div>`
    : `<h3 class="ara-b">Söz sizde <small>${G.TURLAR - g.tur} söz hakkınız kaldı</small></h3><div class="secenekler">${G.yontemler(S).map(x => `<button type="button" class="secenek" data-e="gSoyle" data-d="${x.id}"${x.engel ? ' disabled' : ''}><b>${x.ad}</b><small class="not">${yaz(x.engel || x.not)}${x.tekrar && !x.engel ? '. Bunu söylediniz, etkisi azalır' : ''}</small></button>`).join('')}</div>`}`;
}
function eKurultay() {
  const k = S.kurultay, h = M.oyuncuHizipleri(S), r = h.find(b => b.id === k.rakip) || h[0], o = KU.destekOrani(S), s = k.sonuc, pay = s ? s.siz / (s.siz + s.o) * 100 : o;
  return `<div class="kutu kurultay"><h2 tabindex="-1">Genel başkanlık yarışı</h2><p>${s ? (s.ok ? 'Delegeler koltuğu size bıraktı.' : 'Salonun çoğu öteki adaya oy verdi.') : `Karşınızda "${yaz(r.ad)}" grubunun adayı var. ${KU.DELEGE.toLocaleString('tr-TR')} delegenin yarısından fazlası gerekir, kaybederseniz oyun biter.`}</p>
  <div class="yaris"><div><b>Siz</b><strong>${s ? s.siz : '%' + f(pay)}</strong></div><i><em style="width:${pay}%"></em><u></u></i><div><b>Rakip</b><strong>${s ? s.o : '%' + f(100 - pay)}</strong></div></div>
  <h3>${s ? 'Kanatların son hâli' : 'Kanatların desteği'}</h3>${h.map(b => cubuk(`${b.ad} <small>${b.n} vekil</small>`, k.destek[b.id] ?? 50, iyiKotu(k.destek[b.id] ?? 50), '%' + f(k.destek[b.id] ?? 50))).join('')}
  ${s ? `${etkiRozet(s.etki)}<div class="alt-d">${dugme('kuKapat', s.ok ? 'Genel merkeze dön' : 'Dönemin karnesini gör')}</div>` : ''}</div>
  ${s ? '' : k.gece ? `<h3 class="ara-b">Bu gece ne yapacaksınız? <small>${k.gece} gece kaldı. Her yol bir kez denenir.</small></h3><div class="secenekler">${KU.hamleler(S).map(x => `<button type="button" class="secenek" data-e="kuHamle" data-d="${x.id}"${x.engel ? ' disabled' : ''}><b>${yaz(x.ad)}</b><small class="not">${yaz(x.aciklama)}</small>${x.engel ? `<small>${k.yapilan.includes(x.id) ? 'Denendi' : x.engel}</small>` : ''}</button>`).join('')}</div>` : `<div class="kutu"><p class="buyuk">Geceler bitti, sandıklar salonda.</p><div class="alt-d">${dugme('kuOyla', 'Delegeler oylasın', { s: 'dugme buyuk' })}</div></div>`}`;
}
// Yasa pazarlığı: teklif sahibi metni yumuşatıp sertleştirir
function pazarlikKutusu(o) {
  const m = o.madde || {};
  return `<div class="kutu pazarlik"><h3>Metni pazarlık edin <small>Değiştirdikçe grupların tutumu ve yasanın etkisi yeniden hesaplanır.</small></h3><div class="ayarlar">${Object.entries(AYARLAR).map(([a, x]) => `<div role="group" aria-label="${x.ad}"><b>${x.ad}</b><span>${[-1, 0, 1].map(v => `<button type="button" data-e="ayar" data-d="${a}|${v}" aria-pressed="${(m[a] || 0) === v}">${x.secim[v][0]}</button>`).join('')}</span><small>${x.secim[m[a] || 0][1]}</small></div>`).join('')}</div>${OYNANIR[S.parti].program.includes(o.id) && m.kapsam === -1 ? '<p class="kucuk">Daraltılan metin program yasası sayılsa da partinizi coşturmaz, ortağınız sözün yarım tutulduğunu düşünür.</p>' : ''}</div>`;
}
function eDanisman() {
  const d = M.danismanlar(S).find(d => d.id === S.ekran.id);
  return `<div class="kutu"><div class="kart-bas">${foto(d.ad, d.simge, 'dan-foto')}<div><h2 tabindex="-1">${d.ad}</h2><p class="buyuk">${d.gorev}</p>${kisiMaddesi(d.ad) ? dugme('madde', 'Kimdir?', { s: 'dugme ince', d: kisiMaddesi(d.ad) }) : ''}<p>Hangi görevi verelim? Görev verdikten sonra danışmanlar dört ay boyunca yeni iş alamaz.</p></div></div></div>
  <div class="secenekler">${d.eylemler.map((x, i) => { const yok = x.etki.kay < 0 && S.kaynak < -x.etki.kay; return `<button type="button" class="secenek" data-e="danismanSec" data-d="${d.id}|${i}"${yok ? ' disabled' : ''}><b>${x.ad}</b>${etkiRozet(x.etki, x.yon)}${yok ? `<small>En az ${-x.etki.kay} siyasi güç gerekir.</small>` : ''}</button>`; }).join('')}</div><div class="alt-d">${dugme('vazgec', 'Masaya dön', { s: 'dugme ince' })}</div>`;
}
function eYerel() {
  const y = S.yerel, kalan = Y.kalanHafta(S), aday = Y.ittifakAdaylari(S), ad = p => p === 'BGS' ? 'bağımsız aday' : P(p).kisa;
  const satir = c => { const s = Y.nabiz(S, c.id), b = Y.birinci(s), n = y.hafta[c.id] || 0, ikinci = Object.keys(s).filter(p => p !== b).sort((x, z) => s[z] - s[x])[0], ben = b === S.parti;
    return `<div class="sehir"><i style="background:${P(b).renk}"></i><div><b>${c.ad}${c.buyuk ? ' <small>büyük kent</small>' : ''}</b><small>${c.dert}</small><span class="${ben ? 'iyi' : ''}">${ben ? `Öndesiniz %${f(s[b])}, ${ad(ikinci)} %${f(s[ikinci])}` : `Önde ${ad(b)} %${f(s[b])}, siz %${f(s[S.parti])}`}</span></div><div class="ikna"><button type="button" class="yuv" data-e="yGeri" data-d="${c.id}" aria-label="${c.ad}: bir hafta azalt"${n ? '' : ' disabled'}>−</button><b aria-label="${n} hafta">${n}</b><button type="button" class="yuv" data-e="yHafta" data-d="${c.id}" aria-label="${c.ad}: bir hafta ekle"${n < Y.SEHIR_SINIRI && kalan ? '' : ' disabled'}>+</button></div></div>`; };
  return `<div class="kutu"><h2 tabindex="-1">Yerel seçim kampanyası</h2><p>On iki şehir, az zaman. Gücünüzü çekişmeli yerlere verin. Oranlar nabız yoklamasıdır, sandıkta birkaç puan oynar.</p>${Y.kucukMu(S) ? `<p><b>Küçük partisiniz:</b> bir şehirde %${Y.IZ} oyu geçmek başarı sayılır, belediye kazanmanız gerekmez.</p>` : ''}${y.yontem ? `<p class="kucuk">Aday yöntemi: ${Y.YONTEMLER[y.yontem].ad}.</p>` : ''}
    <h3>1. Meydanlarda ne söyleyeceksiniz?</h3><div class="maddeler">${Object.entries(Y.SOYLEMLER).map(([id, t]) => `<button type="button" class="madde${y.soylem === id ? ' secili' : ''}" data-e="ySoylem" data-d="${id}" aria-pressed="${y.soylem === id}"><b>${t.ad}</b><span>${t.aciklama}${Y.UYUM[S.parti]?.[id] ? (Y.UYUM[S.parti][id] > 0 ? '. Partinize yakışır' : '. Partinizden inandırıcı gelmez') : ''}</span></button>`).join('')}</div>
    <h3>2. Bir partiyle anlaşacak mısınız? <small>Zayıf olan, güçlü olanın adayını destekler. Parti birliği biraz düşer, ilişki ısınır.</small></h3>${aday.length ? `<div class="cipler">${aday.map(p => `<button type="button" class="cip${y.ittifak === p ? ' secili' : ''}" style="--pr:${P(p).renk}" data-e="yIttifak" data-d="${p}" aria-pressed="${y.ittifak === p}">${yuz(p)}<span>${P(p).kisa}<small>ilişki ${Math.round(S.iliski[p])}</small></span></button>`).join('')}</div>` : '<p>Sizinle anlaşmaya yanaşan parti yok. İlişkinin en az 45 olması gerekir.</p>'}</div>
  <div class="kutu"><h3>3. Haftaları paylaştırın <small>Bir şehre en çok ${Y.SEHIR_SINIRI} hafta. İlk hafta en çok işe yarayandır.</small></h3><div class="sehirler">${Y.SEHIRLER.map(satir).join('')}</div></div>
  <div class="kutu cevaplar"><h3>Seçim günü</h3><p>Kalan hafta: <b>${kalan}</b>. Nabza göre <b>${Y.SEHIRLER.filter(c => Y.birinci(Y.nabiz(S, c.id)) === S.parti).length}</b> şehirde öndesiniz.</p><div class="alt-d">${dugme('ySandik', 'Sandığa git')}${dugme('yEk', '+1 hafta (1 güç)', { s: 'dugme ince', kapali: y.ek >= Y.EK_SINIR || S.kaynak < 1 })}</div></div>`;
}
function eYerelSonuc() {
  const r = S.yerel.sonuc, sizin = Y.sizinki(S), ad = p => p === 'BGS' ? 'Bağımsız' : P(p).kisa, say = {}; for (const c of Y.SEHIRLER) say[r.sehir[c.id].kazanan] = (say[r.sehir[c.id].kazanan] || 0) + 1;
  const uc = Y.SEHIRLER.filter(c => c.buyuk && r.sehir[c.id].kazanan === S.parti).map(c => c.ad), yorum = r.fark >= 2 ? 'Beklenenin üstünde bir sonuç. Genel merkezde ışıklar sabaha kadar yandı.' : r.fark > 0 ? 'Beklenenden biraz iyi bir gece.' : r.fark === 0 ? 'Sonuç beklendiği gibi, ne sevinç ne yas.' : r.fark > -2 ? 'Beklenenin biraz altında kaldınız.' : 'Beklenen belediyeler elden gitti. İl başkanları hesap soruyor.';
  return gazete('SANDIKLAR AÇILDI', sizin.length ? `${P(S.parti).kisa} ${sizin.length} büyük şehri aldı` : `${P(S.parti).kisa} büyük şehir kazanamadı`, `<p>${uc.length ? `${uc.join(', ')} artık sizin belediyeniz. ` : ''}${yorum}</p>`, 'sandik')
    + `<div class="kutu">${Y.kucukMu(S) ? `<p>%${Y.IZ} oyu geçtiğiniz şehirler: <b>${Y.izler(S).map(c => c.ad).join(', ') || 'yok'}</b></p>` : ''}<div class="karne-sat">${Object.entries(say).sort((a, b) => b[1] - a[1]).map(([p, n]) => `<span style="--pr:${P(p).renk}"><b>${n}</b>${ad(p)}</span>`).join('')}</div><table class="yerel-t"><thead><tr><th>Şehir</th><th>Kazanan</th><th>Oy</th><th>Siz</th></tr></thead><tbody>${Y.SEHIRLER.map(c => { const s = r.sehir[c.id], b = s.kazanan; return `<tr${b === S.parti ? ' class="ben"' : ''}><td><i style="background:${P(b).renk}"></i>${c.ad}</td><td>${ad(b)}</td><td>%${f(s.oy[b], 1)}</td><td>${b === S.parti ? 'kazandınız' : '%' + f(s.oy[S.parti], 1)}</td></tr>`; }).join('')}</tbody></table>
    <h3>İl genel meclisi oyları</h3><p class="kucuk">${Object.entries(r.meclis).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${P(p).kisa} %${f(v, 1)}`).join(', ')}</p><h3>Sonucun etkisi</h3>${etkiRozet(r.etki) || '<p class="kucuk">Dengeler değişmedi.</p>'}<p class="kucuk">Kazandığınız belediyeler ileriki yıllarda karşınıza yeni işler çıkarır.</p><div class="alt-d">${dugme('devamEt', 'Devam')}</div></div>`;
}
function eKonferans() {
  const a = S.ada, e = K.anlasmaEtkisi(S), pahali = a.taviz.includes('sure') && S.kaynak < 1, adim = (d, m, ad) => `<button type="button" class="yuv" data-e="adaOran" data-d="${d}" aria-label="${ad}"${a.oran + d < K.EN_AZ - 4 || d < 0 && a.oran <= K.EN_AZ || d > 0 && a.oran >= K.EN_COK ? ' disabled' : ''}>${m}</button>`;
  delete e.kay;
  const ordu = (e.ord || 0) < -8 ? 'Genelkurmay bu haritaya açıkça karşı.' : (e.ord || 0) < 0 ? 'Genelkurmay haritaya kaşlarını çatarak bakıyor.' : 'Genelkurmay haritayı uygun buluyor.', grup = (e.huk || 0) < -.8 ? 'Meclis kulisinde "zafer masada veriliyor" deniyor.' : (e.huk || 0) < 0 ? 'Grubunuz teklifi biraz zayıf buluyor.' : 'Grubunuz teklifin arkasında.';
  return `<div class="kutu"><h2 tabindex="-1">Kıbrıs konferansı</h2><p>Haritayı siz çizin: adanın ne kadarını, hangi düzende istiyorsunuz? Karşı tarafın ne diyeceğini önceden kimse bilmiyor. Teklif reddedilirse ne yapacağınıza o zaman karar verirsiniz.</p><p class="kucuk">${a.tur + 1}. teklif, bu masada en çok ${K.TUR_SINIRI} teklif verilebilir.</p><div class="kur-ust"><figure class="ada-harita">${adaHaritasi(a)}<figcaption><i class="h-istek"></i>İstediğiniz pay <i class="h-hat"></i>Bugünkü hat (yaklaşık %${a.elde})<small>Harita temsilîdir.</small></figcaption></figure><div>
    <h3>1. Adanın ne kadarını istiyorsunuz?</h3><div class="ada-oran">${adim(-5, '−5', 'Beş puan azalt')}${adim(-1, '−', 'Bir puan azalt')}<output aria-live="polite">%${a.oran}</output>${adim(1, '+', 'Bir puan artır')}${adim(5, '+5', 'Beş puan artır')}</div>
    <h3>2. Nasıl bir düzen?</h3><div class="maddeler tek">${Object.entries(K.DUZENLER).map(([id, d]) => `<button type="button" class="madde${a.duzen === id ? ' secili' : ''}" data-e="adaDuzen" data-d="${id}" aria-pressed="${a.duzen === id}"><b>${d.ad}</b><span>${d.aciklama}</span></button>`).join('')}</div></div></div></div>
  <div class="kutu"><h3>3. Masaya ne koyuyorsunuz? <small>İsterseniz hiç taviz vermeyin. Anlaşma çıkarsa bedeli içeride ödenir.</small></h3><div class="maddeler">${Object.entries(K.TAVIZLER).map(([id, t]) => `<button type="button" class="madde${a.taviz.includes(id) ? ' secili' : ''}" data-e="adaTaviz" data-d="${id}" aria-pressed="${a.taviz.includes(id)}"><b>${t.ad}</b>${id === 'sure' ? '<span>1 siyasi güç, teklif verilirken harcanır</span>' : ''}</button>`).join('')}</div></div>
  <div class="kutu cevaplar"><h3>Ankara ne diyor?</h3><p>${ordu} ${grup}</p><p class="kucuk">Anlaşma imzalanırsa:</p>${etkiRozet(e)}
  <div class="alt-d">${dugme('adaTeklif', 'Teklifi masaya koy', { kapali: pahali })}${pahali ? '<small>Süre tanımak için 1 siyasi güç gerekir.</small>' : ''}</div></div>`;
}
function eKurma() {
  const k = S.kurma, top = k.uyeler.reduce((a, p) => a + S.sandalye[p], 0), pu = k.uyeler.filter(p => p !== S.parti).map(p => [p, M.kabulPuani(S, k, p)]), tamam = pu.every(x => x[1].kabul), bende = M.gorevBende(S), kuran = S.gorev.parti, tepki = M.partiTepkisi(S);
  return `<div class="kutu"><h2 tabindex="-1">Koalisyon görüşmesi</h2><p>${bende ? 'Görev sizde: ortakları ve başbakanı siz önerirsiniz.' : `Görev ${P(kuran).ad} genel başkanında. Başbakanlık ondadır, siz ortaklık şartlarını pazarlık edersiniz.`}</p><div class="kur-ust"><div class="masa-meclis">${meclis(partiGruplari(k.uyeler), top, top >= 226 ? 'salt çoğunluk' : 'çoğunluğun altında')}</div><div>
    <h3>1. Ortakları seçin</h3><div class="cipler">${SIRA.filter(p => p !== 'BGS' && S.sandalye[p]).map(p => `<button type="button" class="cip${k.uyeler.includes(p) ? ' secili' : ''}" style="--pr:${P(p).renk}" data-e="kUye" data-d="${p}" aria-pressed="${k.uyeler.includes(p)}"${p === S.parti || p === kuran ? ' disabled' : ''}>${yuz(p)}<span>${P(p).kisa} <b>${S.sandalye[p]}</b>${p === S.parti ? '' : `<small class="${S.iliski[p] < M.kirmiziCizgi(S) ? 'dusman' : ''}">ilişki ${Math.round(S.iliski[p])}</small>`}</span></button>`).join('')}</div>
    <h3>2. Başbakanlık kimde olsun?</h3><div class="cipler">${k.uyeler.map(p => `<button type="button" class="cip${k.basbakan === p ? ' secili' : ''}" style="--pr:${P(p).renk}" data-e="kBas" data-d="${p}" aria-pressed="${k.basbakan === p}"${bende ? '' : ' disabled'}>${yuz(p)}<span>${P(p).lider}</span></button>`).join('')}</div></div></div></div>
  <div class="kutu"><h3>3. Bakanlıkları paylaştırın <small>Değiştirmek için bakanlığa dokunun. Yıldız, partinin özellikle istediği bakanlıktır.</small></h3><div class="bakanliklar">${BAKANLIKLAR.map(b => { const p = k.bakanlik[b.id]; return `<button type="button" class="bak" style="--pr:${P(p).renk}" data-e="kBak" data-d="${b.id}"><span>${b.ad}</span><b>${P(p).kisa}</b><small>${k.uyeler.filter(q => ISTEK[q]?.includes(b.id)).map(q => '★ ' + P(q).kisa).join(' ')}</small></button>`; }).join('')}</div></div>
  <div class="kutu"><h3>4. Protokole madde yazın <small>${k.protokol.length}/5. Yazdığınız yasayı 15 ay içinde geçirmelisiniz.</small></h3><div class="maddeler">${M.maddeler().filter(y => !S.yasalar[y.id]).map(y => `<button type="button" class="madde${k.protokol.includes(y.id) ? ' secili' : ''}" data-e="kMad" data-d="${y.id}" aria-pressed="${k.protokol.includes(y.id)}"${!k.protokol.includes(y.id) && k.protokol.length > 4 ? ' disabled' : ''}><b>${y.ad}</b><span>${k.uyeler.map(p => { const v = p === S.parti && OYNANIR[p].program.includes(y.id) ? 9 : M.maddeSever(p, y.id); return Math.abs(v) < 1 ? '' : `<i class="${v > 0 ? 'iyi' : 'kotu'}">${P(p).kisa} ${v > 6 ? 'çok istiyor' : v > 0 ? 'istiyor' : v < -6 ? 'karşı' : 'soğuk'}</i>`; }).join('')}</span></button>`).join('')}</div></div>
  <div class="kutu cevaplar"><h3>Ortakların cevabı</h3>${pu.length ? pu.map(([p, x]) => `<details class="cevap ${x.kabul ? 'evet' : 'hayir'}"><summary><b style="color:${P(p).renk}">${P(p).kisa}</b><span class="tart"><em style="width:${Math.max(2, Math.min(100, x.toplam))}%"></em><u></u></span><strong>${x.engel ? `${x.engel === S.parti ? 'Sizinle' : P(x.engel).kisa + ' ile'} oturmaz` : `${x.kabul ? 'Kabul ediyor' : 'Yetersiz'} (${x.toplam}/50)`}</strong></summary><ul>${x.gerekce.map(([a, v]) => `<li>${a}<b class="${v > 0 ? 'iyi' : 'kotu'}">${v > 0 ? '+' : ''}${v}</b></li>`).join('')}${anilar(S, p).slice(0, 3).map(a => `<li class="ani">${ANILAR[a.tur].metin}</li>`).join('')}</ul></details>`).join('') : '<p>Tek başınıza azınlık hükûmeti: güvenoyu için dışarıdan destek gerekir.</p>'}
  <p class="tepki">Partinizin tepkisi: <b class="${tepki < 0 ? 'kotu' : 'iyi'}">${tepki > 0 ? '+' : ''}${tepki} parti birliği</b></p>
  <div class="alt-d">${dugme('kTeklif', tamam ? 'Güvenoyuna git' : 'Yine de teklif et', { kapali: S.eylem < 1 || S.kaynak < M.teklifBedeli(S) })}${dugme('vazgec', 'Masadan kalk', { s: 'dugme ince' })}${M.teklifBedeli(S) ? '<small>Teklif 1 hamle ve 1 siyasi güç harcar.</small>' : ''}</div></div>`;
}
function eYasalar() {
  const pr = OYNANIR[S.parti].program;
  const l = [...YASALAR].sort((a, b) => (!!S.yasalar[a.id] - !!S.yasalar[b.id]) || (S.hukumet.protokol.some(m => m.id === b.id) - S.hukumet.protokol.some(m => m.id === a.id)) || (pr.includes(b.id) - pr.includes(a.id)));
  return `<div class="kutu"><h2 tabindex="-1">Yasa teklifi</h2><p>Bir teklif bir hamle harcar ve komisyonu üç ay meşgul eder. Oylamaya geçmeden önce tahmini sonucu görürsünüz.</p><div class="alt-d">${dugme('vazgec', 'Masaya dön', { s: 'dugme ince' })}</div></div>
  <div class="yasalar">${l.map(y => { const d = M.yasaDurumu(S, y); return `<article class="yasa${S.yasalar[y.id] ? ' gecti' : ''}"><small>${y.alan}${pr.includes(y.id) ? ' · parti programı' : ''}${S.hukumet.protokol.some(m => m.id === y.id) ? ' · protokol' : ''}</small><h4>${y.ad}</h4><p>${bagla(y.metin, 1)}</p>${etkiRozet(y.etki, y.yon)}${dugme('teklif', d.kapali || 'Meclise getir', { d: y.id, kapali: !!d.kapali, s: 'dugme ince' })}</article>`; }).join('')}</div>`;
}
function eOylama() {
  const o = S.oylama, t = M.oylamaTahmini(S), g = o.tur === 'gensoru', hedef = o.hedef ?? 1;
  const bl = S.bloklar.filter(b => b.n).map(b => ({ b, e: M.blokTahmini(S, b).evet }));
  const renk = x => x > .8 ? 'var(--yesil)' : x > .58 ? '#8DB38B' : x > .42 ? '#C9BFA9' : x > .2 ? '#D69A8E' : 'var(--kirmizi)';
  const durum = x => x > .8 ? 'kabul' : x > .58 ? 'kabule yakın' : x > .42 ? 'kararsız' : x > .2 ? 'redde yakın' : 'ret';
  return `<div class="kutu"><h2 tabindex="-1">${yaz(M.oneriBasligi(S))}</h2>${o.tur === 'yasa' ? `<p>${YASA[o.id].metin}</p>${o.israr ? '<p><b>Senatonun geri çevirdiği metin:</b> bu kez en az 226 kabul oyu gerekir.</p>' : '<p class="kucuk">Kabul edilirse metin Senatoya gider. Yasalaşırsa beklenen etkisi:</p>'}${etkiRozet(metinEtkisi(YASA[o.id], o.madde), metinYonu(YASA[o.id], o.madde).yon)}` : o.tur === 'guven' ? `<p>${o.hukumet.uyeler.map(p => P(p).ad).join(', ')}. Kabul oyları retleri geçerse hükûmet göreve başlar.</p>` : o.tur === 'erken' ? '<p>Kabul oyları retleri geçerse Meclis erken seçim kararı alır. Ret çıkarsa Cumhurbaşkanı görevi yeniden dağıtır.</p>' : g ? '<p>Hükûmeti düşürmek için 226 kabul oyu gerekir.</p>' : '<p>Kabuller retleri geçerse bütçe yürürlüğe girer, geçmezse hükûmet düşer.</p>'}
  <div class="oy-ust">${meclis([...bl].sort((a, b) => b.e - a.e).map(x => ({ n: x.b.n, renk: renk(x.e), ad: `${P(x.b.parti).kisa} ${durum(x.e)}` })), `${t.alt}–${t.ust}`, 'beklenen kabul oyu')}<div><p class="buyuk">${t.ihtimal > .9 ? (g ? 'Hükûmet düşecek gibi.' : 'Kabul bekleniyor.') : t.ihtimal > .6 ? 'Kabul daha olası, ama garanti değil.' : t.ihtimal > .4 ? 'Sonuç kıl payı.' : t.ihtimal > .1 ? 'Ret daha olası, ama belli olmaz.' : 'Ret bekleniyor.'}</p><p>Her partide grubundan ayrı oy veren vekiller çıkar. ${o.tur === 'erken' ? 'Sandıktan vekil kazanmayı uman partiler kabule, koltuk korkusu olanlar redde yatkındır. Hükûmetsizlik uzadıkça kabul artar.' : 'Sayıları hükûmet ortaklarında ve güveni düşük gruplarda artar, ikna ettiğiniz grupta azalır.'}</p><p>Siyasi güç harcayarak bir grubu ${hedef > 0 ? '<b>kabule</b>' : '<b>redde</b>'} yaklaştırabilirsiniz. Kalabalık gruplar daha pahalıdır, her gruba en çok iki kez. Kalan güç: <b>${S.kaynak}</b></p></div></div></div>
  ${o.tur === 'yasa' && o.sahibi === 'oyuncu' && !o.israr ? pazarlikKutusu(o) : ''}<div class="kutu bloklar">${bl.map(({ b, e }) => `<div class="blok"><i style="background:${P(b.parti).renk}"></i><div><b>${P(b.parti).kisa}</b> ${b.ad === P(b.parti).ad ? '' : yaz(b.ad)}<small>${b.n} vekil, ikna bedeli ${M.iknaBedeli(S, b.id)} güç</small></div><span class="tutum" style="--t:${renk(e)}">${durum(e)}</span><span class="ikna">${dugme('iknaGeri', '−', { s: 'yuv', d: b.id, kapali: !o.ikna[b.id], ek: ` aria-label="${yaz(b.ad)}: geri al"` })}<b>${o.ikna[b.id] || 0}</b>${dugme('ikna', '+', { s: 'yuv', d: b.id, kapali: S.kaynak < M.iknaBedeli(S, b.id) || (o.ikna[b.id] || 0) > 1, ek: ` aria-label="${yaz(b.ad)}: ikna et"` })}</span></div>`).join('')}
  <div class="alt-d oyla-d"><span class="tahmin">Beklenen kabul: <b>${t.alt}–${t.ust}</b></span>${dugme('oyla', 'Oylamaya geç', { s: 'dugme buyuk' })}${o.tur === 'yasa' && o.sahibi === 'oyuncu' && !o.israr ? dugme('oylamaVazgec', 'Teklifi geri çek', { s: 'dugme ince' }) : ''}</div></div>`;
}
function eOylamaSonuc() {
  const o = S.oylama, r = o.sonuc, ben = (o.hedef ?? 1) > 0 ? r.gecti : !r.gecti;
  return `<div class="kutu oy-sonuc"><div class="damga ${r.gecti ? 'kabul' : 'ret'}">${r.gecti ? 'KABUL' : 'RET'}</div><h2 tabindex="-1">${yaz(o.baslik || '')}</h2>
  ${meclis([{ n: r.evet, renk: 'var(--yesil)', ad: 'Kabul' }, { n: r.cekimser, renk: '#C9BFA9', ad: 'Çekimser' }, { n: r.yok, renk: '#E3DCCF', ad: 'Katılmayan' }, { n: r.hayir, renk: 'var(--kirmizi)', ad: 'Ret' }], `${r.evet} – ${r.hayir}`, 'kabul – ret')}
  <p class="buyuk">${ben ? 'Meclis istediğiniz yönde karar verdi.' : 'Karar istediğiniz gibi çıkmadı.'}</p>${o.tur === 'yasa' && r.gecti ? (o.israr ? `<p>Meclis son sözü söyledi, yasa yürürlükte.</p>${etkiRozet(o.etki, o.yon)}` : '<p>Metin Cumhuriyet Senatosuna gönderildi. Sonucu gelecek ay belli olur.</p>') : o.israr ? '<p>226 kabul oyu bulunamadı, teklif düştü.</p>' : ''}${o.tur === 'erken' ? `<p>${r.gecti ? 'Meclis erken seçim kararı aldı. Sırada sandık var.' : 'Önerge düştü. Görev yeniden dağıtılıyor, sokakta ise sabır azalıyor.'}</p>${etkiRozet(o.etki)}` : ''}${r.firarTop ? `<p class="firar${r.belirledi ? ' belirledi' : ''}"><b>${r.firarTop} vekil partisinden ayrı oy verdi.</b> ${r.belirledi ? 'Partileriyle kalsalardı sonuç tersine dönecekti. ' : ''}${Object.entries(r.firar).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${P(p).kisa} ${n}`).join(', ')}</p>` : ''}
  <table><thead><tr><th>Grup</th><th>Kabul</th><th>Ret</th><th>Çekimser</th><th>Yok</th></tr></thead><tbody>${r.dokum.map(d => `<tr><td><i style="background:${P(d.parti).renk}"></i>${P(d.parti).kisa}${d.ad === P(d.parti).ad ? '' : ` <small>${yaz(d.ad)}</small>`}</td><td>${d.evet}</td><td>${d.hayir}</td><td>${d.cekimser}</td><td>${d.yok}</td></tr>`).join('')}</tbody></table>
  <div class="alt-d">${dugme('devamEt', 'Devam')}</div></div>`;
}
/* ---------- Türkiye haritası ---------- */
const ac = (renk, x) => `color-mix(in srgb, ${renk} ${Math.round(x)}%, #fff)`;
// renk(id) → dolgu, e → tıklama adı; isaret(id) → ilin üstündeki küçük yazı
function harita(renk, e, { isaret, baslik = id => IL[id].ad, sinif = '', vurgu = () => false } = {}) {
  const yol = id => `<path d="${SINIR[id]}" fill="${renk(id)}" data-e="${e}" data-d="${id}" class="${vurgu(id) ? 'vurgu' : ''}${ilSecili === id ? ' secili' : ''}"><title>${baslik(id)}</title></path>`;
  const l = [...ILLER].sort((a, b) => (a.id === ilSecili) - (b.id === ilSecili));
  return `<div class="harita ${sinif}"><svg viewBox="${KUTU}" role="group" aria-label="Türkiye haritası, 67 il">${l.map(c => yol(c.id)).join('')}${isaret ? ILLER.map(c => { const t = isaret(c.id); return t ? `<text x="${ORTA[c.id][0]}" y="${ORTA[c.id][1] + 3.5}">${t}</text>` : ''; }).join('') : ''}</svg></div>`;
}
const ilSecici = e => `<label class="il-sec">İl seçin <select data-deg="${e}"><option value="">Listeden</option>${ILLER.map(c => `<option value="${c.id}"${ilSecili === c.id ? ' selected' : ''}>${c.ad}</option>`).join('')}</select></label>`;
const kazananRengi = oy => { const k = GN.onde(oy), l = Object.values(oy).sort((a, b) => b - a), ara = l[0] - (l[1] || 0); return ac(P(k).renk, Math.min(100, 48 + ara * 2.6)); };
const aciklama = l => `<div class="lejant">${l.map(p => `<span><i style="background:${P(p).renk}"></i>${p === 'BGS' ? 'Bağımsız' : P(p).kisa}</span>`).join('')}<small>Koyu renk açık farkı gösterir.</small></div>`;
const modlar = l => `<div class="modlar" role="group" aria-label="Harita görünümü">${l.map(([id, ad]) => `<button type="button" data-e="hMod" data-d="${id}" aria-pressed="${haritaMod === id}">${ad}</button>`).join('')}</div>`;
const ilTablosu = (oy, oy73, vekil, vekil73) => { const l = Object.keys({ ...oy, ...(oy73 || {}) }).filter(p => (oy[p] || 0) >= 1 || (oy73?.[p] || 0) >= 1).sort((a, b) => (oy[b] || 0) - (oy[a] || 0)); return `<table class="il-t"><thead><tr><th>Parti</th><th>Oy</th><th>1973</th>${vekil ? '<th>Vekil <small>(1973)</small></th>' : ''}</tr></thead><tbody>${l.map(p => `<tr${p === S.parti ? ' class="ben"' : ''}><td><i style="background:${P(p).renk}"></i>${P(p).kisa}</td><td>%${f(oy[p] || 0, 1)}</td><td>${oy73?.[p] ? '%' + f(oy73[p], 1) : '-'}</td>${vekil ? `<td>${vekil[p] || 0}${vekil73 ? ` <small>(${vekil73[p] || 0})</small>` : ''}</td>` : ''}</tr>`).join('')}</tbody></table>`; };
function eKampanya() {
  const g = S.genel, kalan = GN.kalanMiting(S), bt = GN.kalanButce(S), n = GN.ilNabzi(S), u = GN.ulusal(n), ben = S.parti, c = IL[ilSecili] || null, aday = GN.ortakAdaylari(S);
  const yakin = ILLER.filter(x => Math.abs(GN.fark(n[x.id], ben)) < 5).sort((a, b) => b.mv - a.mv).slice(0, 10), onde = ILLER.filter(x => GN.onde(n[x.id]) === ben).length;
  const m = haritaMod, renk = id => m === '1973' ? kazananRengi(IL[id].oy) : m === 'konu' ? (IL[id].konu[0] === g.konu ? 'var(--turkuaz,#0E7C86)' : IL[id].konu[1] === g.konu ? '#8CC3C7' : '#E4DFD3') : m === 'biz' ? ac(P(ben).renk, Math.min(100, n[id][ben] / Math.max(6, u[ben] * 1.7) * 90 + 6)) : kazananRengi(n[id]);
  const il = c ? (() => { const l = g.gezi[c.id] || [], fk = GN.fark(n[c.id], ben); return `<div class="il-kart"><div><h4>${c.ad} <small>${c.mv} vekil</small></h4><p>Meydan en çok şunu bekliyor: <b>${GN.KONULAR[c.konu[0]].ad}</b>, sonra ${GN.KONULAR[c.konu[1]].ad.toLocaleLowerCase('tr')}.</p><p>${fk >= 0 ? `Öndesiniz, fark ${f(fk, 1)} puan.` : `${P(GN.onde(n[c.id])).kisa} önde, ${f(-fk, 1)} puan gerideniz.`}${l.length ? ` Yapılan miting: ${l.map(k => GN.KONULAR[k].ad).join(', ')}.` : ''}</p><div class="alt-d">${dugme('kMiting', l.length >= GN.EN_COK ? 'Buraya iki kez geldiniz' : `Miting yap`, { d: c.id, kapali: kalan < 1 || l.length >= GN.EN_COK })}${l.length ? dugme('kGeri', 'Son mitingi sil', { s: 'dugme ince', d: c.id }) : ''}${g.ortak ? dugme('kOrtakIl', g.iller.includes(c.id) ? 'Ortak listeden çıkar' : 'Ortak listeye al', { s: 'dugme ince', d: c.id, kapali: !g.iller.includes(c.id) && g.iller.length >= GN.LISTE_SINIRI }) : ''}</div></div>${ilTablosu(n[c.id], c.oy)}</div>`; })() : '<p class="kucuk">Haritadan ya da listeden bir il seçin.</p>';
  return `<div class="kutu"><h2 tabindex="-1">1977 seçim kampanyası</h2><p>67 il, sayılı gün. Önce kürsüde ne söyleyeceğinizi seçin, sonra ilin üstüne dokunup miting yapın. Oranlar nabız yoklamasıdır, sandıkta oynar. Öteki liderler de meydanlarda.</p>
    <h3>1. Kürsü konusu <small>Bir konuyu altı ilden fazla anlatırsanız eskir.</small></h3><div class="maddeler">${Object.entries(GN.KONULAR).map(([id, k]) => { const x = GN.konuUyumu(S, id), say = Object.values(g.gezi).flat().filter(y => y === id).length; return `<button type="button" class="madde${g.konu === id ? ' secili' : ''}" data-e="kKonu" data-d="${id}" aria-pressed="${g.konu === id}"><b>${k.ad}${say ? ` (${say})` : ''}</b><span>${x > .6 ? 'Ağzınıza çok yakışıyor' : x > 0 ? 'İnandırıcı' : x > -.5 ? 'Sizden pek beklenmiyor' : 'Sizin ağzınızda ters tepebilir'}</span></button>`; }).join('')}</div></div>
  <div class="kutu harita-k"><h3>2. İl il gezi <small>Kalan miting: ${kalan}</small></h3>${modlar([['simdi', 'Şimdi'], ['1973', '1973'], ['biz', 'Bizim oyumuz'], ['konu', 'Konunun tuttuğu iller']])}
    ${harita(renk, 'hIl', { sinif: 'kaydir', isaret: id => '●'.repeat(g.gezi[id]?.length || 0), vurgu: id => g.iller.includes(id), baslik: id => `${IL[id].ad}: ${P(GN.onde(m === '1973' ? IL[id].oy : n[id])).kisa} önde` })}${m === 'simdi' || m === '1973' ? aciklama([...new Set(ILLER.map(x => GN.onde(m === '1973' ? x.oy : n[x.id])))]) : ''}
    ${ilSecici('hIl')}${il}
    ${yakin.length ? `<h4 class="ara-b">Kıl payı iller</h4><div class="yakin">${yakin.map(x => { const k = GN.fark(n[x.id], ben); return `<button type="button" data-e="hIl" data-d="${x.id}" aria-pressed="${ilSecili === x.id}">${x.ad} <b class="${k >= 0 ? 'iyi' : 'kotu'}">${k >= 0 ? '+' : '−'}${f(Math.abs(k), 1)}</b></button>`; }).join('')}</div>` : ''}</div>
  <div class="kutu"><h3>3. Kampanya kasası <small>Kalan: ${bt} birim</small></h3><div class="sehirler">${Object.entries(GN.BUTCE).map(([id, b]) => `<div class="sehir"><i style="background:var(--gold)"></i><div><b>${b.ad}</b><small>${b.aciklama}</small></div><div class="ikna"><button type="button" class="yuv" data-e="kButce" data-d="${id}|-1" aria-label="${b.ad}: azalt"${g.butce[id] ? '' : ' disabled'}>−</button><b>${g.butce[id]}</b><button type="button" class="yuv" data-e="kButce" data-d="${id}|1" aria-label="${b.ad}: artır"${bt && g.butce[id] < GN.BUTCE_UST ? '' : ' disabled'}>+</button></div></div>`).join('')}</div>
    <h3>4. Ortak liste <small>Seçtiğiniz illerde zayıf olan çekilir, oylarının çoğu güçlü ortağa gider. Her üç ilde bir vekil ona ayrılır. Parti birliği düşer.</small></h3>${aday.length || g.ortak ? `<div class="cipler">${[...new Set([...aday, ...(g.ortak ? [g.ortak] : [])])].map(p => `<button type="button" class="cip${g.ortak === p ? ' secili' : ''}" style="--pr:${P(p).renk}" data-e="kOrtak" data-d="${p}" aria-pressed="${g.ortak === p}">${yuz(p)}<span>${P(p).kisa}<small>ilişki ${Math.round(S.iliski[p])}</small></span></button>`).join('')}</div>` : '<p>Sizinle aynı pusulaya girecek parti yok. İlişkinin en az 52 olması gerekir, CHP ile AP birbirine ortak olmaz.</p>'}
    ${g.ortak ? `<p>${g.iller.length ? `Ortak iller: <b>${g.iller.map(i => IL[i].ad).join(', ')}</b>. Ayrılan vekil: ${GN.kontenjan(S)}.` : 'Haritadan bir il seçip "Ortak listeye al" düğmesine basın.'} (${g.iller.length}/${GN.LISTE_SINIRI})</p>` : ''}
    <h3>5. Radyo konuşması</h3>${g.radyo ? '<p>Konuşmanız yayımlandı.</p>' : `<p>Seçimden önce bir kez TRT mikrofonuna geçebilirsiniz.</p>${dugme('kRadyo', 'Mikrofona geç', { s: 'dugme ince' })}`}</div>
  <div class="kutu cevaplar"><h3>Sandığa doğru</h3><p>Nabza göre <b>%${f(u[ben], 1)}</b> oy, <b>${onde}</b> ilde birinci. Kalan miting: <b>${kalan}</b>.</p><div class="alt-d">${dugme('kBitir', 'Kampanyayı bitir')}${dugme('kEk', '+2 miting (1 güç)', { s: 'dugme ince', kapali: g.ek >= GN.EK_SINIRI || S.kaynak < 1 })}</div></div>`;
}
function eRadyo() {
  const r = S.radyo, l = RD.metinParcalari(S), sec = (a, o, bos) => `<div class="maddeler">${bos ? `<button type="button" class="madde${r[a] === null ? ' secili' : ''}" data-e="rSec" data-d="${a}|" aria-pressed="${r[a] === null}"><b>${bos}</b></button>` : ''}${o.map(([id, ad, not]) => `<button type="button" class="madde${r[a] === id ? ' secili' : ''}" data-e="rSec" data-d="${a}|${id}" aria-pressed="${r[a] === id}"><b>${ad}</b>${not ? `<span>${not}</span>` : ''}</button>`).join('')}</div>`;
  const metin = `<div class="kutu radyo"><h2 tabindex="-1">${r.sonuc ? ['Konuşma tutmadı', 'Konuşma dinlendi', 'Herkes bu konuşmayı konuşuyor'][r.sonuc.derece] : 'Radyo konuşması'}</h2><blockquote>${l.map(x => `<p>${yaz(x)}</p>`).join('')}</blockquote>${r.sonuc ? `<p>${['Kahvede biri düğmeyi çevirdi, müzik açtı.', 'Dinleyen dinledi, ertesi gün iki gazete kısa haber yaptı.', 'Gazeteler tam metin yayımladı, sokakta cümleleriniz tekrarlanıyor.'][r.sonuc.derece]}</p>${etkiRozet(r.sonuc.etki)}<div class="alt-d">${dugme('rKapat', r.donus === 'kampanya' ? 'Kampanyaya dön' : 'Devam')}</div>` : RD.hazir(S) ? `<p class="kucuk"><b>Danışmanınız:</b> ${RD.danismanNotu(S)}</p>` : '<p class="kucuk">Parçaları seçtikçe metin burada oluşur.</p>'}</div>`;
  if (r.sonuc) return metin;
  return `${metin}<div class="kutu"><h3>1. Konu</h3>${sec('konu', Object.entries(GN.KONULAR).map(([id, k]) => [id, k.ad]))}<h3>2. Ton</h3>${sec('ton', Object.entries(RD.TONLAR).map(([id, k]) => [id, k.ad, k.aciklama]))}<h3>3. Kime karşı? <small>Adını andığınız liderle aranız soğur.</small></h3>${sec('hedef', RD.hedefler(S).map(p => [p, P(p).lider, P(p).kisa]), 'Kimseye değil')}<h3>4. Kapanış</h3>${sec('kapanis', Object.entries(RD.KAPANIS).map(([id, k]) => [id, k.ad]))}</div>
  <div class="kutu cevaplar"><p>${RD.hazir(S) ? 'Kırmızı ışık yanmak üzere.' : 'Konu, ton ve kapanışı seçin.'}</p><div class="alt-d">${dugme('rYayin', 'Yayına gir', { kapali: !RD.hazir(S) })}${r.donus === 'kampanya' ? dugme('rVazgec', 'Vazgeç', { s: 'dugme ince' }) : ''}</div></div>`;
}
// Seçim gecesi: iller küçükten büyüğe açılır, sayaç büyür; bittiğinde harita 1973 ile karşılaştırılabilir
const geceAnahtar = s => `${S.tohum ?? ''}|${s.ay}|${s.oy[S.parti]}`; let geceBitti = '';
function geceKutusu(s) {
  const bitti = geceBitti === geceAnahtar(s), m = ['simdi', '1973', 'degisen'].includes(haritaMod) ? haritaMod : 'simdi', yil = M.tarihYaz(s.ay).split(' ')[1], on = id => GN.onde(s.il[id].oy), degisen = ILLER.filter(c => on(c.id) !== GN.kazanan73(c.id));
  const renk = id => !bitti ? '#E4DFD3' : m === '1973' ? kazananRengi(IL[id].oy) : m === 'degisen' ? (on(id) === GN.kazanan73(id) ? '#E4DFD3' : P(on(id)).renk) : kazananRengi(s.il[id].oy);
  const c = bitti && IL[ilSecili], aldi = ILLER.filter(x => on(x.id) === S.parti), v = {}; for (const x of ILLER) { const k = m === '1973' ? GN.kazanan73(x.id) : on(x.id); v[k] = (v[k] || 0) + 1; }
  return `<div class="kutu gece"><h2 tabindex="-1">Seçim gecesi, ${M.tarihYaz(s.ay)}</h2><p class="gece-durum" aria-live="polite">${bitti ? `Bütün sandıklar açıldı. ${P(S.parti).kisa} ${aldi.length} ilde birinci${degisen.length ? `, ${degisen.length} il 1973'e göre el değiştirdi` : ''}.` : 'Ajans ilk sonuçları geçiyor.'}</p>${bitti ? modlar([['simdi', yil], ['1973', '1973'], ['degisen', 'El değiştirenler']]) : ''}
  ${harita(renk, 'hIl', { baslik: id => bitti ? `${IL[id].ad}: ${P(m === '1973' ? GN.kazanan73(id) : on(id)).kisa}` : IL[id].ad })}
  <div class="tahta">${SIRA.filter(p => s.sandalye[p]).sort((a, b) => s.sandalye[b] - s.sandalye[a]).map(p => `<span style="--pr:${P(p).renk}"><b data-tahta="${p}">${bitti ? s.sandalye[p] : 0}</b>${p === 'BGS' ? 'Bağımsız' : P(p).kisa}</span>`).join('')}</div>
  ${bitti ? `<p class="kucuk">${m === 'degisen' ? `El değiştiren iller: ${degisen.map(x => `${x.ad} (${P(GN.kazanan73(x.id)).kisa} → ${P(on(x.id)).kisa})`).join(', ') || 'yok'}.` : `Birinci olunan il: ${Object.entries(v).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${P(p).kisa} ${n}`).join(', ')}.`}</p>${ilSecici('hIl')}${c ? `<div class="il-kart"><div><h4>${c.ad} <small>${c.mv} vekil</small></h4><p>${on(c.id) === GN.kazanan73(c.id) ? `${P(on(c.id)).kisa} 1973'teki birinciliğini korudu.` : `1973'te ${P(GN.kazanan73(c.id)).kisa} birinciydi, şimdi ${P(on(c.id)).kisa} önde.`}</p></div>${ilTablosu(s.il[c.id].oy, c.oy, s.il[c.id].vekil, c.vekil)}</div>` : ''}` : `<div class="alt-d">${dugme('geceAtla', 'Hepsini aç', { s: 'dugme ince' })}</div>`}</div>`;
}
function geceOynat() {
  clearInterval(gece); gece = null; const s = S?.ekran.tur === 'secim' && S.sonSecim; if (!s?.il || geceBitti === geceAnahtar(s)) return;
  const bitir = () => { clearInterval(gece); gece = null; geceBitti = geceAnahtar(s); haritaMod = 'simdi'; if (S?.ekran.tur === 'secim') { basarimKontrol(); kaydet(); ciz(false); } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return bitir();
  const l = [...ILLER].sort((a, b) => a.mv * 7 + a.id.charCodeAt(1) % 23 - b.mv * 7 - b.id.charCodeAt(1) % 23), say = {}; let i = 0;
  gece = setInterval(() => {
    const c = l[i++]; if (!c || S?.ekran.tur !== 'secim') return bitir();
    const y = document.querySelector(`.gece path[data-d="${c.id}"]`); if (y) { y.setAttribute('fill', kazananRengi(s.il[c.id].oy)); y.classList.add('acildi'); }
    for (const [p, n] of Object.entries(s.il[c.id].vekil)) { say[p] = (say[p] || 0) + n; const b = document.querySelector(`[data-tahta="${p}"]`); if (b) b.textContent = say[p]; }
    const d = document.querySelector('.gece-durum'); if (d && i % 6 === 1) d.textContent = `${i} il açıldı. Son gelen: ${c.ad}, ${P(GN.onde(s.il[c.id].oy)).kisa} önde.`;
  }, 110);
}
function eSecim() {
  const s = S.sonSecim; if (s.il && geceBitti !== geceAnahtar(s)) return geceKutusu(s);
  return secimSonucu();
}
function secimSonucu() {
  const s = S.sonSecim, l = SIRA.filter(p => s.sandalye[p] || s.eski[p] || s.oy[p] > .3).sort((a, b) => s.sandalye[b] - s.sandalye[a] || s.oy[b] - s.oy[a]), bir = l[0];
  return gazete('SEÇİMİN KESİN SONUCU', `${P(bir).kisa} ${s.sandalye[bir]} vekille birinci`, `<p>${s.sandalye[bir] >= 226 ? 'Sandıktan tek başına iktidar çıktı.' : 'Yine kimse tek başına çoğunluğu bulamadı.'} Partiniz %${f(s.oy[S.parti], 1)} oy ve ${s.sandalye[S.parti]} vekil aldı.</p>`, 'sandik', P(bir).lider && FOTO[P(bir).lider] ? P(bir).lider : null)
    + (s.il ? geceKutusu(s) : '') + `<div class="kutu oy-sonuc">${meclis(SIRA.map(p => ({ n: s.sandalye[p], renk: P(p).renk, ad: P(p).ad })), '450', M.tarihYaz(s.ay) + ' Meclisi')}<table><thead><tr><th>Parti</th><th>Oy</th><th>Vekil</th><th>Fark</th></tr></thead><tbody>${l.map(p => { const d = s.sandalye[p] - s.eski[p]; return `<tr${p === S.parti ? ' class="ben"' : ''}><td><i style="background:${P(p).renk}"></i>${P(p).ad}</td><td>%${f(s.oy[p], 1)}</td><td>${s.sandalye[p]}</td><td class="${d > 0 ? 'iyi' : d < 0 ? 'kotu' : ''}">${d > 0 ? '+' : ''}${d}</td></tr>`; }).join('')}</tbody></table><div class="alt-d">${dugme('secimDevam', s.final ? 'Dönemin karnesini gör' : 'Devam')}</div></div>`;
}
function eSon() {
  const s = S.son, m = SONLAR[s.id], ad = { secim: 'Sandık', program: 'Parti programı', ekonomi: 'Ekonomi', huzur: 'Huzur ve özgürlük', dis: 'Dış ilişkiler', yonetim: 'Hükûmet etme' };
  const h = s.hedefler || [], tamam = h.filter(x => x.tamam).length;
  return gazete(m.ust, m.ad, `<p>${m.metin}</p>${h.length ? `<p>${HEDEF_SONU[tamam]}</p>` : ''}`, m.simge, null) + `<div class="kutu karne"><div class="karne-bas"><div><h2>Dönem karnesi</h2><p>${P(S.parti).ad}, ${M.ZORLUKLAR[S.zorluk].ad.toLocaleLowerCase('tr')} zorluk, ${M.tarihYaz(S.ay)}</p></div><strong>${s.puan}<small>/100</small></strong></div>
  ${Object.entries(s.notlar).map(([k, v]) => cubuk(ad[k], v * 10, iyiKotu(v * 10), f(v, 1) + '/10')).join('')}
  <p class="kucuk">${s.yapilan}/${s.toplam} program yasası çıktı. ${S.karne.iktidarAy} ay iktidarda, bunun ${S.karne.basbakanAy} ayında başbakanlıkta kaldınız. ${S.karne.guvenoyu} kez güvenoyu aldınız, ${S.karne.bozulan} protokol sözünü tutamadınız.</p>
  ${h.length ? `<h3>Dönem hedefleri <small>${tamam}/${h.length}</small></h3><ul class="protokol hedefler">${h.map(x => `<li class="${x.tamam ? 'yapildi' : 'bozuldu'}">${x.tamam ? '✓' : '✗'} ${yaz(x.ad)}<span>${x.tamam ? 'ulaşıldı' : 'ulaşılamadı'}: ${yaz(x.durum)}</span></li>`).join('')}</ul>` : ''}
  ${S.basarim.length ? `<h3>Bu oyunda kazandığınız başarımlar <small>${S.basarim.length}</small></h3><div class="rozetlik">${S.basarim.filter(id => BASARIM[id]).map(id => madalya(BASARIM[id], 1)).join('')}</div>` : ''}
  <h3>Gerçekte ne oldu?</h3><p>${SONLAR.gercek}</p><div class="alt-d">${dugme('kopyala', 'Sonucu kopyala', { s: 'dugme ince' })}${dugme('pencere', 'En iyi oyunlar', { s: 'dugme ince', d: 'skor' })}${dugme('yeni', 'Yeni oyun')}</div></div>`;
}

/* ---------- ilk oyun rehberi ---------- */
const REHBER = 'ahdem-guvenoyu-rehber';
let rehberYedek = null; // tarayıcı kayda izin vermezse oturum boyunca burada tutulur
const rehberOku = () => { try { return localStorage.getItem(REHBER) ?? rehberYedek; } catch { return rehberYedek; } };
const rehberYap = (komut, ilk) => { rehberYedek = rehberDurumu(rehberOku(), komut, ilk); try { localStorage.setItem(REHBER, rehberYedek); } catch { /* */ } };
function rehberKutusu() {
  const i = adim(rehberOku()); if (i === null || S.bitti) return '';
  const [baslik, metin] = IPUCLARI[i], ek = ' aria-describedby="rehber-metin"';
  return `<aside class="rehber" aria-label="İlk oyun rehberi"><p id="rehber-metin"><b>İpucu ${i + 1}/${IPUCLARI.length}: ${baslik}.</b> ${yaz(metin)}</p><div>${i ? dugme('rehber', 'Geri', { s: 'dugme ince', d: 'geri', ek }) : ''}${dugme('rehber', i + 1 < IPUCLARI.length ? 'İleri' : 'Bitir', { s: 'dugme ince', d: 'ileri', ek })}${dugme('rehber', 'Rehberi kapat', { s: 'bag', d: 'kapat' })}</div></aside>`;
}

/* ---------- çizim ---------- */
function ciz(kaydir = true) {
  if (!S) return giris();
  const e = S.ekran.tur, orta = { olay: eOlay, sonuc: eSonuc, kart: eKart, masa: eMasa, danisman: eDanisman, kampanya: eKampanya, radyo: eRadyo, gorusme: eGorusme, kurultay: eKurultay, kurma: eKurma, konferans: eKonferans, yerel: eYerel, yerelSonuc: eYerelSonuc, yasalar: eYasalar, oylama: eOylama, oylamaSonuc: eOylamaSonuc, secim: eSecim, son: eSon }[e]();
  if (e === 'son') { try { skorKaydet(localStorage, S, Date.now()); } catch { /* depo kapalı */ } }
  const o = M.oyOrani(S)[S.parti];
  const kay = $('.harita.kaydir')?.scrollLeft; // telefonda haritanın kaydığı yer korunur
  kok.innerHTML = `<header class="ust oyunda"><div class="ust-in"><a class="marka" href="https://ahdem.online/"><img src="img/logo.png" alt="AHDEM"></a><div class="tarih">${M.tarihYaz(S.ay)}</div>
    <div class="gosterge"><span style="--pr:${P(S.parti).renk}" class="g-parti">${P(S.parti).kisa}</span><span title="Bu ay oynayabileceğiniz hamle">Hamle <b>${S.eylem}</b></span><span title="Pazarlık ve ikna için harcanır">Siyasi güç <b>${S.kaynak}</b></span><span title="Bugün seçim olsa">Oy <b>%${f(o, 1)}</b></span>${sesDugmesi()}</div>
    <div class="ust-sag">${S.bitti ? '' : dugme('ayBitir', 'Ayı bitir', { s: 'dugme ay-d', kapali: e !== 'masa' })}${dugme('pencere', 'Yardım', { s: 'bag yardim', d: 'nasil' })}${dugme('pencere', 'Menü', { s: 'bag', d: 'menu' })}${dugme('panel', mobil ? 'Kapat' : 'Durum', { s: 'bag panel-ac' })}</div></div></header>
  <div class="oyun">${panel()}<main class="orta">${rehberKutusu()}${orta}</main></div>`;
  if (kay && $('.harita.kaydir')) $('.harita.kaydir').scrollLeft = kay;
  geceOynat();
  if (kaydir) { window.scrollTo(0, 0); $('.orta h2')?.focus({ preventScroll: true }); }
}
function skorListesi() {
  let l = []; try { l = skorOku(localStorage); } catch { /* depo kapalı */ }
  l = l.filter(k => OYNANIR[k.parti] && M.ZORLUKLAR[k.zorluk] && SONLAR[k.son]);
  return `<h2>En iyi oyunlar</h2>${l.length ? `<table class="skor"><thead><tr><th>Oyun</th><th>Puan</th></tr></thead><tbody>${l.map((k, i) => `<tr><td><b>${i + 1}.</b> <i style="background:${P(k.parti).renk}"></i>${P(k.parti).kisa}: ${SONLAR[k.son].ad}<small>${M.ZORLUKLAR[k.zorluk].ad}, ${k.hedef} hedef, ${zaman(k.zaman)}</small></td><td>${k.puan}</td></tr>`).join('')}</tbody></table>` : '<p>Henüz bitirilmiş bir oyun yok.</p>'}<p class="kucuk">Liste yalnızca bu cihazda tutulur, en iyi on oyun görünür.</p>`;
}
/* ---------- başarımlar ve ansiklopedi ---------- */
const kasa = () => { try { return kasaOku(localStorage); } catch { return {}; } };
const DERECE = { 1: 'bronz', 2: 'gümüş', 3: 'altın' };
const madalya = (x, var_, not = '') => `<div class="madalya d${x.derece}${var_ ? '' : ' yok'}"><i aria-hidden="true">${var_ ? '★' : ''}</i><div><b>${x.ad}</b><span>${x.aciklama}</span>${not ? `<small>${not}</small>` : ''}<span class="sr">${DERECE[x.derece]}, ${var_ ? 'kazanıldı' : 'henüz kazanılmadı'}</span></div></div>`;
function basarimPenceresi() {
  const k = { ...Object.fromEntries((S?.basarim || []).map(id => [id, {}])), ...kasa() }, n = BASARIMLAR.filter(x => k[x.id]).length;
  return `<h2>Başarımlar</h2><p><b>${n}</b> / ${BASARIMLAR.length} kazanıldı. Bütün oyunlarınızda birikir, yalnızca bu cihazda tutulur.</p>${cubuk('İlerleme', n / BASARIMLAR.length * 100, 'var(--gold)', '%' + f(n / BASARIMLAR.length * 100))}${Object.entries(BOLUMLER).map(([b, ad]) => { const l = BASARIMLAR.filter(x => x.bolum === b); return `<h3>${ad} <small>${l.filter(x => k[x.id]).length}/${l.length}</small></h3><div class="rozetlik">${l.map(x => madalya(x, k[x.id], k[x.id]?.zaman ? `${P(k[x.id].parti)?.kisa || ''}, ${new Date(k[x.id].zaman).toLocaleDateString('tr-TR')}` : '')).join('')}</div>`; }).join('')}`;
}
function basarimKontrol() {
  if (!S || (S.ekran.tur === 'secim' && S.sonSecim?.il && geceBitti !== geceAnahtar(S.sonSecim))) return; const yeni = basarimTara(S, kasa()); if (!yeni.length) return;
  let ilk = yeni; try { ilk = kasaYaz(localStorage, S, yeni, Date.now()); } catch { /* depo kapalı */ }
  if (!ilk.length) return;
  document.querySelector('.kupa')?.remove();
  const d = document.createElement('button'); d.type = 'button'; d.className = 'kupa'; d.dataset.e = 'pencere'; d.dataset.d = 'basarim'; d.setAttribute('role', 'status');
  const bas = [...ilk].sort((a, b) => BASARIM[b].derece - BASARIM[a].derece)[0];
  d.innerHTML = `<i class="d${BASARIM[bas].derece}" aria-hidden="true">★</i><span><small>Yeni başarım</small><b>${BASARIM[bas].ad}</b>${ilk.length > 1 ? `<small>ve ${ilk.length - 1} başarım daha</small>` : `<small>${BASARIM[bas].aciklama}</small>`}</span>`;
  document.body.append(d); setTimeout(() => d.remove(), 5200);
}
const ansListe = () => `<h2>Dönem ansiklopedisi</h2><p>Oyunun kurgusundan bağımsız, gerçek tarih. Gazetede altı noktalı yazılan adlara dokununca da açılır.</p>${Object.entries(TURLER).map(([t, ad]) => `<h3>${ad}</h3><div class="ans-l">${MADDELER.filter(x => x.tur === t).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map(x => dugme('madde', x.ad, { s: 'dugme ince', d: x.id })).join('')}</div>`).join('')}`;
const ansMadde = id => { const x = MADDE[id]; return `<p class="kucuk">${TURLER[x.tur]}, gerçek tarih</p><h2>${x.ad}</h2><div class="ans-m">${FOTO[x.ad] ? foto(x.ad, 'kursu') : ''}<p>${x.metin}</p></div><div class="menu-d">${dugme('pencere', 'Bütün maddeler', { s: 'dugme ince', d: 'ansiklopedi' })}${dugme('kapat', 'Kapat', { s: 'dugme ince' })}</div>`; };
function pencereAc(tur, veri) {
  document.querySelector('.kupa')?.remove();
  if (!pencere.firstChild) sonOdak = document.activeElement;
  const ic = {
    skor: skorListesi, basarim: basarimPenceresi, ansiklopedi: ansListe, madde: () => ansMadde(veri),
    uyari: () => `<h2>Kayıt yüklenemedi</h2><p role="alert">${yaz(veri)}</p><p>Mevcut kayıtlarınız olduğu gibi duruyor.</p><div class="menu-d">${dugme('kapat', 'Tamam')}</div>`,
    yukle: () => { const k = yukle(veri), ad = x => `${P(x.parti).kisa}, ${M.tarihYaz(x.ay)}`; return `<h2>Kaydın üstüne yazılsın mı?</h2><p>Dosyadaki oyun: <strong>${ad(gelen)}</strong>. Üstüne yazılacak kayıt: <strong>${k ? ad(k) : 'eski sürümden bir oyun'}</strong>. Üstüne yazılan oyun geri getirilemez.</p><div class="menu-d">${dugme('dosyaYaz', 'Üstüne yaz', { d: veri })}${YUVALAR.some(n => !doluMu(n)) ? dugme('dosyaYaz', 'Ayrı kayıt olarak aç', { s: 'dugme ince', d: 'ayri' }) : ''}${dugme('kapat', 'Vazgeç', { s: 'dugme ince' })}</div>`; },
    nasil: () => NASIL + (S && !S.bitti ? `<div class="menu-d">${dugme('rehber', 'İlk oyun rehberini aç', { s: 'dugme ince', d: 'ac' })}</div>` : ''), kitaplik: () => KITAPLIK + kaynaklar(), tarih: () => TARIH,
    menu: () => `<h2>Menü</h2><p>Oyun her adımda kendiliğinden kaydedilir. Bir dönüm noktasını ayrıca saklarsanız giriş ekranından o ana dönebilirsiniz.</p><div class="menu-d">${dugme('kapat', 'Oyuna dön')}${dugme('kopya', 'Bu anı ayrıca sakla', { s: 'dugme ince' })}${dugme('indir', 'Kaydı dosyaya indir', { s: 'dugme ince' })}${dugme('dosyaSec', 'Dosyadan yükle', { s: 'dugme ince' })}${dugme('pencere', 'Nasıl oynanır?', { s: 'dugme ince', d: 'nasil' })}${dugme('pencere', 'Başarımlar', { s: 'dugme ince', d: 'basarim' })}${dugme('pencere', 'Dönem ansiklopedisi', { s: 'dugme ince', d: 'ansiklopedi' })}${dugme('pencere', 'En iyi oyunlar', { s: 'dugme ince', d: 'skor' })}${dugme('pencere', 'Buraya nasıl geldik?', { s: 'dugme ince', d: 'tarih' })}${dugme('pencere', 'Kitaplık ve kaynaklar', { s: 'dugme ince', d: 'kitaplik' })}${dugme('anaSayfa', 'Kaydet ve giriş ekranına dön', { s: 'dugme ince' })}</div>`,
    cekil: () => { const c = M.cekilme(S), h = S.hukumet; return `<h2>Ortaklıktan çekilinsin mi?</h2><p>${c.coguluk ? `${yaz(h.ad)} sizsiz de ${c.vekil} vekille çoğunlukta kalır. Muhalefete geçersiniz.` : `${yaz(h.ad)} ${c.vekil} vekile düşer ve çoğunluğunu yitirir. Kalanlar Meclisten yeniden güvenoyu ister, grubunuz ret verir. Alamazlarsa hükûmet düşer.`}</p><p>Bedeli: 1 hamle, ${M.CEKILME_GUCU} siyasi güç, ${P(h.basbakan).kisa} ile ilişkide ${-c.etki.il[h.basbakan]} puan düşüş, parti birliğinde ve oyda kayıp. ${M.CEKILME_ARASI} ay boyunca başka bir ortaklıktan ayrılamazsınız.</p>${etkiRozet(c.etki)}<div class="menu-d">${dugme('cekilOnay', 'Çekil')}${dugme('kapat', 'Vazgeç', { s: 'dugme ince' })}</div>`; },
    istifa: () => `<h2>İstifa edilsin mi?</h2><p>Hükûmet düşer ve yeni kabine kurulana kadar yasa çıkmaz. ${M.basbakanMi(S) ? 'Görev önce yeniden size verilir, iki ay içinde başka ortaklarla kabine kurabilirsiniz. ' : ''}Bırakılan ortaklarla ilişkiniz 6 puan düşer.</p><div class="menu-d">${dugme('istifaOnay', 'İstifa et')}${dugme('kapat', 'Vazgeç', { s: 'dugme ince' })}</div>`,
    sil: () => `<h2>Bu kayıt silinsin mi?</h2><p>Bu oyun geri getirilemez.</p><div class="menu-d">${dugme('silOnay', 'Kaydı sil', { d: veri })}${dugme('kapat', 'Vazgeç', { s: 'dugme ince' })}</div>`,
  }[tur]();
  pencere.innerHTML = `<div class="perde" data-e="perde"><div class="pen" role="dialog" aria-modal="true" tabindex="-1">${dugme('kapat', '×', { s: 'kapat', ek: ' aria-label="Kapat"' })}${ic}</div></div>`;
  $('.pen').focus();
}
const kaynaklar = () => `<h3>Harita ve seçim verisi</h3><p>İl sınırları © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap katkıcıları</a> (ODbL), bugünkü 81 il 1973'ün 67 iline birleştirilip sadeleştirildi. 1973'ün il sonuçları: YSK'nin 1950-1977 tabloları (<a href="https://tr.wikipedia.org/wiki/1973_T%C3%BCrkiye_genel_se%C3%A7imleri" target="_blank" rel="noopener">Vikipedi</a>) ve <a href="https://www.yenisafak.com/secim-1973/secim-sonuclari" target="_blank" rel="noopener">Yeni Şafak seçim arşivi</a>.</p><h3>Fotoğraflar</h3><p>${FOTO_ALBUM.join(', ')}: <a href="https://acikerisim.tbmm.gov.tr/items/030acf9a-7173-4b67-9c92-7c9547ebfd1f/full" target="_blank" rel="noopener">TBMM Albümü 1920-2010, 2. cilt</a>, çoğu 1973-1977 dönemi. Hakları ilgili kurumlara aittir.</p><p>Ötekiler aşağıda. Fotoğraflar küçültüldü ve siyah beyaza çevrildi.</p><ul class="kaynak">${FOTO_KAYNAK.map(k => `<li><b>${k.ad}</b>: ${yaz(k.yapan)}, ${k.yil}. <a href="${k.url}" target="_blank" rel="noopener">${k.lisans}</a></li>`).join('')}</ul><h4>Olay fotoğrafları</h4><ul class="kaynak">${Object.values(OLAY_FOTO).map(o => `<li><a href="${yaz(o.url)}" target="_blank" rel="noopener">${yaz(o.ne)}</a>: ${yaz(o.yapan)}, ${yaz(o.lisans)}</li>`).join('')}</ul>`;
function pencereKapat() { pencere.innerHTML = ''; sonOdak?.focus?.(); }
function bildir(m) { const d = document.createElement('div'); d.className = 'bildir'; d.setAttribute('role', 'status'); d.textContent = m; document.body.append(d); setTimeout(() => d.remove(), 2600); }

/* ---------- tıklamalar ---------- */
const E = {
  parti: d => { secim.parti = d; giris(); $('.secim-alani').scrollIntoView(); $('.secilen h2').focus({ preventScroll: true }); return 'sus'; },
  liderDon: () => { const p = secim.parti; secim.parti = null; giris(); const c = $(`.cekmece[data-p="${p}"]`), b = c.offsetParent ? c.firstElementChild : $(`.parti-kart[data-d="${p}"]`); c.open = true; b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); return 'sus'; },
  basla: d => { rehberYap('yeniOyun', !kayitlar().length); yuva = null; yuva = bosYuva(); S = M.yeniOyun(secim.parti, d); secim.parti = null; sekme = 'durum'; muzikBaslat(S.parti); },
  devam: d => { yuva = +d; S = yukle(yuva); if (!S) { giris(); return 'sus'; } M.kayitUyarla(S); muzikBaslat(S.parti); },
  silSor: d => { pencereAc('sil', d); return 'sus'; }, silOnay: d => { sil(d); pencereKapat(); giris(); return 'sus'; },
  kopya: () => { const ok = yuvayaYaz(bosYuva(), S); pencereKapat(); bildir(ok ? 'Oyunun şu anki hâli ayrı bir kayıt olarak saklandı.' : 'Tarayıcı kayda izin vermedi.'); return 'sus'; },
  yeni: () => { S = null; giris(); window.scrollTo(0, 0); return 'sus'; },
  anaSayfa: () => { kaydet(); pencereKapat(); S = null; giris(); window.scrollTo(0, 0); return 'sus'; },
  sekme: d => { sekme = d; return 'yerinde'; }, panel: () => { mobil = !mobil; },
  rehber: d => {
    rehberYap(d);
    if (d === 'ac') { pencereKapat(); mobil = false; return; }
    if (d !== 'kapat' && adim(rehberOku()) !== null) return 'yerinde';
  },
  indir: () => { dosyaIndir(); pencereKapat(); bildir('Kayıt dosyası indirildi.'); return 'sus'; },
  dosyaSec: () => { dosyaSec(); return 'sus'; },
  dosyaYaz: d => { dosyaKoy(d === 'ayri' ? YUVALAR.find(n => !doluMu(n)) : +d); return 'sus'; },
  pencere: d => { pencereAc(d); return 'sus'; }, madde: d => { if (MADDE[d]) pencereAc('madde', d); return 'sus'; }, kapat: () => { pencereKapat(); return 'sus'; },
  olay: d => { M.olaySec(S, +d); }, kartSec: d => { M.kartSec(S, +d); }, kart: d => { M.kartAc(S, d); },
  kartKapat: () => { M.kartKapat(S); }, kartAt: d => { M.kartKapat(S); M.kartAt(S, d); },
  cek: d => { M.kartCek(S, d); return 'yerinde'; }, danisman: d => { M.danismanAc(S, d); }, gorevIade: () => { M.gorevIade(S); },
  danismanSec: d => { const [a, i] = d.split('|'); M.danismanSec(S, a, +i); },
  devamEt: () => { M.masayaDon(S); }, ayBitir: () => { mobil = false; M.ayBitir(S); },
  kurma: () => { M.kurmaBaslat(S); }, kUye: d => { M.kurmaUye(S, d); return 'yerinde'; }, kBas: d => { M.kurmaBasbakan(S, d); return 'yerinde'; },
  kBak: d => { M.bakanlikCevir(S, d); return 'yerinde'; }, kMad: d => { M.maddeCevir(S, d); return 'yerinde'; },
  hMod: d => { haritaMod = d; return 'yerinde'; }, hIl: d => { if (!IL[d] || (S.ekran.tur === 'secim' && geceBitti !== geceAnahtar(S.sonSecim))) return 'sus'; ilSecili = d; return 'yerinde'; }, geceAtla: () => { geceBitti = geceAnahtar(S.sonSecim); haritaMod = 'simdi'; ilSecili = null; },
  kKonu: d => { if (GN.KONULAR[d]) S.genel.konu = d; return 'yerinde'; }, kMiting: d => { GN.mitingYap(S, d); return 'yerinde'; }, kGeri: d => { GN.mitingGeri(S, d); return 'yerinde'; }, kEk: () => { GN.ekMiting(S); return 'yerinde'; },
  kButce: d => { const [k, v] = d.split('|'); GN.butceDegis(S, k, +v); return 'yerinde'; }, kOrtak: d => { GN.ortakSec(S, d); return 'yerinde'; }, kOrtakIl: d => { GN.ortakIl(S, d); return 'yerinde'; },
  kRadyo: () => { if (!S.genel.radyo) RD.radyoAc(S, 'kampanya'); }, kBitir: () => { if (GN.kampanyaBitir(S)) { ilSecili = null; haritaMod = 'simdi'; M.masayaDon(S); } },
  rSec: d => { const [a, v] = d.split('|'); RD.parcaSec(S, a, v || null); return 'yerinde'; }, rYayin: () => { RD.yayinla(S); }, rKapat: () => { if (RD.radyoKapat(S) === 'masa') M.masayaDon(S); }, rVazgec: () => { if (S.radyo.donus === 'kampanya') { S.radyo = null; S.ekran = { tur: 'kampanya' }; } },
  gorus: d => { G.gorusmeAc(S, d); }, gKonu: d => { G.konuSec(S, d); return 'yerinde'; }, gSoyle: d => { G.soyle(S, d); return 'yerinde'; }, gorusKapat: () => { G.gorusmeKapat(S); },
  kuHamle: d => { KU.hamleYap(S, d); return 'yerinde'; }, kuOyla: () => { KU.delegeOyla(S); }, kuKapat: () => { if (KU.kurultayKapat(S) === 'devam') M.masayaDon(S); },
  kulis: d => { kulisYap(S, d); return 'yerinde'; }, ayar: d => { const [a, v] = d.split('|'); ayarDegis(S, a, +v); return 'yerinde'; },
  adaOran: d => { K.oranDegis(S, +d); return 'yerinde'; }, adaDuzen: d => { K.duzenSec(S, d); return 'yerinde'; }, adaTaviz: d => { K.tavizCevir(S, d); return 'yerinde'; },
  yHafta: d => { Y.haftaDegis(S, d, 1); return 'yerinde'; }, yGeri: d => { Y.haftaDegis(S, d, -1); return 'yerinde'; }, yEk: () => { Y.ekHafta(S); return 'yerinde'; },
  ySoylem: d => { Y.soylemSec(S, d); return 'yerinde'; }, yIttifak: d => { Y.ittifakSec(S, d); return 'yerinde'; }, ySandik: () => { Y.sandikAc(S, M.API); },
  adaTeklif: () => { K.teklifEt(S, M.API); },
  kTeklif: () => { const r = M.kurmaTeklif(S); if (!r.kabul) { bildir(`${r.red.map(p => P(p).kisa).join(' ve ')} teklifi reddetti.`); if (S.eylem < 1) { S.kurma = null; M.masayaDon(S); } else return 'yerinde'; } },
  vazgec: () => { S.kurma = null; M.masayaDon(S); }, yasalar: () => { S.ekran = { tur: 'yasalar' }; }, teklif: d => { M.yasaTeklif(S, d); },
  ikna: d => { M.iknaEt(S, d); return 'yerinde'; }, iknaGeri: d => { M.iknaGeriAl(S, d); return 'yerinde'; },
  oyla: () => { S.oylama.baslik = M.oneriBasligi(S); M.oyla(S); }, oylamaVazgec: () => { M.oylamaVazgec(S); },
  secimDevam: () => { M.secimSonrasi(S); }, istifa: () => { pencereAc('istifa'); return 'sus'; },
  cekil: () => { pencereAc('cekil'); return 'sus'; },
  cekilOnay: () => { pencereKapat(); mobil = false; M.ortakliktanCekil(S); },
  istifaOnay: () => { pencereKapat(); M.haber(S, `${S.hukumet.ad} istifa etti.`, 'kotu'); for (const p of M.ortaklar(S)) M.iliskiDegis(S, S.parti, p, -6); M.hukumetDussun(S, 'istifa'); M.masayaDon(S); },
  kopyala: () => { const t = `Güvenoyu 1973-1977: ${P(S.parti).kisa} ile "${SONLAR[S.son.id].ad}" sonuna ulaştım. Dönem karnem ${S.son.puan}/100. ${location.origin + location.pathname}`; navigator.clipboard?.writeText(t).then(() => bildir('Sonuç panoya kopyalandı.'), () => bildir('Kopyalanamadı.')); return 'sus'; },
};
document.addEventListener('change', ev => { const d = ev.target.dataset?.deg; if (!S || !d || !E[d] || !ev.target.value) return; const o = E[d](ev.target.value); if (o !== 'sus') { ciz(false); $('.il-sec select')?.focus({ preventScroll: true }); } });
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-e]'); if (!b || b.disabled) return;
  const { e, d } = b.dataset;
  if (e === 'perde') { if (ev.target === b) pencereKapat(); return; }
  const r = E[e]?.(d); if (r === 'sus') return;
  basarimKontrol(); kaydet();
  const y = window.scrollY, acikCevap = [...document.querySelectorAll('.cevap')].map(x => x.open);
  ciz(r !== 'yerinde');
  if (r === 'yerinde') { window.scrollTo(0, y); document.querySelectorAll('.cevap').forEach((x, i) => { x.open = acikCevap[i]; }); $(`[data-e="${e}"]${d ? `[data-d="${CSS.escape(d)}"]` : ''}`)?.focus({ preventScroll: true }); }
});
// Aynı oyun başka sekmede ilerlerse bu sekme de ona uyar; eski hâl yeninin üstüne yazılmaz
addEventListener('storage', ev => { if (!S || ev.key !== KAYIT + yuva || !ev.newValue) return; const k = yukle(yuva); if (k) { S = k; ciz(false); } });
document.addEventListener('keydown', ev => {
  if (!pencere.firstChild) return;
  if (ev.key === 'Escape') return pencereKapat();
  if (ev.key === 'Tab') { const l = [...pencere.querySelectorAll('button,a[href]')], i = l.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { ev.preventDefault(); l.at(-1).focus(); } else if (!ev.shiftKey && i === l.length - 1) { ev.preventDefault(); l[0].focus(); } }
});
// Açılan çekmece ekranda kalsın; bir önceki kapanınca sayfa kayabiliyor
document.addEventListener('toggle', ev => {
  const c = ev.target;
  if (c.classList?.contains('ozet')) { try { localStorage.setItem(OZET_KAPALI, c.open ? '0' : '1'); } catch { /* */ } return; } if (!c.classList?.contains('cekmece') || !c.open) return;
  document.querySelectorAll('.cekmece[open]').forEach(x => { if (x !== c) x.open = false; });
  c.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}, true);
giris();
