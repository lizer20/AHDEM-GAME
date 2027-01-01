import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../oyun/js/motor.js';
import { CIZGILER, PARTI_EK, OZEL, SAG, PARTI_OLAYLARI } from '../oyun/js/partiye.js';
import { SIRA, HIZIPLER, PARTILER, OYNANIR, ISTEK, BAKANLIKLAR } from '../oyun/js/partiler.js';
import { YASALAR, YASA } from '../oyun/js/yasalar.js';
import { OLAYLAR } from '../oyun/js/olaylar.js';
import { KARTLAR } from '../oyun/js/kartlar.js';
import { SONLAR, FOTO } from '../oyun/js/metinler.js';
import { OLAY_FOTO } from '../oyun/js/olayfoto.js';
import { existsSync } from 'node:fs';
import { botOyna } from './denge.js';
import * as K from '../oyun/js/kibris.js';
import * as Y from '../oyun/js/yerel.js';
import * as B from '../oyun/js/baski.js';
import { OLAY } from '../oyun/js/olaylar.js';
import { GRUPLAR } from '../oyun/js/partiler.js';

const top = o => Object.values(o).reduce((a, b) => a + b, 0);
test('1973 Meclisi 450 üyedir', () => {
  assert.equal(SIRA.reduce((a, p) => a + PARTILER[p].sandalye, 0), 450);
  for (const p in HIZIPLER) assert.equal(HIZIPLER[p].reduce((a, h) => a + h.sandalye, 0), PARTILER[p].sandalye);
});
test('Başlangıç oy oranları 1973 sonuçlarına uyar', () => {
  const o = M.oyOrani(M.yeniOyun('CHP', 'normal', 1));
  for (const p of SIRA) assert.ok(Math.abs(o[p] - PARTILER[p].oy) < .6, `${p}: ${o[p]}`);
});
test('Takvim doğru işler', () => { assert.equal(M.tarihYaz(0), 'Ekim 1973'); assert.equal(M.tarihYaz(9), 'Temmuz 1974'); assert.equal(M.tarihYaz(44), 'Haziran 1977'); });
test('Seçim sistemi 450 sandalye dağıtır, millî bakiye küçüklere yarar', () => {
  const oy = Object.fromEntries(SIRA.map(p => [p, PARTILER[p].oy])), a = M.sandalyeDagit(oy, false), b = M.sandalyeDagit(oy, true);
  assert.equal(top(a), 450); assert.equal(top(b), 450); assert.ok(b.MHP > a.MHP && b.CHP < a.CHP);
});
test('Gensoru 226 ister, güvenoyu basit çoğunluk', () => {
  for (let i = 0; i < 40; i++) {
    const S = M.yeniOyun('AP', 'normal', i); S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: 'CHP', uyeler: ['CHP', 'MSP'], sadakat: { CHP: 40, MSP: 5 + i } };
    M.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'oyuncu' }); const r = M.oyla(S);
    assert.equal(r.gecti, r.evet >= 226); assert.equal(S.hukumet.tur === 'kurulu', !r.gecti); assert.equal(r.evet + r.hayir + r.cekimser + r.yok, 450);
  }
});
test('CHP-MSP koalisyonu makul teklifle kurulabilir, boş teklifle kurulamaz', () => {
  const S = M.yeniOyun('CHP', 'normal', 5); S.bosluk = 3; M.kurmaBaslat(S); M.kurmaUye(S, 'MSP');
  assert.equal(M.kabulPuani(S, S.kurma, 'MSP').kabul, false);
  for (const id of ['imamhatip', 'agirsanayi', 'ahlak']) M.maddeCevir(S, id);
  assert.equal(M.kabulPuani(S, S.kurma, 'MSP').kabul, false, 'bakanlık vermeden yetmemeli');
  for (const b of ISTEK.MSP) S.kurma.bakanlik[b] = 'MSP';
  S.kaynak = 3;
  assert.equal(M.kabulPuani(S, S.kurma, 'MSP').kabul, true, JSON.stringify(M.kabulPuani(S, S.kurma, 'MSP')));
  assert.equal(M.kurmaTeklif(S).kabul, true); assert.equal(S.oylama.tur, 'guven');
});
test('Husumet hükûmeti engeller, iyi ilişki kolaylaştırır', () => {
  const S = M.yeniOyun('AP', 'normal', 3); M.gorevDevret(S); M.kurmaBaslat(S); M.kurmaUye(S, 'DP');
  assert.equal(M.kabulPuani(S, S.kurma, 'DP').engel, 'AP');
  for (const b of BAKANLIKLAR) S.kurma.bakanlik[b.id] = 'DP'; assert.equal(M.kabulPuani(S, S.kurma, 'DP').kabul, false, 'taviz husumeti silmez');
  const once = M.kabulPuani(S, S.kurma, 'DP').toplam; M.iliskiDegis(S, 'AP', 'DP', 40); const x = M.kabulPuani(S, S.kurma, 'DP');
  assert.equal(x.engel, undefined); assert.ok(x.toplam > once + 35);
  M.kurmaUye(S, 'MSP'); const a = M.kabulPuani(S, S.kurma, 'MSP').toplam; M.iliskiDegis(S, 'DP', 'MSP', -40); assert.ok(M.kabulPuani(S, S.kurma, 'MSP').toplam < a - 20); assert.equal(M.kabulPuani(S, S.kurma, 'MSP').engel, 'DP');
});
test('İstifa eden başbakan yeniden görev alır, düşürülen almaz', () => {
  for (const [sebep, beklenen] of [['istifa', 'CHP'], [undefined, 'AP']]) {
    const S = M.yeniOyun('CHP', 'normal', 3); S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: 'CHP', uyeler: ['CHP', 'MSP'], sadakat: { MSP: 50 } };
    M.hukumetDussun(S, sebep); assert.equal(S.gorev.parti, beklenen);
  }
});
test('Görev önce birinci partiye verilir, AP ilk ay kendi kabinesini kuramaz', () => {
  const S = M.yeniOyun('AP', 'normal', 2); assert.equal(S.gorev.parti, 'CHP'); assert.equal(M.gorevBende(S), false);
  M.kurmaBaslat(S); assert.deepEqual(S.kurma.uyeler, ['CHP', 'AP']); assert.equal(S.kurma.basbakan, 'CHP');
  M.kurmaBasbakan(S, 'AP'); M.kurmaUye(S, 'CHP'); assert.equal(S.kurma.basbakan, 'CHP'); assert.ok(S.kurma.uyeler.includes('CHP'));
  M.gorevDevret(S); assert.equal(S.gorev.parti, 'AP'); M.kurmaBaslat(S); assert.deepEqual(S.kurma.uyeler, ['AP']);
  M.gorevDevret(S); assert.equal(S.gorev.parti, 'CHP');
});
test('Süre dolunca görev sıradaki partiye geçer, hükûmet kurulunca biter', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); S.kuyruk = []; S.ekran = { tur: 'masa' };
  for (let i = 0; i < M.GOREV_SURESI; i++) M.ayBitir(S);
  assert.equal(S.gorev.parti, 'AP');
});
test('Eski kayıt yeni kurallara taşınır', () => { const S = M.yeniOyun('CHP', 'normal', 4); delete S.gorev; delete S.arasi; delete S.kapali; delete S.kopus; for (const p of ['HYP', 'YUP']) { delete S.sandalye[p]; delete S.iliski[p]; for (const k in S.oy) delete S.oy[k][p]; } S.bloklar = S.bloklar.filter(b => !['HYP', 'YUP'].includes(b.parti)); S.kaynak = 15; S.ekran = { tur: 'masa' }; S.kuyruk = []; M.kayitUyarla(S); assert.equal(S.gorev.parti, 'CHP'); assert.equal(S.kaynak, 12); for (let i = 0; i < 6; i++) { S.ekran = { tur: 'masa' }; M.ayBitir(S); } assert.ok(Number.isFinite(top(M.oyOrani(S)))); assert.equal(top(S.sandalye), 450); });
test('Partisinden ayrı oy verenler sayılır, tahmin rastgeleliği bozmaz', () => {
  let donen = 0, top = 0, icinde = 0; const n = 200;
  for (let i = 0; i < n; i++) {
    const S = M.yeniOyun('CHP', 'normal', i); M.oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: { ad: 'x', basbakan: 'CHP', uyeler: ['CHP', 'MSP'], bakanlik: {}, protokol: [], sadakat: { MSP: 50 } } });
    const once = JSON.stringify(S), t = M.oylamaTahmini(S); assert.equal(JSON.stringify(S), once);
    const r = M.oyla(S); top += r.firarTop; donen += r.belirledi; icinde += r.evet >= t.alt && r.evet <= t.ust;
  }
  assert.ok(top / n > 25, 'firar ' + top / n); assert.ok(donen > 0, 'hiç belirleyici olmadı'); assert.ok(icinde / n > .72, 'aralık ' + icinde / n);
  console.log('firar ort', top / n, 'belirleyici', donen / n, 'aralıkta', icinde / n);
});
test('Blok koparsa yeni parti doğar, birleşince kapanır, sandalye toplamı korunur', () => {
  const S = M.yeniOyun('CHP', 'normal', 4), t = () => { assert.equal(top(S.sandalye), 450); assert.equal(S.bloklar.reduce((a, b) => a + b.n, 0), 450); assert.ok(Math.abs(top(M.oyOrani(S)) - 100) < .01); };
  assert.equal(M.blokKop(S, 'AP', 15).tur, 'yeni'); t(); assert.equal(S.sandalye.YUP, 15); assert.ok(!S.kapali.YUP); assert.ok(M.oyOrani(S).YUP > .8);
  S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: 'CHP', uyeler: ['CHP', 'YUP'], sadakat: { YUP: 50 }, bakanlik: { tarim: 'YUP' } };
  M.birles(S, 'YUP', 'DP'); t(); assert.equal(S.sandalye.DP, 60); assert.ok(S.kapali.YUP); assert.deepEqual(S.hukumet.uyeler, ['CHP']); assert.equal(S.hukumet.bakanlik.tarim, 'CHP');
  M.secimYap(S); assert.equal(S.sandalye.YUP, 0); assert.equal(S.sandalye.HYP, 0); t();
});
test('Kalabalık grubu ikna etmek daha pahalıdır ve geri alınınca iade edilir', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); S.kaynak = 5; M.oylamaBaslat(S, { tur: 'gensoru', sahibi: 'oyuncu' });
  const id = S.bloklar.find(b => b.parti === 'AP').id; M.iknaEt(S, id); assert.equal(S.kaynak, 2); M.iknaGeriAl(S, id); assert.equal(S.kaynak, 5);
});
test('İçerik tutarlı', () => {
  for (const l of [OLAYLAR, KARTLAR, YASALAR]) assert.equal(new Set(l.map(x => x.id)).size, l.length);
  for (const p in OYNANIR) for (const id of OYNANIR[p].program) assert.ok(YASA[id]);
  const b = new Set(BAKANLIKLAR.map(x => x.id)); for (const p in ISTEK) for (const id of ISTEK[p]) assert.ok(b.has(id));
  for (const p of ['CHP', 'AP', 'MSP', 'DP', 'CGP', 'MHP', 'TBP']) assert.ok(FOTO[PARTILER[p].lider], p);
  for (const u of Object.values(FOTO)) assert.ok(existsSync(new URL('../oyun/img/' + u, import.meta.url)));
});
test('Her olayda parasız kalınca da seçilebilir bir seçenek vardır', () => {
  for (const p of Object.keys(OYNANIR)) for (const ik of [true, false]) {
    const S = M.yeniOyun(p, 'normal', 3); S.kaynak = 0; const u = ik ? [p, 'CGP'] : ['DP', 'CGP'];
    S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: u[0], uyeler: u, sadakat: { CGP: 50, DP: 50 } }; S.bayrak = { hareket: { tur: 'yeni', ana: 'AP', hedef: 'YUP', n: 9 }, kanat: S.bloklar.find(b => b.parti === p).id, kacan: 'CGP', tasari: 'af', aday: S.hukumet, ortaklik: { uyeler: ['DP', p], basbakan: 'DP', bakanlik: {}, protokol: [] } };
    for (const o of OLAYLAR.filter(o => ik || o.secenek || o.muhalefet)) assert.ok(M.secenekler(S, o).some(x => !x.engel), `${o.id} ${p} ${ik}`);
  }
});
test('Kayıt ve yükleme aynı oyunu sürdürür', () => {
  const S = M.yeniOyun('CHP', 'normal', 9); M.olaySec(S, 0); M.masayaDon(S); const K = JSON.parse(JSON.stringify(S));
  M.ayBitir(S); M.ayBitir(K); assert.deepEqual(JSON.parse(JSON.stringify(S)), JSON.parse(JSON.stringify(K)));
});
test('180 oyun boyunca durum bozulmaz ve oyun biter', () => {
  const denetle = S => {
    assert.equal(top(S.sandalye), 450); assert.equal(S.bloklar.reduce((a, b) => a + b.n, 0), 450); assert.ok(S.bloklar.every(b => b.n >= 0));
    for (const k of ['enf', 'buy', 'dov', 'ger', 'ord', 'dem', 'kaynak']) assert.ok(Number.isFinite(S[k]), k);
    assert.ok(S.kaynak >= 0 && S.eylem >= 0); assert.ok(Math.abs(top(M.oyOrani(S)) - 100) < .01);
  };
  for (const p of Object.keys(OYNANIR)) for (const z of ['kolay', 'normal', 'zor']) for (let i = 0; i < 12; i++) { const S = botOyna(p, z, i * 101 + 1, i % 2 === 0, denetle); assert.ok(SONLAR[S.son.id]); assert.ok(S.son.puan >= 0 && S.son.puan <= 100); }
});

test('muhalefet devlet yetkisi kullanamaz', () => {
  const DEVLET = ['but', 'dov', 'dovA', 'enf', 'buy', 'isz', 'ambargo', 'kitlik', 'kibris', 'ortak'];
  for (const p of Object.keys(OYNANIR)) {
    const S = M.yeniOyun(p, 'normal', 3); S.kuyruk = []; S.el = [];
    assert.ok(!M.iktidarda(S));
    assert.deepEqual(M.desteler(S).map(d => d.id), ['parti', 'muhalefet', 'dismuh']);
    for (const k of KARTLAR.filter(k => k.deste === 'dis' || k.deste === 'hukumet')) assert.ok(!M.kartUygun(S, k), k.id);
    for (const k of KARTLAR.filter(k => k.deste === 'dismuh')) for (const x of k.secenek) for (const e of DEVLET) assert.ok(!(e in x.etki), `${k.id}: ${e}`);
    for (const d of M.danismanlar(S)) { assert.ok(d.eylemler.length, d.id); for (const x of d.eylemler) for (const e of DEVLET) assert.ok(!(e in x.etki), `${d.id}: ${e}`); }
    S.hukumet = { tur: 'kurulu', ad: 'Deneme', uyeler: [p], basbakan: p, sadakat: {}, bakanlik: {}, program: [] };
    assert.deepEqual(M.desteler(S).map(d => d.id), ['parti', 'hukumet', 'dis']);
    for (const d of M.danismanlar(S)) assert.ok(d.eylemler.length && !d.eylemler.some(x => x.muhalefet), d.id);
  }
});

test('muhalefetin olay seçenekleri devlet kasasına dokunmaz', () => {
  const S = M.yeniOyun('MSP', 'normal', 3), DEVLET = ['but', 'dov', 'dovA', 'enf', 'buy', 'isz', 'ambargo', 'kitlik', 'kibris', 'petrol'];
  for (const o of OLAYLAR.filter(o => o.muhalefet)) for (const x of typeof o.muhalefet === 'function' ? o.muhalefet(S) : o.muhalefet) for (const e of DEVLET) assert.ok(!(e in (x.etki || {})), `${o.id}: ${x.ad}: ${e}`);
  // iki tarafın ortak seçeneklerinde de devlet etkisi varsa olay yalnızca iktidara çıkmalı
  for (const o of OLAYLAR.filter(o => Array.isArray(o.secenek) && !['zafer_secimi', 'gensoru_geldi'].includes(o.id))) for (const x of o.secenek) for (const e of DEVLET) assert.ok(!(e in (x.etki || {})), `${o.id}: ${x.ad}: ${e}`);
});

test('erken seçimden sonra görev yeni birinci partinindir', () => {
  for (const kurulu of [true, false]) {
    const S = M.yeniOyun('AP', 'normal', 7); S.ay = 12; S.kuyruk = [];
    for (const k in S.oy) S.oy[k].AP = 300;
    if (kurulu) S.hukumet = { tur: 'kurulu', ad: 'Deneme', uyeler: ['AP', 'MSP'], basbakan: 'AP', sadakat: { MSP: 60 }, bakanlik: {}, protokol: [], ay: 5 };
    else assert.equal(S.gorev.parti, 'CHP');
    M.secimYap(S);
    assert.equal(S.gorev.parti, 'AP'); assert.ok(S.sandalye.AP > 225);
  }
});

test('olay fotoğrafları var olan olaylara ve dosyalara bağlı', () => {
  for (const [id, o] of Object.entries(OLAY_FOTO)) {
    assert.ok(OLAYLAR.some(x => x.id === id), id); assert.ok(o.ne && o.yapan && o.url && o.lisans, id);
    assert.ok(existsSync(new URL('../oyun/img/olay/' + o.dosya, import.meta.url)), o.dosya);
  }
});

test('ekranda görünen etki, uygulanan etkiyle aynıdır', () => {
  const kur = p => { const S = M.yeniOyun(p, 'normal', 4), o = p === 'MSP' ? 'CHP' : 'MSP'; S.hukumet = { tur: 'kurulu', ad: 'Deneme', uyeler: [p, o], basbakan: p, sadakat: { [o]: 50 }, bakanlik: {}, protokol: [], ay: 0 }; Object.assign(S, { dov: 2000, ger: 50, ord: 50, dem: 50, abd: 50, ssc: 50, aet: 50, yun: 50, enf: 30, but: -3, isz: 9, buy: 3 }); S.bloklar.forEach(b => { b.sadakat = 50; }); for (const g in S.grup) S.grup[g] = 50; return [S, o]; };
  const liste = (t, S) => [typeof t.secenek === 'function' && ['sendika', 'odalar', 'dernek', 'kuskun', 'acik_mektup', 'kanat_kopuyor'].includes(t.id) ? (S.bayrak.kanat = S.bayrak.mektup = M.oyuncuHizipleri(S)[1].id, t.secenek(S)) : t.secenek, t.iktidar];
  for (const p of Object.keys(OYNANIR)) for (const t of [...OLAYLAR, ...KARTLAR]) for (const l of liste(t, kur(p)[0])) if (Array.isArray(l)) for (const x of l) {
    const [S, o] = kur(p), g = M.gorunenEtki(S, x.etki, x.yon), once = structuredClone(S), yer = `${p} ${t.id}: ${x.ad}`;
    M.etkiUygula(S, x.etki, x.yon);
    for (const k of ['enf', 'buy', 'isz', 'dov', 'dovA', 'but', 'ger', 'ord', 'dem', 'abd', 'ssc', 'aet', 'yun']) assert.equal(Math.sign(+(S[k] - once[k]).toFixed(6)), Math.sign(g[k] || 0), `${yer}: ${k}`);
    for (const k in S.grup) assert.equal(Math.sign(+(S.grup[k] - once.grup[k]).toFixed(6)), Math.sign(g.grup[k] || 0), `${yer}: grup ${k}`);
    const gv = S.hukumet.sadakat[o] - 50; if (Math.abs(gv) >= 1) assert.equal(Math.sign(gv), Math.sign(g.ortaklar[o] || 0), `${yer}: ortak`);
    const h = M.oyuncuHizipleri(S), n = h.reduce((a, b) => a + b.n, 0), mer = h.reduce((a, b) => a + (b.sadakat - 50) * b.n, 0) / n; if (Math.abs(mer) >= 1) assert.equal(Math.sign(mer), Math.sign(g.mer), `${yer}: birlik ${mer} ${g.mer}`);
  }
});

const YENI = ['bogaz_koprusu', 'af_catlagi', 'mc_guvenoyu', 'demirel_yumruk', 'ambargo_gevsedi', 'trabzonspor', 'odtu_rektor', 'taksim_mektup'];
test('yeni tarihî olaylar üç partide, iktidarda ve muhalefette metin ve seçenek üretir', () => {
  for (const p of ['CHP', 'AP', 'MSP']) for (const u of [[p, 'CGP'], ['AP', 'MSP'], ['CHP', 'MSP'], ['AP', 'CGP'], []]) {
    const S = M.yeniOyun(p, 'normal', 3); S.ambargo = 1;
    if (u.length) S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: u[0], uyeler: [...new Set(u)], sadakat: { CGP: 50, MSP: 50 } };
    for (const id of YENI) {
      const o = OLAYLAR.find(x => x.id === id), yaz = x => typeof x === 'function' ? x(S) : x, yer = `${id} ${p} ${u}`;
      for (const m of [yaz(o.ad), yaz(o.metin)]) assert.ok(m && !/undefined|null|\[object/.test(m), `${yer}: ${m}`);
      const l = M.secenekler(S, o); assert.ok(l.length >= 2 && l.length <= 6, yer); assert.ok(l.every(x => x.ad && x.sonuc), yer);
      for (let i = 0; i < l.length; i++) { const K = structuredClone(S); K.ekran = { tur: 'olay', id }; K.kaynak = 5; assert.ok(M.olaySec(K, i), yer); }
    }
  }
});
test('köprü açılışta, Taksim uyarısı seçimden hemen önce gelir', () => {
  const S = M.yeniOyun('CHP', 'normal', 3); assert.deepEqual([S.ekran.id, ...S.kuyruk], ['secim_sonucu', 'bogaz_koprusu', 'gorev_verildi']);
  S.ay = M.SON_AY - 1; S.kuyruk = []; M.ayBitir(S); assert.deepEqual([S.ekran.id, ...S.kuyruk], ['genel_kampanya', 'ersun', 'taksim_mektup', 'genel_secim']); // 1 Haziran'daki emeklilik son aya eklendi
});

const ayGecir = (S, n, her) => { for (let i = 0; i < n; i++) { S.kuyruk = []; S.ekran = { tur: 'masa' }; her?.(S); M.ayBitir(S); } return S; };
const sagliklilik = S => { assert.equal(top(S.sandalye), 450); assert.equal(S.bloklar.reduce((a, b) => a + b.n, 0), 450); assert.ok(S.bloklar.every(b => b.n >= 0)); assert.ok(Math.abs(top(M.oyOrani(S)) - 100) < .01); };

test('her kanadın gözettiği grup ya da kesim vardır', () => {
  for (const p in HIZIPLER) for (const h of HIZIPLER[p]) { assert.ok(h.bag.grup.length && h.bag.kesim.length, h.ad); for (const g of h.bag.grup) assert.ok(GRUPLAR[g], g); }
});
test('İhmal grup güvenini düşürür, ilgi yükseltir', () => {
  const S = M.yeniOyun('CHP', 'normal', 4), once = { ...S.grup };
  ayGecir(S, 3); assert.equal(S.grup.disk, once.disk, 'ilk üç ay sabır');
  ayGecir(S, 9); assert.ok(S.grup.disk < once.disk - 8, 'disk ' + S.grup.disk);
  const d = S.grup.disk, t = S.grup.tusiad; M.etkiUygula(S, { grup: { disk: 18, tusiad: -7 } });
  assert.ok(S.grup.disk > d + 8); assert.ok(S.grup.tusiad < t); assert.equal(S.grupIlgi.disk, S.ay);
});
test('Halka dönük etkiler ve siyasi yön grupları da oynatır', () => {
  const S = M.yeniOyun('CHP', 'normal', 4), g = { ...S.grup };
  M.etkiUygula(S, { oy: { isci: 2 } }, [-1, -1]);
  assert.ok(S.grup.disk > g.disk && S.grup.turkis > g.turkis); assert.ok(S.grup.tusiad < g.tusiad);
  assert.ok(M.gorunenEtki(S, { oy: { koylu: -2 } }).grup.ziraat < 0);
});
test('Kopan grup oy götürür, eylem olayı çıkarır ve huzursuzluğu artırır', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); S.grup.disk = 5; const oy = S.oy.isci.CHP; B.baskiIslet(S);
  assert.ok(S.oy.isci.CHP < oy); assert.ok(S.huzursuz > 0); assert.ok(B.huzursuzNedenleri(S).some(x => x.metin === 'DİSK kopma noktasında'));
  assert.ok(S.gunluk.some(x => x.metin.startsWith('DİSK')));
  const q = []; B.baskiOlaylari(S, q); assert.deepEqual(q, ['eylem_disk']);
});
test('Huzursuzluk basamak basamak sonuç doğurur: mektup, istifa, kanat kopması, dağılma', () => {
  let S = M.yeniOyun('CHP', 'normal', 4), q = []; S.huzursuz = 45; B.baskiOlaylari(S, q); assert.deepEqual(q, ['acik_mektup']);
  S = M.yeniOyun('CHP', 'normal', 4); S.ay = 10; const n = S.sandalye.CHP, oy = M.oyOrani(S).CHP;
  for (let i = 0; i < 6; i++) { S.huzursuz = 68; B.baskiIslet(S); }
  assert.ok(S.sandalye.CHP < n, 'istifa olmalı'); assert.ok(M.oyOrani(S).CHP < oy); assert.equal(S.ayrilik.istifa, 10); sagliklilik(S);
  q = []; S.bayrak.giden = { n: 2, hedef: 'BGS' }; S.huzursuz = 57; B.baskiOlaylari(S, q); assert.deepEqual(q, ['rozet_birakan']); assert.ok(OLAY.rozet_birakan.ad(S).startsWith('2 vekil'));
  S = M.yeniOyun('CHP', 'normal', 4); q = [];
  for (let i = 0; i < 6 && !q.includes('kanat_kopuyor'); i++) { q = []; S.huzursuz = 75; B.baskiOlaylari(S, q); }
  assert.deepEqual(q, ['kanat_kopuyor']);
  S.ekran = { tur: 'olay', id: 'kanat_kopuyor' }; const once = S.sandalye.CHP; M.olaySec(S, 2); assert.ok(S.sandalye.CHP < once - 10); assert.equal(S.ayrilik.sayi, 1); sagliklilik(S);
  S = M.yeniOyun('CHP', 'normal', 4); S.huzursuz = 92; S.dayanilmaz = 3; q = []; B.baskiOlaylari(S, q); assert.deepEqual(q, ['cozulme']);
  S.ekran = { tur: 'olay', id: 'cozulme' }; const v = S.sandalye.CHP; M.olaySec(S, 2); assert.ok(S.sandalye.CHP < v - 20); sagliklilik(S);
});
test('Kanada istediği verilince bedeli görünür ve uygulanır', () => {
  const S = M.yeniOyun('CHP', 'normal', 4), b = M.oyuncuHizipleri(S)[1]; S.grup.disk = 25; S.bayrak.kanat = b.id;
  const x = M.secenekler(S, OLAY.kanat_kopuyor)[0]; assert.match(x.ad, /DİSK/); assert.ok(x.etki.grup.disk > 0 && x.etki.grup.tusiad < 0 && x.etki.kay < 0);
});
test('Dayanılmaz huzursuzlukta siyasi güç gelmez, parti 10 vekilin altına inmez', () => {
  const S = M.yeniOyun('MSP', 'zor', 4); S.kaynak = 5; S.huzursuz = 95; for (const g in S.grup) S.grup[g] = 0;
  ayGecir(S, 1); assert.equal(S.kaynak, 5);
  ayGecir(S, 30, S => { S.huzursuz = 100; }); assert.ok(S.sandalye.MSP >= B.altSinir(S), 'MSP ' + S.sandalye.MSP); sagliklilik(S);
});
test('İlgilenen oyuncu huzursuzluğu geri çevirebilir', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); for (const g in S.grup) S.grup[g] = 15; S.huzursuz = 75;
  ayGecir(S, 12, S => { for (const g in S.grup) { S.grup[g] = 65; S.grupIlgi[g] = S.ay; } });
  assert.ok(S.huzursuz < 35, 'huzursuz ' + S.huzursuz);
});
test('Baskı grubu alanları olmayan eski kayıt uyarlanır', () => {
  const S = M.yeniOyun('AP', 'normal', 4); for (const k of ['grup', 'grupTaban', 'grupIlgi', 'grupOnce', 'grupEgilim', 'grupKopuk', 'taban', 'huzursuz', 'dayanilmaz', 'ayrilik']) delete S[k];
  S.ay = 20; S.kuyruk = []; S.ekran = { tur: 'masa' }; M.kayitUyarla(S);
  assert.equal(S.huzursuz, 0); assert.equal(S.grupIlgi.disk, 20); assert.equal(S.taban.koylu, S.oy.koylu.AP);
  ayGecir(S, 3); sagliklilik(S);
});

/* ---- üç başarısız görevlendirme: erken seçim oylaması ---- */
const bosalt = S => { S.kuyruk = []; S.ekran = { tur: 'masa' }; };
const ucDeneme = (p = 'CHP', ay = 10) => { const S = M.yeniOyun(p, 'normal', 5); S.ay = ay; bosalt(S); for (let i = 0; i < 3; i++) M.gorevDevret(S); M.siradaki(S); return S; };
const reddet = S => { for (const b of S.bloklar) S.oylama.ikna[b.id] = 0; S.oylama.hava = Object.fromEntries(SIRA.map(p => [p, -200])); S.oylama.tutum = 'hayir'; return M.oyla(S); };
const kabulEttir = S => { S.oylama.hava = Object.fromEntries(SIRA.map(p => [p, 200])); S.oylama.tutum = 'evet'; return M.oyla(S); };

test('üç başarısız görevlendirme erken seçim oylamasını açar, görev dağıtımı durur', () => {
  for (const p of Object.keys(OYNANIR)) {
    const S = M.yeniOyun(p, 'normal', 5); bosalt(S);
    M.gorevDevret(S); M.gorevDevret(S); assert.equal(S.basarisiz, 2); assert.ok(S.gorev);
    M.gorevDevret(S); assert.equal(S.basarisiz, 3); assert.equal(S.gorev, null); assert.equal(M.gorevBende(S), false); assert.equal(M.kurmaBaslat(S), false);
    M.gorevDevret(S); assert.equal(S.basarisiz, 3, 'görev yokken sayılmaz');
    M.siradaki(S); assert.deepEqual(S.ekran, { tur: 'olay', id: 'erken_secim' });
    M.olaySec(S, 0); assert.equal(S.oylama.tur, 'erken'); assert.equal(S.ekran.tur, 'oylama'); assert.equal(M.oneriBasligi(S), 'Erken seçim önergesi');
    assert.ok(M.oylamaTahmini(S).ihtimal >= 0); assert.ok(!S.kuyruk.includes('gorev_verildi') || !S.gorev);
  }
});
test('Süre dolması, iade ve güvenoyu reddi birer kez sayılır; güvenoyu sıfırlar', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); bosalt(S);
  for (let i = 0; i < M.GOREV_SURESI; i++) M.ayBitir(S);
  assert.equal(S.basarisiz, 1); assert.equal(S.gorev.parti, 'AP');
  M.gorevDevret(S); bosalt(S); assert.equal(S.gorev.parti, 'CHP'); S.basarisiz = 0;
  assert.equal(M.gorevIade(S), true); assert.equal(S.basarisiz, 1);
  const kabine = { tur: 'aday', ad: 'x', basbakan: S.gorev.parti, uyeler: [S.gorev.parti], bakanlik: {}, protokol: [], sadakat: {} };
  M.oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: kabine }); S.bloklar.forEach(b => { if (b.parti !== kabine.basbakan) S.oylama.ikna[b.id] = -20; });
  assert.equal(M.oyla(S).gecti, false); assert.equal(S.basarisiz, 2);
  M.oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: { ...kabine, basbakan: S.gorev.parti, uyeler: [S.gorev.parti] } }); S.bloklar.forEach(b => S.oylama.ikna[b.id] = 20);
  assert.equal(M.oyla(S).gecti, true); assert.equal(S.basarisiz, 0); assert.equal(S.erkenRet, 0);
});
test('Güvenoyu reddi üçüncü başarısızlıksa önce oylama sonucu, sonra erken seçim olayı gelir', () => {
  const S = M.yeniOyun('AP', 'normal', 6); bosalt(S); S.ay = 8; M.gorevDevret(S); M.gorevDevret(S); bosalt(S);
  M.oylamaBaslat(S, { tur: 'guven', sahibi: 'oyuncu', hukumet: { tur: 'aday', ad: 'x', basbakan: S.gorev.parti, uyeler: [S.gorev.parti], bakanlik: {}, protokol: [], sadakat: {} } });
  S.bloklar.forEach(b => S.oylama.ikna[b.id] = -20); M.oyla(S); assert.equal(S.ekran.tur, 'oylamaSonuc');
  M.masayaDon(S); assert.equal(S.ekran.id, 'erken_secim');
});
test('Erken seçim kabul edilirse sonuç ekranından sonra seçim yapılır ve sayaç sıfırlanır', () => {
  for (const p of ['CHP', 'MSP']) {
    const S = ucDeneme(p); M.olaySec(S, 0); assert.equal(kabulEttir(S).gecti, true);
    assert.equal(S.ekran.tur, 'oylamaSonuc'); assert.equal(S.secim, 0);
    const K = JSON.parse(JSON.stringify(S)); M.kayitUyarla(K);
    for (const x of [S, K]) { M.masayaDon(x); assert.equal(x.secim, 1); assert.equal(x.ekran.tur, 'secim'); assert.equal(x.basarisiz, 0); assert.equal(x.askida, null); assert.ok(x.gorev); assert.equal(top(x.sandalye), 450); }
    M.secimSonrasi(S); assert.equal(S.ekran.id, 'gorev_verildi');
  }
});
test('Ret sonrası görev sıradakine geçer, sabır azalır, sonraki oylamada kabul kolaylaşır', () => {
  const S = ucDeneme('MSP'), siradaki = S.askida.parti, once = { ger: S.ger, ord: S.ord, dem: S.dem };
  M.olaySec(S, 1); const ilk = structuredClone(S.oylama); const r = reddet(S);
  assert.equal(r.gecti, false); assert.equal(S.basarisiz, 1); assert.equal(S.erkenRet, 1); assert.equal(S.gorev.parti, siradaki); assert.equal(S.askida, null);
  assert.ok(S.ger > once.ger && S.ord < once.ord && S.dem < once.dem);
  const evet = x => S.bloklar.filter(b => b.parti !== 'MSP').reduce((a, b) => a + b.n * M.blokTahmini(S, b, x).evet, 0);
  const sonra = evet(ilk); S.erkenRet = 0; assert.ok(sonra > evet(ilk) + 5, 'ret, kabul eğilimini artırmalı');
  M.masayaDon(S); assert.equal(S.ekran.id, 'gorev_verildi'); M.olaySec(S, 0); M.masayaDon(S);
  M.gorevDevret(S); assert.equal(S.basarisiz, 2); assert.ok(S.gorev); M.gorevDevret(S); assert.equal(S.gorev, null);
  M.siradaki(S); assert.equal(S.ekran.id, 'erken_secim');
});
test('42. aydan sonra erken seçim oylanmaz, görev dönmeye devam eder', () => {
  for (const ay of [42, 43]) { const S = ucDeneme('CHP', ay); assert.ok(S.gorev); assert.equal(S.askida, null); assert.equal(S.ekran.id, 'gorev_verildi'); M.gorevDevret(S); assert.ok(S.gorev); }
  assert.ok(ucDeneme('CHP', 41).askida);
});
test('Üçüncü başarısızlık olay seçeneğindeki iadeyle de, ay bitiminde de oylamaya götürür', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); bosalt(S); S.basarisiz = 2; S.ekran = { tur: 'olay', id: 'gorev_verildi' };
  M.olaySec(S, M.secenekler(S, OLAYLAR.find(o => o.id === 'gorev_verildi')).findIndex(x => x.ad.startsWith('Görevi iade'))); assert.equal(S.gorev, null); assert.equal(S.ekran.tur, 'sonuc');
  M.masayaDon(S); assert.equal(S.ekran.id, 'erken_secim');
  const T = M.yeniOyun('CHP', 'normal', 4); bosalt(T); T.basarisiz = 2; T.gorev.kalan = 1; M.ayBitir(T);
  let n = 0; while (T.ekran.id !== 'erken_secim') { assert.ok(n++ < 10, JSON.stringify(T.ekran)); if (T.ekran.tur === 'olay') M.olaySec(T, 0); if (T.ekran.tur === 'oylama') M.oyla(T); M.masayaDon(T); }
});
test('Eski kayıt sayaçlarla ve kaldırılan olaysız açılır; oylama beklerken kayıt korunur', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); delete S.basarisiz; delete S.erkenRet; delete S.askida; S.kuyruk = ['kriz_secim']; S.ekran = { tur: 'olay', id: 'kriz_secim' };
  M.kayitUyarla(S); assert.equal(S.basarisiz, 0); assert.equal(S.erkenRet, 0); assert.equal(S.askida, null); assert.equal(S.ekran.tur, 'masa'); assert.ok(!S.kuyruk.includes('kriz_secim'));
  const A = JSON.parse(JSON.stringify(ucDeneme('AP'))); M.kayitUyarla(A); assert.equal(A.gorev, null); assert.ok(A.askida); assert.equal(A.ekran.id, 'erken_secim');
});

test('Görevli parti oyuncuyu ortaklığa çağırır: kabul, pazarlık ve ret çalışır', () => {
  let S; for (let i = 0; i < 60; i++) { S = M.yeniOyun('MSP', 'normal', i); if (S.bayrak.ortaklik = M.ortaklikTeklifi(S)) break; }
  assert.ok(S.bayrak.ortaklik, 'MSP hiç teklif almadı'); assert.notEqual(S.gorev.parti, 'MSP');
  const k = S.bayrak.ortaklik; assert.equal(k.basbakan, S.gorev.parti); assert.ok(k.uyeler.includes('MSP')); assert.ok(Object.values(k.bakanlik).includes('MSP'));
  S.kuyruk = ['ortaklik_teklifi']; M.siradaki(S); assert.equal(S.ekran.id, 'ortaklik_teklifi');
  const o = OLAYLAR.find(x => x.id === 'ortaklik_teklifi'); for (const m of [o.ad(S), o.metin(S), ...M.secenekler(S, o).map(x => x.not)]) assert.ok(typeof m === 'string' && !/undefined|null/.test(m), m);
  const A = structuredClone(S), B2 = structuredClone(S), C = structuredClone(S);
  M.olaySec(A, 0); assert.equal(A.ekran.tur, 'oylama'); A.bloklar.forEach(b => A.oylama.ikna[b.id] = 20); M.oyla(A); assert.ok(M.iktidarda(A)); assert.equal(A.hukumet.basbakan, k.basbakan);
  M.olaySec(B2, 1); assert.equal(B2.ekran.tur, 'kurma'); assert.deepEqual(B2.kurma.uyeler, k.uyeler); M.kurmaTeklif(B2);
  const once = C.iliski[k.basbakan]; M.olaySec(C, 2); assert.equal(C.ekran.tur, 'sonuc'); assert.ok(C.iliski[k.basbakan] < once); M.masayaDon(C); assert.equal(C.bayrak.ortaklik, null);
});
test('Çağrı her görevlendirmede en çok bir kez gelir, görev sizdeyken gelmez', () => {
  const C = M.yeniOyun('CHP', 'normal', 3); assert.equal(C.gorev.parti, 'CHP'); assert.equal(M.ortaklikTeklifi(C), null);
  let gelen = 0; for (let i = 0; i < 40; i++) { const S = M.yeniOyun('MSP', 'normal', i); S.gorev.kalan = 99; let n = 0; const g = S.gorev.parti; for (let a = 0; a < 6; a++) { S.kuyruk = []; S.ekran = { tur: 'masa' }; M.ayBitir(S); if (S.gorev?.parti !== g) break; if ([S.ekran.id, ...S.kuyruk].includes('ortaklik_teklifi')) n++; } assert.ok(n <= 1); gelen += n; }
  assert.ok(gelen > 0);
});

const KALAN = ['aym_af', 'yumurtalik', 'irmak', 'ege_ordusu', 'aselsan', 'niksar', 'cigli', 'metal_grevi', 'ersun'];
test('kalan dokuz tarihî olay üç partide, iktidarda ve muhalefette metin ve seçenek üretir', () => {
  for (const p of ['CHP', 'AP', 'MSP']) for (const u of [[p, 'CGP'], ['AP', 'MSP'], ['CHP', 'MSP'], ['AP', 'CGP'], []]) {
    const S = M.yeniOyun(p, 'normal', 3); S.ambargo = 1;
    if (u.length) S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: u[0], uyeler: [...new Set(u)], sadakat: { CGP: 50, MSP: 50 } };
    for (const id of KALAN) {
      const o = OLAY[id], yaz = x => typeof x === 'function' ? x(S) : x, yer = `${id} ${p} ${u}`;
      for (const m of [yaz(o.ad), yaz(o.metin), yaz(o.ust)]) assert.ok(m && !/undefined|null|\[object|\u2014/.test(m), `${yer}: ${m}`);
      const l = M.secenekler(S, o); assert.ok(l.length >= 2 && l.length <= 6, yer); assert.ok(l.every(x => x.ad && x.sonuc), yer);
      for (let i = 0; i < l.length; i++) { const K = structuredClone(S); K.ekran = { tur: 'olay', id }; K.kaynak = 5; assert.ok(M.olaySec(K, i), yer); }
    }
  }
});
test('Irmak hükûmeti yalnızca hükûmet yokken gelir ve adı günceller', () => {
  const S = M.yeniOyun('CHP', 'normal', 3); S.kuyruk = ['irmak']; M.siradaki(S);
  assert.equal(S.ekran.id, 'irmak'); assert.match(S.hukumet.ad, /Irmak/);
  const K = M.yeniOyun('CHP', 'normal', 3); K.hukumet = { ...K.hukumet, tur: 'kurulu', basbakan: 'AP', uyeler: ['AP'], sadakat: { AP: 60 } }; K.kuyruk = ['irmak']; M.siradaki(K);
  assert.notEqual(K.ekran.id, 'irmak'); assert.ok(!OLAY.irmak.kosul(K));
});
test('dokuz olay doğru ayda uygun olur ve bir aya üçten fazla tarihî olay yığılmaz', () => {
  const ay = Object.fromEntries(KALAN.map(id => [id, OLAY[id].ay]));
  assert.deepEqual(ay, { aym_af: 9, yumurtalik: 11, irmak: 13, ege_ordusu: 21, aselsan: 25, niksar: 42, cigli: 43, metal_grevi: 43, ersun: undefined });
  for (let t = 0; t < 40; t++) {
    const S = M.yeniOyun(Object.keys(OYNANIR)[t % 6], 'normal', t * 31 + 1); let n = 0; const say = {};
    while (!S.bitti && n++ < 600) {
      if (S.ekran.tur === 'olay') { const o = OLAY[S.ekran.id]; if (o.ay !== undefined) say[S.ay] = (say[S.ay] || 0) + 1; M.olaySec(S, M.secenekler(S, o).findIndex(x => !x.engel)); }
      else if (S.ekran.tur === 'oylama') M.oyla(S);
      else if (S.ekran.tur === 'secim') M.secimSonrasi(S);
      else if (S.ekran.tur === 'konferans') K.teklifEt(S, M.API);
      else if (S.ekran.tur === 'yerel') Y.sandikAc(S, M.API);
      else if (S.ekran.tur === 'masa') M.ayBitir(S);
      else M.masayaDon(S);
    }
    assert.ok(Object.values(say).every(v => v <= 3), JSON.stringify(say));
  }
});

const ortakKur = (basbakan, uyeler, p = 'MSP') => { const S = M.yeniOyun(p, 'normal', 5); bosalt(S); S.kaynak = 6; S.gorev = null; S.hukumet = { tur: 'kurulu', ad: 'Ecevit hükûmeti', basbakan, uyeler, bakanlik: { adalet: p }, protokol: [], sadakat: Object.fromEntries(uyeler.filter(x => x !== p).map(x => [x, 60])), ay: 0 }; return S; };
test('Küçük ortak çekilir: bedel ödenir, çoğunluk sürerse hükûmet sizsiz devam eder, tekrarlanamaz', () => {
  const S = ortakKur('CHP', ['CHP', 'DP', 'MSP']); S.sandalye.CHP = 230; S.sandalye.AP -= 45; S.sandalye.DP += 0;
  const c = M.cekilme(S), once = { kaynak: S.kaynak, eylem: S.eylem, il: S.iliski.CHP, oy: M.oyOrani(S).MSP, birlik: M.partiBirligi(S) };
  assert.ok(c.coguluk); assert.equal(M.ortakliktanCekil(S), true);
  assert.ok(!M.iktidarda(S) && M.hukumetVar(S)); assert.equal(S.hukumet.bakanlik.adalet, 'CHP'); assert.equal(S.kaynak, once.kaynak - M.CEKILME_GUCU); assert.equal(S.eylem, once.eylem - 1);
  assert.ok(S.iliski.CHP < once.il && M.oyOrani(S).MSP < once.oy && M.partiBirligi(S) < once.birlik); assert.equal(S.bekle.cekilme, M.CEKILME_ARASI);
  S.hukumet.uyeler.push('MSP'); S.ekran = { tur: 'masa' }; assert.match(M.cekilme(S).engel, /beklemelisiniz/); assert.equal(M.ortakliktanCekil(S), false);
});
test('Çekilme çoğunluğu düşürürse kalan hükûmet güvenoyu ister; reddedilirse düşer', () => {
  const S = ortakKur('CHP', ['CHP', 'MSP']); assert.equal(M.cekilme(S).coguluk, false); assert.ok(M.ortakliktanCekil(S));
  assert.equal(S.oylama.tur, 'guven'); assert.equal(S.oylama.tutum, 'hayir'); assert.ok(!M.hukumetVar(S)); assert.ok(S.gorev); assert.notEqual(S.gorev.parti, 'CHP');
  S.bloklar.forEach(b => { if (b.parti !== 'CHP') S.oylama.ikna[b.id] = 20; }); assert.equal(M.oyla(S).gecti, false); assert.ok(!M.hukumetVar(S));
  M.masayaDon(S); assert.equal(S.ekran.id, 'gorev_verildi');
});
test('Başbakan ya da muhalefet çekilemez; güç yetmezse kapalıdır', () => {
  assert.equal(M.cekilme(ortakKur('MSP', ['MSP', 'CHP'])), null); assert.equal(M.cekilme(M.yeniOyun('MSP', 'normal', 1)), null);
  const S = ortakKur('CHP', ['CHP', 'MSP']); S.kaynak = 1; assert.match(M.cekilme(S).engel, /siyasi güç/); assert.equal(M.ortakliktanCekil(S), false);
});

test('Ay sonu özeti eski ve yeni değeri nedeniyle yazar, eski kayıt da açılır', () => {
  const S = M.yeniOyun('CHP', 'normal', 5); assert.equal(S.ozet, null); bosalt(S);
  S.petrol = 1; S.dov = 1500; const dov = Math.round(S.dov); M.ayBitir(S);
  assert.equal(S.ozet.ay, S.ay); const d = S.ozet.satirlar.find(x => x.ad === 'dov'); assert.ok(d, JSON.stringify(S.ozet)); assert.equal(d.eski, dov); assert.equal(d.yeni, Math.round(S.dov)); assert.match(d.neden, /petrol/);
  for (const x of S.ozet.satirlar) assert.ok(x.neden && x.eski !== undefined && !/undefined|NaN/.test(x.neden));
  delete S.ozet; M.kayitUyarla(S); assert.equal(S.ozet, null); bosalt(S); M.ayBitir(S); assert.ok(S.ozet);
  for (let i = 0; i < 30 && !S.bitti; i++) { bosalt(S); M.ayBitir(S); for (const x of S.ozet.satirlar) assert.ok(Number.isFinite(x.eski) && Number.isFinite(x.yeni) && x.neden); }
});

test('Rehber yalnızca ilk oyunda başlar, en çok beş ipucu sürer, kapanır ve yeniden açılır', async () => {
  const { IPUCLARI, rehberDurumu: r, adim } = await import('../oyun/js/rehber.js');
  assert.ok(IPUCLARI.length <= 5); assert.ok(IPUCLARI.every(x => x.every(m => m && !m.includes('\u2014'))));
  assert.equal(r(null, 'yeniOyun', true), '0'); assert.equal(r(null, 'yeniOyun', false), 'kapali'); assert.equal(r('2', 'yeniOyun', true), 'kapali'); assert.equal(r('kapali', 'yeniOyun', true), 'kapali');
  let v = '0'; for (let i = 0; i < IPUCLARI.length; i++) v = r(v, 'ileri'); assert.equal(v, 'kapali'); assert.equal(r(v, 'ileri'), 'kapali');
  assert.equal(r('3', 'geri'), '2'); assert.equal(r('0', 'geri'), '0'); assert.equal(r('3', 'kapat'), 'kapali'); assert.equal(r('kapali', 'ac'), '0');
  assert.equal(adim('bozuk'), null); assert.equal(adim('9'), null);
});

test('Her oynanır partinin ölçülebilir 3-4 hedefi vardır ve motor durumundan hesaplanır', async () => {
  const { HEDEFLER, hedefSonuclari } = await import('../oyun/js/hedefler.js');
  for (const p in OYNANIR) {
    assert.ok(HEDEFLER[p].length >= 3 && HEDEFLER[p].length <= 4, p);
    const S = M.yeniOyun(p, 'normal', 2);
    for (const h of hedefSonuclari(S)) assert.ok(h.ad && h.durum && !/undefined|NaN/.test(h.durum) && !h.ad.includes('\u2014'), h.ad);
    assert.ok(hedefSonuclari(S).filter(h => h.tamam).length <= 2, 'baştan bedava hedef çok olmamalı: ' + p);
    for (const y of YASALAR) S.yasalar[y.id] = { ay: 1, sahibi: p }; for (const g in S.grup) S.grup[g] = 80; S.karne.basbakanAy = 30; S.karne.iktidarAy = 30; S.sandalye[p] = 260; S.sonSecim = { final: true, oy: { CHP: 45 } };
    assert.ok(hedefSonuclari(S).every(h => h.tamam), p);
  }
});

const depoKur = (ilk = {}) => ({ d: { ...ilk }, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); } });
test('Hedefler puanı en çok iki puan oynatır ve son ekranına yazılır', () => {
  const kur = () => { const S = M.yeniOyun('CHP', 'normal', 3); return S; };
  const A = kur(), B = kur(); M.bitir(A, 'secim');
  B.yasalar = {}; B.grup.disk = 10; M.bitir(B, 'secim');
  assert.equal(A.son.hedefler.length, 4); assert.equal(A.son.puan - B.son.puan, 1, 'bir hedef farkı bir puan');
});
test('En iyi oyunlar: on kayıt, sıralı, aynı bitiş iki kez yazılmaz, bozuk ve kapalı depo çökertmez', async () => {
  const { skorOku, skorKaydet, SKOR_ANAHTARI } = await import('../oyun/js/skorlar.js');
  const depo = depoKur();
  const S = botOyna('CHP', 'normal', 11, true);
  assert.equal(skorKaydet(depo, S, 1000), true); assert.equal(skorKaydet(depo, S, 2000), false); assert.equal(skorOku(depo).length, 1);
  assert.equal(skorKaydet(depo, structuredClone(S), 3000), false, 'kopya kayıt da aynı bitiştir');
  for (let i = 0; i < 14; i++) { const K = structuredClone(S); K.tohum = i + 1; K.son.puan = 20 + i; skorKaydet(depo, K, 4000 + i); }
  const l = skorOku(depo); assert.equal(l.length, 10); assert.deepEqual(l.map(x => x.puan), [...l.map(x => x.puan)].sort((a, b) => b - a));
  for (const bozuk of ['{', 'null', '5', '"x"', '[null,1,{"puan":"<img>"}]']) { const d = depoKur({ [SKOR_ANAHTARI]: bozuk }); assert.deepEqual(skorOku(d), []); assert.equal(skorKaydet(d, S, 1), true); }
  const kapali = { getItem() { throw new Error('kapalı'); }, setItem() { throw new Error('kapalı'); } };
  assert.deepEqual(skorOku(kapali), []); assert.equal(skorKaydet(kapali, S, 1), false);
  assert.equal(skorKaydet(depoKur(), M.yeniOyun('AP', 'normal', 1), 1), false, 'bitmemiş oyun yazılmaz');
});

const { dosyaOku, dosyaAdi, DOSYA_SINIRI } = await import('../oyun/js/dosya.js');
test('Kayıt dosyası: oyunun her hâli aynen geri yüklenir', () => {
  const gorulen = new Set(); let n = 0;
  for (const [p, z, t, usta] of [['CHP', 'normal', 4, true], ['AP', 'zor', 5, false], ['MSP', 'kolay', 6, true], ['CHP', 'zor', 7, false]]) {
    const son = botOyna(p, z, t, usta, S => {
      gorulen.add(S.ekran.tur);
      if (++n % 7 && !['kurma', 'oylama', 'oylamaSonuc', 'secim', 'kart', 'danisman'].includes(S.ekran.tur)) return;
      const metin = JSON.stringify({ ...S, kayitZamani: 1 }), r = dosyaOku(metin);
      assert.ok(r.S, `${p} ${S.ay} ${S.ekran.tur}: ${r.hata}`); assert.equal(JSON.stringify(r.S), metin);
    });
    assert.ok(dosyaOku(JSON.stringify(son)).S, 'bitmiş oyun');
  }
  assert.ok(gorulen.size >= 6, [...gorulen].join());
  assert.equal(dosyaAdi(M.yeniOyun('AP', 'normal', 1)), 'guvenoyu-AP-1973-10.json');
});
test('Kayıt dosyası: hiçbir metin alanından kod sokulamaz', () => {
  let S; botOyna('CHP', 'normal', 4, true, x => { if (x.ay === 20 && !S) S = structuredClone(x); });
  S.ekran = { tur: 'sonuc', baslik: 'a', metin: 'b', etki: {} };
  const yollar = []; const gez = (o, yol) => { if (typeof o === 'string') yollar.push(yol); else if (o && typeof o === 'object') for (const k in o) gez(o[k], [...yol, k]); };
  gez(S, []); assert.ok(yollar.length > 50);
  const koy = (yol, deger) => { const k = structuredClone(S); yol.slice(0, -1).reduce((o, a) => o[a], k)[yol.at(-1)] = deger; return JSON.stringify(k); };
  for (const yol of yollar) assert.ok(dosyaOku(koy(yol, '<img src=x onerror=alert(1)>')).hata, yol.join('.'));
  for (const yol of yollar) if (!['metin', 'aciklama', 'haber', 'neden', 'durum', 'baslik'].includes(yol.at(-1))) assert.ok(dosyaOku(koy(yol, '" autofocus onfocus="alert(1)')).hata, yol.join('.'));
  for (const yol of [['eylem'], ['kaynak'], ['enf'], ['sandalye', 'CHP'], ['karne', 'iktidarAy']]) assert.ok(dosyaOku(koy(yol, '<b>')).hata && dosyaOku(koy(yol, '5')).hata, yol.join('.'));
  assert.ok(dosyaOku(koy(['gorulen', '"><img'], true)).hata, 'anahtar adı');
});
test('Kayıt dosyası: bozuk, büyük ya da yabancı dosya Türkçe uyarıyla reddedilir', () => {
  const S = M.yeniOyun('CHP', 'normal', 1), d = o => dosyaOku(JSON.stringify({ ...S, ...o }));
  for (const x of ['', '   ', '{', 'null', '[]', '"x"', '{}', '{"__proto__":{"a":1}}', 'x'.repeat(DOSYA_SINIRI + 1)]) { const r = dosyaOku(x); assert.ok(r.hata && !r.S, x.slice(0, 20)); }
  assert.match(d({ surum: 99 }).hata, /sürüm/); assert.match(dosyaOku(' '.repeat(5) + 'x'.repeat(DOSYA_SINIRI)).hata, /büyük/);
  for (const o of [{ parti: 'XX' }, { zorluk: 'x' }, { ay: -1 }, { ay: 999 }, { sandalye: null }, { oy: [] }, { kuyruk: ['yok'] }, { el: ['yok'] }, { ekran: { tur: 'olay', id: 'yok' } }, { ekran: { tur: 'x' } }, { bloklar: [null] }, { gunluk: [1] }, { hukumet: { uyeler: ['XX'] } }, { bitti: true }])
    assert.ok(d(o).hata, JSON.stringify(o));
  const eksik = structuredClone(S); delete eksik.ozet; delete eksik.kopus; assert.ok(dosyaOku(JSON.stringify(eksik)).S, 'eski kayıt da yüklenir');
  assert.equal(({}).a, undefined);
});

test('Yayın kopyasında bütün kod ve stil adresleri aynı sürümü taşır, dosyalar yerindedir', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), yol = await import('node:path'), { surumle } = await import('../araclar/surum.mjs');
  const kok = new URL('../oyun/', import.meta.url).pathname, d = fs.mkdtempSync(yol.join(os.tmpdir(), 'oyun-'));
  try {
    for (const a of ['index.html', 'oyun.css', 'js']) fs.cpSync(kok + a, yol.join(d, a), { recursive: true });
    const v = surumle(d), html = fs.readFileSync(yol.join(d, 'index.html'), 'utf8'), js = fs.readdirSync(yol.join(d, 'js'));
    for (const f of js) assert.ok(html.includes(`rel="modulepreload" href="js/${f}?v=${v}"`), f);
    assert.ok(html.includes(`src="js/arayuz.js?v=${v}"`) && html.includes(`oyun.css?v=${v}`));
    for (const f of js) { const s = fs.readFileSync(yol.join(d, 'js', f), 'utf8'); assert.ok(!/from '\.\/[\w-]+\.js'/.test(s), f); for (const [, h] of s.matchAll(/from '\.\/([\w-]+\.js)\?v=/g)) assert.ok(js.includes(h), h); }
    const { FOTO } = await import('../oyun/js/metinler.js'), { OLAY_FOTO } = await import('../oyun/js/olayfoto.js');
    for (const f of Object.values(FOTO)) assert.ok(fs.existsSync(kok + 'img/' + f), f); for (const o of Object.values(OLAY_FOTO)) assert.ok(fs.existsSync(kok + 'img/olay/' + o.dosya), o.dosya);
    for (const [, u] of fs.readFileSync(kok + 'oyun.css', 'utf8').matchAll(/url\((font\/[^)]+)\)/g)) assert.ok(fs.existsSync(kok + u), u);
  } finally { fs.rmSync(d, { recursive: true }); }
});

const adaOyun = (tohum, hal = 'harekat1') => { const S = M.yeniOyun('CHP', 'normal', tohum); S.gorev = null; S.ay = 10; S.kaynak = 8; S.kuyruk = []; S.bayrak = {}; S.kibris = hal; S.hukumet = { tur: 'kurulu', ad: 'Deneme', uyeler: ['CHP', 'MSP'], basbakan: 'CHP', sadakat: { MSP: 60 }, bakanlik: {}, protokol: [], ay: 5 }; return S; };
const sec = (S, id, bas) => { assert.equal(S.ekran.id, id); const i = M.secenekler(S, OLAY[id]).findIndex(x => x.ad.startsWith(bas)); assert.ok(i >= 0, bas); assert.ok(M.olaySec(S, i), bas); };
test('Kıbrıs konferansı: ret üç yol açar, harekâtın sınırı seçilir, masaya güçlü dönülür', () => {
  let ret = 0, kabul = 0;
  for (let t = 0; t < 60; t++) {
    const S = adaOyun(t); S.kuyruk = ['kibris_ikinci']; M.siradaki(S); sec(S, 'kibris_ikinci', 'Cenevre'); assert.equal(S.ekran.tur, 'konferans');
    K.oranDegis(S, 500); assert.equal(S.ada.oran, 50); K.oranDegis(S, -500); assert.equal(S.ada.oran, 5); K.oranDegis(S, 29); K.tavizCevir(S, 'asker');
    const beklenen = K.anlasmaEtkisi(S), once = { ord: S.ord, abd: S.abd };
    if (K.teklifEt(S, M.API)) { kabul++; assert.equal(S.kibris, 'kanton'); assert.equal(K.pay(S), 34); assert.deepEqual(S.ekran.etki, beklenen); assert.ok(S.abd > once.abd); continue; }
    ret++; assert.equal(S.ekran.id, 'kibris_red'); const adlar = M.secenekler(S, OLAY.kibris_red).map(x => x.ad).join('|');
    for (const a of ['Harekâta devam', 'Pazarlığa dön', 'Yeter']) assert.ok(adlar.includes(a), a);
    assert.ok(!/ihtimal|%/.test(adlar));
    if (t % 3 === 0) { sec(S, 'kibris_red', 'Yeter'); assert.equal(S.kibris, 'harekat1'); assert.equal(K.pay(S), 7); M.masayaDon(S); assert.equal(S.ekran.tur, 'masa'); }
    else if (t % 3 === 1) { sec(S, 'kibris_red', 'Pazarlığa'); assert.equal(S.ekran.tur, 'konferans'); S.ada.oran = 50; }
    else {
      sec(S, 'kibris_red', 'Harekâta'); M.masayaDon(S); sec(S, 'kibris_harekat', 'Mağusa-Lefke'); assert.equal(S.kibris, 'harekat2'); assert.equal(K.pay(S), 36); M.masayaDon(S);
      sec(S, 'kibris_ateskes', 'İlerlemeyi'); assert.equal(K.pay(S), 42); M.masayaDon(S);
      assert.ok(!M.secenekler(S, OLAY.kibris_ateskes).some(x => x.ad.startsWith('İlerlemeyi'))); sec(S, 'kibris_ateskes', 'Ateşkes ilan et, masaya'); assert.equal(S.ekran.tur, 'konferans');
    }
  }
  assert.ok(ret > 35 && kabul > 0, `${ret}/${kabul}`);
});
test('Kıbrıs: güçlü el ve taviz işe yarar, teklif hakkı sınırlıdır, eski kayıt açılır', () => {
  const S = adaOyun(3); K.adaKur(S); const p = (o, d = 'federasyon', t = []) => K.kabulIhtimali(S, { oran: o, duzen: d, taviz: t });
  assert.ok(p(34) < .12); assert.ok(p(15) > p(25)); assert.ok(p(25, 'federasyon', ['donus']) > p(25)); const once = p(30); S.kibris = 'harekat2'; S.ada.elde = 36; assert.ok(p(30) > once); assert.ok(p(36) < .5);
  S.ada.tur = K.TUR_SINIRI; S.ekran = { tur: 'konferans' }; assert.equal(K.teklifEt(S, M.API), null);
  S.ekran = { tur: 'olay', id: 'kibris_red' }; assert.ok(M.secenekler(S, OLAY.kibris_red).find(x => x.ad.startsWith('Pazarlığa')).engel);
  const E = adaOyun(4, 'harekat2'); delete E.ada; M.kayitUyarla(E); assert.equal(E.ada, null); assert.equal(K.pay(E), 36);
  const T = adaOyun(5, 'harekat2'); T.ekran = { tur: 'konferans' }; assert.ok(dosyaOku(JSON.stringify(T)).hata); K.adaKur(T); assert.ok(dosyaOku(JSON.stringify(T)).S); T.ada.duzen = 'yok'; assert.ok(dosyaOku(JSON.stringify(T)).hata);
});
test('yalnız iktidara ait adımlar muhalefette açılmaz', () => {
  for (const id of OLAYLAR.filter(o => !o.secenek && !o.muhalefet).map(o => o.id)) { const S = adaOyun(2); K.adaKur(S); S.hukumet.uyeler = ['AP']; S.hukumet.basbakan = 'AP'; S.kuyruk = [id]; M.siradaki(S); assert.equal(S.ekran.tur, 'masa', id); }
});

test('Yerel seçim: kampanya, sonuç, etkiler ve kayıt', () => {
  const kur = (p, t) => { const S = M.yeniOyun(p, 'normal', t); S.kuyruk = ['yerel_hazirlik', 'yerel_secim']; S.ay = 2; M.siradaki(S); return S; };
  const ilk = kur('CHP', 1); Y.yerelKur(ilk); const gercek = { istanbul: 'CHP', ankara: 'CHP', izmir: 'CHP', bursa: 'AP', konya: 'DP', samsun: 'BGS', tokat: 'MSP', trabzon: 'CHP' };
  for (const id in gercek) assert.equal(Y.birinci(Y.nabiz(ilk, id, false)), gercek[id], id);
  for (const p of Object.keys(OYNANIR)) {
    let fark = 0, bos = 0;
    for (let t = 0; t < 40; t++) {
      const S = kur(p, t); M.olaySec(S, 2); assert.equal(S.yerel.yontem, 'isim'); M.masayaDon(S); M.olaySec(S, 0); assert.equal(S.ekran.tur, 'yerel'); if (p === 'MSP') Y.soylemSec(S, 'maneviyat'); assert.ok(dosyaOku(JSON.stringify(S)).S);
      const h = Y.haftaHakki(S), once = Y.nabiz(S, 'bursa')[p]; assert.ok(Y.haftaDegis(S, 'bursa', 1)); assert.ok(Y.nabiz(S, 'bursa')[p] > once); Y.haftaDegis(S, 'bursa', 1); Y.haftaDegis(S, 'bursa', 1); assert.ok(!Y.haftaDegis(S, 'bursa', 1)); assert.equal(Y.kalanHafta(S), h - 3);
      for (const id of p === 'MSP' ? ['erzurum', 'konya', 'kayseri'] : ['konya', 'samsun', 'trabzon']) Y.haftaDegis(S, id, 1);
      assert.equal(Y.kalanHafta(S), 0); assert.ok(!Y.haftaDegis(S, 'adana', 1)); const g = S.kaynak; assert.equal(Y.ekHafta(S), g >= 1);
      const r = Y.sandikAc(S, M.API); fark += r.fark; assert.equal(S.ekran.tur, 'yerelSonuc'); assert.equal(Y.sandikAc(S, M.API), null); assert.ok(dosyaOku(JSON.stringify(S)).S);
      for (const c of Y.SEHIRLER) assert.ok(Math.abs(top(r.sehir[c.id].oy) - 100) < .6);
      M.masayaDon(S); assert.equal(S.ekran.tur, 'masa');
      const B2 = kur(p, t); M.olaySec(B2, 0); M.masayaDon(B2); M.olaySec(B2, 1); assert.equal(B2.ekran.tur, 'yerelSonuc'); bos += B2.yerel.sonuc.fark;
    }
    assert.ok(fark > bos, `${p} ${fark} ${bos}`); console.log('yerel', p, 'kampanyalı', fark / 40, 'kampanyasız', bos / 40);
  }
  const E = M.yeniOyun('AP', 'normal', 2); delete E.yerel; assert.equal(M.kayitUyarla(E).yerel, null); assert.ok(dosyaOku(JSON.stringify(E)).S);
  E.ekran = { tur: 'yerelSonuc' }; assert.ok(dosyaOku(JSON.stringify(E)).hata);
});

test('Kıbrıs: teklif hakkı bitse de, yıllar sonra da harekâta devam edilebilir', () => {
  const S = adaOyun(3, 'harekat2'); S.ay = 24; S.ekran = { tur: 'kart', id: 'kibris' }; S.el = ['kibris']; K.adaKur(S); S.ada.tur = K.TUR_SINIRI; S.ekran = { tur: 'olay', id: 'kibris_red' };
  assert.ok(M.secenekler(S, OLAY.kibris_red).find(x => x.ad.startsWith('Pazarlığa')).engel);
  sec(S, 'kibris_red', 'Harekâta'); M.masayaDon(S); assert.deepEqual(K.hatlar(S).map(h => h.oran), [44, 50]); sec(S, 'kibris_harekat', 'Hattı güneye'); assert.equal(K.pay(S), 44); M.masayaDon(S);
  sec(S, 'kibris_ateskes', 'İlerlemeyi'); assert.equal(K.pay(S), 50); assert.ok(!K.ilerlenebilir(S)); M.masayaDon(S); sec(S, 'kibris_ateskes', 'Yeter'); M.masayaDon(S); assert.equal(S.ekran.tur, 'masa');
  const erken = adaOyun(3), gec = adaOyun(3); gec.ay = 24; const [a, b] = [K.hatlar(erken), K.hatlar(gec)].map(l => l.find(h => h.oran === 36).etki); assert.ok(b.huk < a.huk && b.abd < a.abd && b.dov < a.dov);
  const C = adaOyun(4, 'harekat2'); C.ay = 24; C.eylem = 2; C.el = ['kibris']; M.kartAc(C, 'kibris'); M.kartSec(C, M.secenekler(C, KARTLAR.find(k => k.id === 'kibris')).findIndex(x => x.ad.startsWith('Harekâtı yeniden'))); M.masayaDon(C); assert.equal(C.ekran.id, 'kibris_harekat');
});

test('Kıbrıs: harekât yalnızca ülke çökmüşken kaybedilebilir', () => {
  const dene = (t, hal) => { const S = Object.assign(adaOyun(t, 'harekat2'), hal); K.adaKur(S); S.ekran = { tur: 'olay', id: 'kibris_harekat' }; const ust = OLAY.kibris_harekat.metin(S); sec(S, 'kibris_harekat', 'Hattı güneye'); return [S, ust]; };
  let kayip = 0; const cok = { ger: 95, ord: 25, dov: 50 };
  for (let t = 0; t < 120; t++) {
    for (const hal of [{ ger: 50, ord: 60, dov: 1500 }, { ...cok, dov: 900 }, { ...cok, ord: 50 }, { ...cok, ger: 60 }]) { const [S, m] = dene(t, hal); assert.equal(K.pay(S), 44); assert.ok(!m.includes('kaybedilebilir')); }
    const [S, m] = dene(t, cok); assert.ok(m.includes('kaybedilebilir')); if (K.pay(S) === 44) continue;
    kayip++; assert.equal(K.pay(S), 22); assert.equal(S.ekran.baslik, 'Harekât başarısız oldu'); assert.ok(!K.ilerlenebilir(S)); assert.ok(!S.kuyruk.includes('kibris_ateskes')); M.masayaDon(S); assert.equal(S.ekran.tur, 'masa'); assert.ok(dosyaOku(JSON.stringify(S)).S);
    S.ay += 12; assert.ok(K.ilerlenebilir(S));
  }
  assert.ok(kayip > 20 && kayip < 65, String(kayip));
});

test('Ekonomi hükûmet partilerinden oy götürür: yüksek enflasyon ve ortaklar', () => {
  const e = (enf, kitlik = 0) => M.ekonomiEtkisi({ enf, buy: 5, kitlik });
  assert.equal(+e(17).toFixed(3), 0); assert.ok(e(10) > .1); assert.ok(Math.abs(e(30) + .325) < .001); assert.ok(e(45) < e(30) - .15 && e(60) < e(45) - .15); assert.equal(e(80), e(70)); assert.ok(e(30, 2) < e(30) - .5);
  const fark = enf => { const t = { CHP: 0, MSP: 0, CGP: 0 }; for (let i = 0; i < 60; i++) { const S = adaOyun(i); S.parti = 'AP'; S.hukumet.uyeler = ['CHP', 'MSP', 'CGP']; S.hukumet.sadakat = { MSP: 90, CGP: 90 }; Object.assign(S, { enf, buy: 3, dov: 1500, ger: 30 }); const a = M.oyOrani(S); M.ayBitir(S); const b = M.oyOrani(S); for (const p in t) t[p] += (b[p] - a[p]) / 60; } return t; };
  const iyi = fark(15), kotu = fark(50), d = p => kotu[p] - iyi[p]; console.log('ekonomi farkı', d('CHP').toFixed(2), d('MSP').toFixed(2), d('CGP').toFixed(2));
  assert.ok(d('MSP') < -.1 && d('CHP') < d('MSP') && d('CGP') < 0 && d('CGP') > d('MSP'));
});

test('Yan olaylar oyundan oyuna değişir, ana olaylar hep gelir', () => {
  const ANA = ['petrol_krizi', 'yerel_secim', 'inonu', 'kibris_darbe', 'lice', 'bir_mayis_77', 'hashas', 'secim_karari']; const a = new Set();
  for (let i = 0; i < 40; i++) { const S = M.yeniOyun('CHP', 'normal', i * 97 + 1); assert.deepEqual(M.yeniOyun('CHP', 'normal', i * 97 + 1).akis, S.akis); for (const id of [...S.akis.atla, ...S.akis.gec]) assert.ok(OLAY[id] && !ANA.includes(id), id); assert.ok(S.akis.atla.length < 40); a.add(S.akis.atla.join()); }
  assert.ok(a.size > 35);
  const E = M.yeniOyun('AP', 'normal', 1); delete E.akis; M.kayitUyarla(E); assert.deepEqual(E.akis, { atla: [], gec: [] });
});

test('Vekiller oyuncunun partisine gelince kutlama olayı çıkar, telgraf çekilmez', () => {
  let n = 0;
  for (let i = 0; i < 60; i++) for (const p of ['AP', 'CHP']) botOyna(p, 'normal', i * 17 + 3, false, S => { const e = S.ekran; if (e.tur !== 'olay') return; if (e.id === 'meclis_hareketi') assert.notEqual(S.bayrak.hareket.hedef, S.parti); if (e.id === 'vekil_katildi') { n++; assert.equal(S.bayrak.hareket.hedef, S.parti); assert.ok(!/undefined|NaN/.test(OLAY.vekil_katildi.metin(S))); } });
  assert.ok(n > 5, String(n));
  const S = M.yeniOyun('AP', 'normal', 3); S.bayrak.hareket = { tur: 'donus', ana: 'DP', hedef: 'AP', n: 22 }; S.ekran = { tur: 'olay', id: 'meclis_hareketi' }; M.kayitUyarla(S); assert.equal(S.ekran.id, 'vekil_katildi');
});
test('DP, CGP ve MHP baştan sona oynanır', () => {
  for (const p of ['DP', 'CGP', 'MHP']) { const S = M.yeniOyun(p, 'normal', 9); assert.ok(M.danismanlar(S).length >= 4); for (const d of M.danismanlar(S)) assert.ok(FOTO[d.ad], d.ad); assert.ok(M.oyuncuHizipleri(S).every(b => b.n > 0)); let ik = 0; for (let i = 0; i < 12; i++) { const B = botOyna(p, 'normal', i * 31 + 2); assert.ok(B.sandalye[p] >= 1); ik += B.karne.iktidarAy; } assert.ok(ik > 24, p + ik); }
});

test('Partiye özel içerik bütün partilerde tamdır ve karşılıksız değildir', () => {
  const DEVLET = ['but', 'dov', 'dovA', 'enf', 'buy', 'isz', 'ambargo', 'kitlik', 'kibris', 'petrol', 'ortak'], P = Object.keys(OYNANIR), hepsi = [];
  for (const p of P) {
    const S = M.yeniOyun(p, 'normal', 3); S.kaynak = 9; assert.ok(!/undefined/.test(OLAY.secim_sonucu.metin(S)), p);
    assert.ok(M.secenekler(S, KARTLAR.find(k => k.id === 'ideoloji')).length >= 5, p); hepsi.push(...CIZGILER[p]);
    for (const id in OZEL) { const t = id[0] === '@' ? KARTLAR.find(k => k.id === id.slice(1)) : OLAY[id]; assert.ok(t, id); const l = M.secenekler(S, t); assert.ok(OZEL[id][p], `${id} ${p}`); assert.equal(l.at(-1).ad, OZEL[id][p].ad); assert.equal(l.at(-1).ozel, p); hepsi.push(OZEL[id][p]); }
    assert.ok(PARTI_OLAYLARI.filter(o => o.p[0] === p).length >= 5);
  }
  for (const id in PARTI_EK) { const t = id[0] === '@' ? KARTLAR.find(k => k.id === id.slice(1)) : OLAY[id]; assert.ok(t, id); for (const [l, x] of PARTI_EK[id]) { assert.ok(l.every(p => OYNANIR[p])); if (x.yer === 'i' || t.deste === 'dis') assert.ok(x.sonuc); else hepsi.push(x);
    for (const p of l) { const S = M.yeniOyun(p, 'normal', 3); if (x.yer === 'i') S.hukumet = { tur: 'kurulu', ad: 'Deneme', uyeler: [p], basbakan: p, sadakat: {}, bakanlik: {}, protokol: [] }; assert.ok(M.secenekler(S, t).some(y => y.ad === x.ad && y.ozel === p), `${id} ${p}`); } } }
  for (const id in SAG) { assert.ok(OLAY[id], id); for (const x of SAG[id]) { assert.ok(x.yon[0] >= .4 || x.yon[1] >= .4, x.ad); hepsi.push(x); } }
  for (const o of PARTI_OLAYLARI) hepsi.push(...o.secenek);
  for (const x of hepsi) { assert.ok(x.ad && x.sonuc && !/—/.test(x.ad + x.sonuc)); for (const e of DEVLET) assert.ok(!(e in x.etki), `${x.ad}: ${e}`); }
  const gor = {}; for (const p of P) for (let i = 0; i < 8; i++) botOyna(p, 'normal', i * 53 + 2, true, S => { const o = S.ekran.tur === 'olay' && OLAY[S.ekran.id]; if (o?.p) { assert.equal(o.p[0], p); (gor[p] ??= new Set()).add(o.id); } });
  for (const p of P) assert.ok(gor[p].size >= 4, p + gor[p].size);
});

// ---------- Paket 1: başarımlar, liderlerin hafızası, zincir olaylar, ansiklopedi ----------
test('Başarımlar: kimlikler tek, hepsi her partide hatasız taranır, kazanılan bir daha gelmez', async () => {
  const { BASARIMLAR, BOLUMLER, basarimTara, kasaOku, kasaYaz } = await import('../oyun/js/basarimlar.js');
  assert.ok(BASARIMLAR.length >= 90); assert.equal(new Set(BASARIMLAR.map(x => x.id)).size, BASARIMLAR.length); assert.equal(new Set(BASARIMLAR.map(x => x.ad)).size, BASARIMLAR.length);
  for (const x of BASARIMLAR) { assert.ok(BOLUMLER[x.bolum], x.id); assert.ok([1, 2, 3].includes(x.derece)); assert.ok(x.ad && x.aciklama && !/[—<>]/.test(x.ad + x.aciklama), x.id); }
  for (const p of ['CHP', 'AP', 'MSP', 'DP', 'CGP', 'MHP']) { const S = M.yeniOyun(p, 'normal', 5); for (const x of BASARIMLAR) assert.equal(typeof !!x.tamam(S, {}), 'boolean', x.id); }
  const S = M.yeniOyun('CHP', 'normal', 5); S.sayac.gensoru = 1; const ilk = basarimTara(S, {}); assert.ok(ilk.length); assert.equal(basarimTara(S, {}).length, 0);
  const d = {}, depo = { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } };
  assert.equal(kasaYaz(depo, S, ilk, 1).length, ilk.length); assert.equal(kasaYaz(depo, S, ilk, 2).length, 0); assert.equal(Object.keys(kasaOku(depo)).length, ilk.length);
});
test('Hafıza: kırgınlık pazarlıkta görünür, zamanla silinir, gönül alınca azalır', async () => {
  const H = await import('../oyun/js/hafiza.js'); const S = M.yeniOyun('CHP', 'normal', 5); const k = { uyeler: ['CHP', 'MSP'], basbakan: 'CHP', bakanlik: {}, protokol: [] };
  H.hatirla(S, 'MSP', 'bozuk'); const v = H.hafizaPuani(S, 'MSP'); assert.ok(v < 0); S.ay += 15; assert.ok(H.hafizaPuani(S, 'MSP') > v); S.ay += 40; assert.equal(Math.abs(H.hafizaPuani(S, 'MSP')), 0);
  H.hatirla(S, 'MSP', 'cekildi'); H.unut(S, 'MSP', 1); assert.equal(Math.abs(H.hafizaPuani(S, 'MSP')), 0); assert.ok(k);
});
test('Zincir: iz bırakan seçenekler gerçekten var, her izin bir devamı var, devam olayı zamanında gelir', async () => {
  const { IZLER, ZINCIR_OLAYLARI, zincirAdaylari } = await import('../oyun/js/zincir.js'); const { OLAYLAR } = await import('../oyun/js/olaylar.js');
  const fs = await import('node:fs'); const kaynak = fs.readdirSync(new URL('../oyun/js/', import.meta.url)).filter(f => f !== 'zincir.js').map(f => fs.readFileSync(new URL('../oyun/js/' + f, import.meta.url), 'utf8')).join('').replaceAll("\\'", "'");
  const izler = new Set();
  for (const id in IZLER) { assert.ok(OLAYLAR.some(o => o.id === id), id); for (const ad in IZLER[id]) { assert.ok(kaynak.includes(ad), `${id}: ${ad}`); izler.add(IZLER[id][ad]); } }
  for (const o of ZINCIR_OLAYLARI) assert.ok(izler.has(o.iz), o.id); for (const iz of izler) assert.ok(ZINCIR_OLAYLARI.some(o => o.iz === iz), iz);
  const S = M.yeniOyun('CHP', 'normal', 5); S.iz.sarki_yasak = 0; S.ay = 3; assert.equal(zincirAdaylari(S).length, 0); S.ay = 6; assert.equal(zincirAdaylari(S)[0].id, 'z_sarki_kacak'); S.gorulen.z_sarki_kacak = 6; assert.equal(zincirAdaylari(S).length, 0);
});
test('Ansiklopedi: maddeler düzgün, bağlantılar iç içe geçmez ve tekrar etmez', async () => {
  const { MADDELER, TURLER, bagla, MADDE } = await import('../oyun/js/ansiklopedi.js');
  assert.ok(MADDELER.length >= 65); assert.equal(Object.keys(MADDE).length, MADDELER.length);
  for (const x of MADDELER) { assert.ok(TURLER[x.tur], x.id); assert.ok(x.metin.length > 60 && !/[—<>]/.test(x.metin), x.id); }
  const h = bagla('Ecevit konuştu. Bülent Ecevit yine konuştu. Demirel\'in cevabı gecikmedi.'); assert.equal(h.match(/<button/g).length, 2); assert.ok(h.includes('data-d="ecevit">Ecevit</button> konuştu. Bülent Ecevit'));
  assert.equal(bagla('Lice\'li Licenin'), '<button type="button" class="ans" data-e="madde" data-d="lice_m">Lice</button>\'li Licenin');
});
test('Eski kayıt yeni alanlarla tamamlanır', () => {
  const S = JSON.parse(JSON.stringify(M.yeniOyun('AP', 'normal', 5))); for (const k of ['hafiza', 'sayac', 'iz', 'basarim']) delete S[k];
  M.kayitUyarla(S); assert.deepEqual([S.hafiza, S.sayac, S.iz, S.basarim], [[], {}, {}, []]);
});
import * as GR from '../oyun/js/gorusme.js';
import * as KU from '../oyun/js/kurultay.js';
import * as SE from '../oyun/js/senato.js';
const masada = (p, z = 'normal', t = 7) => { const S = M.yeniOyun(p, z, t); S.kuyruk = []; S.ekran = { tur: 'masa' }; S.eylem = 3; S.kaynak = 9; return S; };
test('Liderle görüşme üç turda biter, söz yasa çıkınca düşer, çıkmazsa hafızaya yazılır', () => {
  const S = masada('CHP'); S.iliski.MSP = 90; assert.ok(GR.gorusmeAc(S, 'MSP')); const e = S.eylem;
  assert.ok(GR.konuSec(S, 'baris')); assert.equal(S.eylem, e - 1); assert.ok(GR.soyle(S, 'taviz')); while (!S.gorusme.sonuc) GR.soyle(S, 'ikna');
  assert.equal(S.gorusme.sonuc.ok, S.gorusme.hava >= S.gorusme.esik); assert.ok(GR.gorusmeKapat(S)); assert.ok(GR.gorusmeEngeli(S, 'MSP')); assert.equal(GR.gorusmeAc(S, 'MSP'), false);
  S.sozum = [{ p: 'MSP', id: 'af', son: S.ay + 2 }]; SE.yururluge(S, { id: 'af', sahibi: 'oyuncu', destek: true, madde: {} }); assert.equal(S.sozum.length, 0); assert.equal(S.hafiza[0].tur, 'soz');
  S.sozum = [{ p: 'AP', id: 'toprak', son: S.ay - 1 }]; GR.sozIslet(S); assert.equal(S.sozum.length, 0); assert.ok(S.hafiza.some(h => h.p === 'AP' && h.tur === 'bozuk'));
});
test('Dar metin karşı çıkanı yumuşatır ve yasanın etkisini azaltır', () => {
  for (const y of YASALAR) { assert.deepEqual(SE.metinEtkisi(y, {}), y.etki, y.id); const d = SE.metinEtkisi(y, { kapsam: -1 }); for (const q in y.etki.oy || {}) assert.ok(Math.abs(d.oy[q]) <= Math.abs(y.etki.oy[q]) + 1e-9); assert.ok(Math.abs(SE.metinYonu(y, { kapsam: -1 }).yon[0]) <= Math.abs(y.yon[0])); }
  const S = masada('CHP'); M.oylamaBaslat(S, { tur: 'yasa', id: 'toprak', sahibi: 'oyuncu' }); const ap = S.bloklar.find(b => b.parti === 'AP'), x = M.blokTahmini(S, ap).evet; assert.ok(SE.ayarDegis(S, 'kapsam', -1)); assert.ok(M.blokTahmini(S, ap).evet > x); assert.equal(SE.ayarDegis(S, 'kapsam', 3), false);
});
test('Senato: kabul edilen metin yürürlüğe girer, dönen metin için üç yol vardır', () => {
  const son = (gecti, sec) => { const S = masada('CHP'); S.hukumet = { ...S.hukumet, tur: 'kurulu', basbakan: 'CHP', uyeler: ['CHP', 'MSP'], sadakat: { MSP: 60 } }; S.bayrak.senato = { id: 'af', sahibi: 'oyuncu', destek: true, madde: {}, ay: S.ay, kulis: 0, sonuc: { evet: 80, hayir: 70, gecti } }; S.ekran = { tur: 'olay', id: gecti ? 'senato_kabul' : 'senato_dondu' }; M.olaySec(S, sec); return S; };
  assert.ok(son(true, 0).yasalar.af); assert.ok(son(false, 0).yasalar.af); const S = son(false, 1); assert.equal(S.ekran.tur, 'oylama'); assert.equal(S.oylama.israr, 1); assert.equal(SE.ayarDegis(S, 'kapsam', -1), false); assert.ok(!S.yasalar.af); const r = M.oyla(S); assert.equal(r.gecti, r.evet >= 226); assert.equal(!!S.yasalar.af, r.gecti);
  const G = son(false, 2); assert.ok(!G.yasalar.af); assert.equal(G.reddedilen.af, G.ay);
});
test('Kurultayı kazanan devam eder, kaybeden oyunu bitirir', () => {
  const git = d => { const S = masada('AP'); KU.yarisKur(S); for (const b in S.kurultay.destek) S.kurultay.destek[b] = d; const g = S.kurultay.gece; assert.ok(KU.hamleYap(S, 'otel')); assert.equal(KU.hamleYap(S, 'otel'), false); assert.equal(S.kurultay.gece, g - 1); KU.delegeOyla(S); KU.kurultayKapat(S); return S; };
  assert.ok(!git(90).bitti); const S = git(8); assert.ok(S.bitti); assert.equal(S.son.id, 'koltuk'); assert.ok(SONLAR.koltuk);
});
test('Darbeden önce mutlaka muhtıra gelir, görmezden gelinirse darbe olur', () => {
  const S = masada('CHP'); S.ay = 20; S.ord = 5; S.kom = 10; M.ayBitir(S); assert.ok(!S.bitti); assert.ok(S.ekran.id === 'muhtira' || S.kuyruk.includes('muhtira'));
  S.kuyruk = []; S.ekran = { tur: 'masa' }; S.ord = 5; M.ayBitir(S); assert.ok(S.bitti); assert.equal(S.son.id, 'darbe');
});
test('Eski kayıt Senato, söz ve kurultay alanlarını alır', () => { const S = JSON.parse(JSON.stringify(M.yeniOyun('DP', 'normal', 5))); for (const k of ['kom', 'senato', 'soz', 'sozum', 'gorusme', 'kurultay']) delete S[k]; M.kayitUyarla(S); assert.equal(S.kom, 48); assert.deepEqual(S.sozum, []); assert.ok(S.senato.uye.AP > 0); });
import * as GN from '../oyun/js/genel.js';
import * as RD from '../oyun/js/radyo.js';
import { IL, ILLER } from '../oyun/js/iller.js';
import { SINIR } from '../oyun/js/turkiye.js';
test('67 ilin 1973 verisi gerçek sonuca eşittir, haritada hepsi vardır', () => {
  assert.equal(ILLER.length, 67); assert.deepEqual(Object.keys(SINIR).sort(), Object.keys(IL).sort()); assert.equal(ILLER.reduce((a, c) => a + c.mv, 0), 450);
  for (const p of ['CHP', 'AP', 'DP', 'MSP', 'CGP', 'MHP', 'TBP', 'BGS']) assert.equal(ILLER.reduce((a, c) => a + c.vekil[p], 0), PARTILER[p].sandalye, p);
  for (const c of ILLER) assert.ok(c.konu.every(k => GN.KONULAR[k]), c.id);
  const S = M.yeniOyun('AP', 'normal', 2), o = M.oyOrani(S), r = GN.ilDagit(o), u = GN.ulusal(r); for (const p of SIRA) assert.ok(Math.abs(u[p] - o[p]) < .05, p); assert.ok(ILLER.every(c => GN.onde(r[c.id]) === GN.kazanan73(c.id)));
});
test('Seçimde il vekilleri ülke toplamını ve ilin sayısını tutturur', () => {
  for (const [p, t] of [['CHP', 1], ['MHP', 2], ['MSP', 3]]) { const S = M.yeniOyun(p, 'zor', t); S.ay = t === 1 ? 20 : 44; if (t > 1) { GN.genelAc(S, 'otobus'); S.iliski.AP = 80; GN.ortakSec(S, 'AP'); for (const c of ILLER.slice(0, 12)) GN.ortakIl(S, c.id); assert.equal(S.genel.iller.length, GN.LISTE_SINIRI); }
    M.secimYap(S); assert.equal(top(S.sandalye), 450); for (const c of ILLER) assert.equal(top(S.sonSecim.il[c.id].vekil), c.mv, c.id); for (const q of SIRA) assert.equal(ILLER.reduce((a, c) => a + (S.sonSecim.il[c.id].vekil[q] || 0), 0), S.sandalye[q], q); }
});
test('Kampanya: hak biter, doğru konu daha çok getirir, çalışmayan kaybeder', () => {
  const S = M.yeniOyun('CHP', 'normal', 4); GN.genelAc(S, 'merkez'); let n = 0; for (const c of ILLER) n += GN.mitingYap(S, c.id); assert.equal(n, GN.mitingHakki(S)); assert.equal(GN.kalanMiting(S), 0); assert.ok(GN.ekMiting(S)); assert.equal(GN.kalanMiting(S), 2);
  const ek = k => { S.genel.gezi = k ? { istanbul: [k] } : {}; const r = GN.ilDagit(M.oyOrani(S)); return GN.ilEki(S, IL.istanbul, r.istanbul); }; assert.ok(ek('ekmek') > ek('maneviyat')); assert.ok(ek('maneviyat') > ek(null));
  S.genel.gezi = {}; const o = M.oyOrani(S); assert.ok(GN.ulusal(GN.ilNabzi(S)).CHP < o.CHP);
});
test('Radyo konuşması parçalardan kurulur, bir kez yayımlanır', () => {
  const S = M.yeniOyun('DP', 'normal', 4); RD.radyoAc(S); assert.equal(RD.yayinla(S), false); assert.ok(RD.parcaSec(S, 'konu', 'huzur')); assert.ok(RD.parcaSec(S, 'ton', 'sakin')); assert.ok(RD.parcaSec(S, 'hedef', 'AP')); assert.equal(RD.parcaSec(S, 'hedef', 'DP'), false); assert.ok(RD.parcaSec(S, 'kapanis', 'cagri')); assert.equal(RD.metinParcalari(S).length, 5);
  const il = S.iliski.AP; assert.ok(RD.yayinla(S)); assert.ok(S.iliski.AP < il); assert.equal(RD.yayinla(S), false); assert.equal(RD.radyoKapat(S), 'masa');
});
