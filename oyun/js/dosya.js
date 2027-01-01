// Kayıt dosyası. Dışarıdan gelen dosya güvenilmezdir: boyutu, yapısı ve alan türleri denetlenir; DOM bilmez.
import * as M from './motor.js';
import { SIRA, OYNANIR } from './partiler.js';
import { OLAY } from './olaylar.js';
import { KART } from './kartlar.js';
import { SONLAR } from './metinler.js';
import { adaUygun } from './kibris.js';
import { yerelUygun } from './yerel.js';
import { gorusmeUygun } from './gorusme.js';
import { kurultayUygun } from './kurultay.js';
import { genelUygun, secimIlUygun } from './genel.js';
import { radyoUygun } from './radyo.js';
import { maddeUygun } from './senato.js';
import { YASA } from './yasalar.js';

export const DOSYA_SINIRI = 300_000; // uzun bir oyunun kaydı 30 bin karakter kadardır
const EKRANLAR = ['olay', 'sonuc', 'kart', 'masa', 'danisman', 'gorusme', 'kurultay', 'kampanya', 'radyo', 'kurma', 'konferans', 'yerel', 'yerelSonuc', 'yasalar', 'oylama', 'oylamaSonuc', 'secim', 'son'];
const METIN = ['metin', 'aciklama', 'haber', 'neden', 'durum', 'baslik']; // tırnak yalnızca düz yazıda olabilir
const SONRADAN = ['kapali', 'kopus', 'arasi', 'basarisiz', 'erkenRet', 'askida', 'ozet', 'secim', 'ada', 'yerel', 'akis', 'hafiza', 'sayac', 'iz', 'basarim', 'kom', 'senato', 'soz', 'sozum', 'gorusme', 'kurultay', 'genel', 'radyo']; // eski kayıtlarda bulunmayabilir
const BOZUK = 'Dosya bozuk ya da bu oyunun kaydı değil.';

const nesne = x => !!x && typeof x === 'object' && !Array.isArray(x);
// Her metin ve anahtar HTML'e basılabilir: etiket açacak ya da öznitelikten taşacak karakter bulunamaz
function temiz(x, anahtar, derinlik, say) {
  if (++say.n > 30000 || derinlik > 12) return false;
  if (typeof x === 'string') return x.length <= 2000 && !(METIN.includes(anahtar) ? /[<>`\\]/ : /[<>`\\"=]/).test(x);
  if (typeof x === 'number') return Number.isFinite(x);
  if (Array.isArray(x)) return x.every(y => temiz(y, anahtar, derinlik + 1, say));
  if (nesne(x)) return Object.entries(x).every(([k, v]) => /^[\p{L}\p{N}_.:|\-]{1,60}$/u.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k) && temiz(v, k, derinlik + 1, say));
  return x === null || typeof x === 'boolean';
}
// Yeni bir oyunun alan türleri örnek alınır; boş bırakılan (null) alanlar serbesttir
function turUyar(ornek, x) {
  if (ornek === null) return true;
  if (Array.isArray(ornek)) return Array.isArray(x);
  if (nesne(ornek)) return nesne(x) && Object.keys(ornek).every(k => x[k] === undefined || turUyar(ornek[k], x[k]));
  return typeof x === typeof ornek;
}
const metinUygun = b => nesne(b) && !!YASA[b.id] && maddeUygun(b.madde) && Number.isFinite(b.kulis);
const hepsi = (l, f) => Array.isArray(l) && l.every(f);
function yapiUygun(k) {
  const ornek = M.yeniOyun(k.parti, k.zorluk, 1);
  for (const a in ornek) if (k[a] === undefined ? !SONRADAN.includes(a) : a !== 'ekran' && !(a === 'gorev' && k[a] === null) && !turUyar(ornek[a], k[a])) return false;
  const parti = p => SIRA.includes(p);
  return nesne(k.ekran) && EKRANLAR.includes(k.ekran.tur) && (k.ekran.tur !== 'olay' || !!OLAY[k.ekran.id]) && (k.ekran.tur !== 'kart' || !!KART[k.ekran.id]) && adaUygun(k.ada) && yerelUygun(k.yerel, k.ekran.tur) && gorusmeUygun(k.gorusme, k.ekran.tur) && kurultayUygun(k.kurultay, k.ekran.tur) && genelUygun(k.genel, k.ekran.tur) && radyoUygun(k.radyo, k.ekran.tur) && secimIlUygun(k.sonSecim)
    && (!k.senato || hepsi(k.senato.bekleyen, metinUygun)) && (!k.bayrak.senato || metinUygun(k.bayrak.senato)) && (!k.oylama || maddeUygun(k.oylama.madde)) && (k.sozum === undefined || hepsi(k.sozum, s => nesne(s) && parti(s.p) && !!YASA[s.id] && Number.isFinite(s.son))) && (k.ekran.tur !== 'konferans' || !!k.ada)
    && hepsi(k.kuyruk, id => !!OLAY[id]) && hepsi(k.el, id => !!KART[id]) && hepsi(k.hukumet.uyeler, parti)
    && (k.hafiza === undefined || hepsi(k.hafiza, a => nesne(a) && parti(a.p) && typeof a.tur === 'string' && Number.isFinite(a.ay))) && (k.basarim === undefined || hepsi(k.basarim, x => typeof x === 'string'))
    && hepsi(k.gunluk, g => nesne(g) && typeof g.metin === 'string' && typeof g.tur === 'string' && Number.isFinite(g.ay))
    && hepsi(k.bloklar, b => nesne(b) && parti(b.parti) && typeof b.id === 'string' && Number.isFinite(b.n) && Number.isFinite(b.sadakat))
    && Object.keys(ornek.sandalye).every(p => k.sandalye[p] === undefined || Number.isFinite(k.sandalye[p])) && Number.isFinite(k.sandalye[k.parti])
    && k.ay >= 0 && k.ay <= M.SON_AY && (!k.bitti || !!SONLAR[k.son?.id] && Number.isFinite(k.son.puan));
}
export function dosyaOku(metin) {
  if (typeof metin !== 'string' || !metin.trim()) return { hata: 'Dosya boş.' };
  if (metin.length > DOSYA_SINIRI) return { hata: 'Dosya çok büyük. Kayıt dosyası 300 KB\'ı geçmez.' };
  try {
    const k = JSON.parse(metin);
    if (!nesne(k) || !OYNANIR[k.parti] || !M.ZORLUKLAR[k.zorluk] || !temiz(k, '', 0, { n: 0 })) return { hata: BOZUK };
    if (k.surum !== M.SURUM) return { hata: 'Bu kayıt oyunun başka bir sürümünden. Yüklenemiyor.' };
    if (!yapiUygun(k)) return { hata: BOZUK };
    // deneme: kopyada bir ay ilerletilemeyen kayıt kabul edilmez
    const d = M.kayitUyarla(structuredClone(k)); M.oyOrani(d);
    if (!d.bitti) { d.kuyruk = []; d.ekran = { tur: 'masa' }; M.ayBitir(d); }
    return { S: k };
  } catch { return { hata: BOZUK }; }
}
export const dosyaAdi = S => { const t = M.tarih(S.ay); return `guvenoyu-${S.parti}-${t.yil}-${String(t.ay + 1).padStart(2, '0')}.json`; };
