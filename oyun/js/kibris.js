// Kıbrıs: konferans teklifi, ret sonrası ve harekâtın sınırı. DOM bilmez.
// S.ada = { elde: denetimdeki pay (%), oran, duzen, taviz: [], tur: yapılan teklif, karsi: karşı teklif, itiraz, ek: hat bir kez daha ilerletildi }
import { rast, gurultu, iktidarda } from './motor.js';

export const EN_AZ = 5, EN_COK = 50, TUR_SINIRI = 3;
export const DUZENLER = {
  federasyon: { ad: 'İki bölgeli federasyon', aciklama: 'Kuzeyde tek parça Türk bölgesi', zorluk: -.1, ord: 3, huk: .4 },
  kanton: { ad: 'Kantonlar', aciklama: 'Adanın farklı yerlerinde Türk kantonları', zorluk: .03, ord: -2, huk: 0 },
  ozerk: { ad: 'Tek devlette özerk yönetim', aciklama: 'Toprak ayrılmaz, yönetim ayrılır', zorluk: .14, ord: -6, huk: -.7 },
};
export const TAVIZLER = {
  asker: { ad: 'Askeri kademeli azalt', zorluk: .08, etki: { ord: -5, abd: 3 } },
  donus: { ad: 'Yerinden olanların bir bölümü dönsün', zorluk: .1, etki: { huk: -.5, aet: 4 } },
  maras: { ad: 'Maraş\'ı Birleşmiş Milletler yönetsin', zorluk: .08, etki: { ord: -3, yun: -4 } },
  garanti: { ad: 'Garantörlüğü uluslararası güce devret', zorluk: .11, etki: { ord: -6, huk: -.6 } },
  sure: { ad: 'Karşı tarafa düşünme süresi tanı', zorluk: .05, etki: { kay: -1, ord: -2 } },
};
const ILK = { harekat1: 7, harekat2: 36 };
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
const yuvarla = x => Math.round(x * 10) / 10;

export const pay = S => S.ada?.elde ?? ILK[S.kibris] ?? null;
export function adaKur(S) { return S.ada ??= { elde: pay(S) ?? 7, oran: 30, duzen: 'federasyon', taviz: [], tur: 0, karsi: null, itiraz: null, ek: false }; }
export const suruyor = S => !!S.ada && iktidarda(S) && ['harekat1', 'harekat2'].includes(S.kibris);
export const savasAyi = S => S.ay <= 11;
const TOPARLANMA = 12; // yenilgiden sonra yeni harekât için beklenecek ay
export const ilerlenebilir = S => (pay(S) ?? 0) < EN_COK && !(S.ay - (S.ada?.yenilgi ?? -99) < TOPARLANMA);
// Harekât yalnızca ülke çökmüşken kaybedilebilir: sokak, ordu ve kasa aynı anda dibe vurmuş olmalı
export const kaos = S => S.ger >= 85 && S.ord <= 30 && S.dov <= 150;
export const KAYIP = .35;
const YENILGI = { huk: -4, ord: -12, ger: 8, mer: -8, ortak: -14, yun: 6 };
// Hattı ilerletir; kaybedilirse geri çekilme ekranını açar ve true döner. bedel: seçeneğin uygulanmış etkisi
export function harekatYap(S, A, oran, bedel) {
  adaKur(S);
  if (!kaos(S) || rast(S) >= KAYIP) { ilerle(S, oran); return false; }
  const once = S.ada.elde; S.ada.elde = Math.max(EN_AZ, Math.round(once * .6)); S.ada.yenilgi = S.ay; S.ada.karsi = null; S.kibris = S.ada.elde < 15 ? 'harekat1' : 'harekat2';
  A.etkiUygula(S, YENILGI); A.haber(S, `Kıbrıs'ta harekât başarısız oldu. Birlikler yüzde ${S.ada.elde} hattına çekildi.`, 'kotu');
  const e = { ...bedel }; delete e.kibris; for (const k in YENILGI) e[k] = yuvarla((e[k] || 0) + YENILGI[k]);
  S.ekran = { tur: 'sonuc', baslik: 'Harekât başarısız oldu', metin: `İkmal gemileri yakıtsız kaldı, birliklere giden emirler gecikti. Kargaşa içindeki ülke bu yükü taşıyamadı. Denetimdeki alan yüzde ${once} iken yüzde ${S.ada.elde} oldu, ağır kayıplarla eski mevzilerin gerisine çekilindi. Ordunun toparlanması bir yıl sürecek.`, etki: e };
  return true;
}
// 1974 yazından sonra ya da ikinci harekâtın üstüne: bedel artar, içerideki kazanç azalır
export const gecHarekat = S => !savasAyi(S) || S.kibris === 'harekat2';
const HATLAR = [
  { oran: 20, ad: 'Yalnızca Lefkoşa-Mağusa yolunu aç', etki: { huk: .8, ord: 3, abd: -9, aet: -6, yun: 8, dov: -90 }, not: 'Dış tepkinin en hafif olacağı hat.', sonuc: 'Sıkışan birliklere yol açıldı, Mağusa surlarındaki Türklere ulaşıldı. Ada yollarında iki yönlü bir göç başladı.' },
  { oran: 36, ad: 'Mağusa-Lefke hattına kadar ilerle', etki: { huk: 2.5, ord: 10, abd: -16, aet: -10, yun: 14, dov: -160 }, not: 'Dış tepki sert olur.', sonuc: '14 Ağustos\'ta başlayan harekât iki günde Mağusa-Lefke hattına ulaştı. On binlerce kişi evini bıraktı. Dünya basını bu defa hayli sert.', gec: 'Birlikler Mağusa-Lefke hattına ulaştı. On binlerce kişi evini bıraktı. Dünya basını bu defa hayli sert.' },
  { oran: 44, ad: 'Hattı güneye, Larnaka yönüne taşı', etki: { huk: 1.5, ord: 6, abd: -25, aet: -18, yun: 24, dov: -270, ger: 3 }, not: 'Dış tepki ve döviz kaybı en ağır burada.', sonuc: 'İlerleme İngiliz üslerinin yakınına kadar sürdü. Kayıplar arttı, Güvenlik Konseyi geceyi toplantıda geçirdi.' },
  { oran: EN_COK, ad: 'Adanın yarısına kadar ilerle', etki: { huk: .8, ord: 4, abd: -28, aet: -22, yun: 27, dov: -330, ger: 5 }, not: 'Bundan ötesi yok, bedeli de en ağır olanı bu.', sonuc: 'Hat adayı ikiye böldü. Başkentlerde büyükelçiler geri çağrıldı, limanlarda yük boşaltılmadı.', sonra: true },
];
export function hatlar(S) {
  const elde = pay(S) ?? 7, gec = gecHarekat(S);
  return HATLAR.filter(h => h.oran > elde && (!h.sonra || elde >= 36)).map(h => {
    const e = { kibris: 'harekat2' };
    for (const k in h.etki) e[k] = gec ? yuvarla(h.etki[k] * (k === 'huk' || k === 'ord' ? .4 : 1.25)) : h.etki[k];
    return { ...h, etki: e, sonuc: gec && h.gec || h.sonuc };
  });
}

export function konferansAc(S) { adaKur(S); S.ekran = { tur: 'konferans' }; }
export function oranDegis(S, d) { S.ada.oran = sinirla(Math.round(S.ada.oran + d) || EN_AZ, EN_AZ, EN_COK); }
export function duzenSec(S, d) { if (DUZENLER[d]) S.ada.duzen = d; }
export function tavizCevir(S, d) { if (!TAVIZLER[d]) return; const t = S.ada.taviz; S.ada.taviz = t.includes(d) ? t.filter(x => x !== d) : [...t, d]; }

// Anlaşma imzalanırsa olacaklar. İçerideki tepki, istenen paya ve verilen tavizlere bağlıdır.
export function anlasmaEtkisi(S, t = S.ada) {
  const d = DUZENLER[t.duzen], e = { abd: 6, aet: 8, yun: -10, ord: sinirla((t.oran - 27) * .5, -12, 5) + d.ord, huk: sinirla((t.oran - 26) * .07, -1.6, .8) + d.huk };
  for (const x of t.taviz) for (const k in TAVIZLER[x].etki) e[k] = (e[k] || 0) + TAVIZLER[x].etki[k];
  for (const k in e) if (!(e[k] = yuvarla(e[k]))) delete e[k];
  return e;
}
// Gizli: ekranda hiçbir yerde gösterilmez
export function kabulIhtimali(S, t = S.ada) {
  const a = S.ada, p = .82 - Math.max(0, t.oran - a.elde * .55) * .032 + DUZENLER[t.duzen].zorluk + t.taviz.reduce((x, y) => x + TAVIZLER[y].zorluk, 0)
    + (S.abd + S.aet - 90) * .0015 - (S.kibris === 'harekat2' ? .22 : 0) - a.tur * .03;
  return sinirla(p, .02, .88);
}
const YER = { federasyon: 'iki bölgeli düzeni', kanton: 'kantonların sınırlarını', ozerk: 'özerk yönetimin yetkilerini' };
function karsiTeklif(S) {
  const a = S.ada, oran = Math.round(sinirla(a.elde * .5 + 8 + gurultu(S, 4), 8, a.oran - 3));
  return oran < EN_AZ || oran >= a.oran ? null : { oran, duzen: a.oran > 25 ? 'kanton' : 'ozerk', taviz: ['asker'] };
}
function imzala(S, A, t, kendi) {
  const e = anlasmaEtkisi(S, t); delete e.kay;
  A.etkiUygula(S, e); S.kibris = 'kanton'; S.ada = { ...S.ada, ...t, taviz: [...t.taviz], elde: t.oran, karsi: null, imza: S.ay };
  A.haber(S, `Kıbrıs'ta anlaşma imzalandı: yüzde ${t.oran}, ${DUZENLER[t.duzen].ad.toLocaleLowerCase('tr')}.`, 'iyi');
  S.ekran = { tur: 'sonuc', baslik: 'Cenevre\'de imzalar atıldı', metin: `${kendi ? 'Uzun bir gecenin sonunda teklifiniz kabul edildi.' : 'Karşı teklifi kabul ettiniz.'} Türk bölgesi adanın yüzde ${t.oran} kadarını kapsayacak. ${t.oran < 20 ? 'İçeride "zafer masada verildi" diyenler çok.' : t.oran < 32 ? 'Batı başkentleri rahatladı, içeride görüşler bölündü.' : 'Ankara\'da kalabalık bir karşılama hazırlanıyor.'}`, etki: e };
}
export function teklifEt(S, A) {
  const a = S.ada, bedel = a.taviz.includes('sure') ? 1 : 0;
  if (S.ekran?.tur !== 'konferans' || S.kaynak < bedel || a.tur >= TUR_SINIRI) return null;
  const kabul = rast(S) < kabulIhtimali(S);
  a.tur++; S.kaynak -= bedel;
  if (kabul) { imzala(S, A, { oran: a.oran, duzen: a.duzen, taviz: a.taviz }, true); return true; }
  // En çok neye takıldılar? Oyuncu buradan yön bulur, ihtimal söylenmez.
  a.itiraz = a.oran > a.elde + 12 ? `İstenen toprak payını çok buldular: "Yüzde ${a.oran} konuşulamaz."` : !a.taviz.length ? 'Hiçbir taviz görmeyince masadan kalktılar.' : `En çok ${YER[a.duzen]} tartışmalı buldular.`;
  a.karsi = rast(S) < .45 ? karsiTeklif(S) : null;
  S.ekran = { tur: 'olay', id: 'kibris_red' };
  return false;
}
export function karsiKabul(S, A) { const k = S.ada.karsi; if (k) imzala(S, A, k, false); }
export function ilerle(S, yeni) { adaKur(S); S.ada.elde = Math.min(EN_COK, Math.max(S.ada.elde, yeni)); S.ada.karsi = null; }

export function durumYazisi(S) {
  const p = pay(S), a = S.ada;
  const son = a?.yenilgi != null ? ', son harekât başarısız oldu' : '';
  return { gergin: 'gergin', diplomasi: 'eski düzen geri geldi', statuko: 'darbe yönetimi sürüyor', harekat1: `ilk harekât yapıldı, adanın yaklaşık yüzde ${p} kadarı Türk denetiminde${son}`, harekat2: `iki harekât yapıldı, adanın yaklaşık yüzde ${p} kadarı Türk denetiminde${son}`, kanton: a ? `anlaşma: yüzde ${p}, ${DUZENLER[a.duzen].ad.toLocaleLowerCase('tr')}` : 'kantonal anlaşma' }[S.kibris];
}
// Dışarıdan gelen kayıt için
export const adaUygun = a => a === null || a === undefined || (typeof a === 'object' && [a.elde, a.oran, a.tur].every(Number.isFinite) && a.oran >= EN_AZ && a.oran <= EN_COK && !!DUZENLER[a.duzen] && Array.isArray(a.taviz) && a.taviz.every(x => TAVIZLER[x])
  && (!a.karsi || (Number.isFinite(a.karsi.oran) && !!DUZENLER[a.karsi.duzen] && Array.isArray(a.karsi.taviz) && a.karsi.taviz.every(x => TAVIZLER[x]))));
