// Ay sonu özeti: "Ayı bitir" ile değişen büyük göstergeler ve kısa nedenleri. motor.js çağırır; DOM bilmez.
import { huzursuzNedenleri } from './baski.js';
import { oyOrani, partiBirligi, iktidarda, hukumetVar } from './motor.js';

// Bu büyüklüğün altındaki oynama özete yazılmaz
const ESIK = { oy: .3, enf: .4, dov: 30, ger: 1.5, ord: 1.5, birlik: 1.5, huz: 3, vekil: 1 };
const olc = S => ({ oy: oyOrani(S)[S.parti], enf: S.enf, dov: S.dov, ger: S.ger, ord: S.ord, birlik: partiBirligi(S), huz: S.huzursuz, vekil: S.sandalye[S.parti] });
export const ozetOncesi = S => ({ ...olc(S), haber: S.gunluk[0] });

const ilk = (...l) => l.filter(x => x[0]).slice(0, 2).map(x => x[1]).join(', ');
function neden(S, ad, artti) {
  const bos = !hukumetVar(S);
  if (ad === 'oy') return artti ? (!iktidarda(S) && !bos ? 'muhalefette olmak yarıyor' : 'kamuoyu havası sizden yana')
    : ilk([iktidarda(S) && S.enf > 17, 'iktidarda pahalılık yıpratıyor'], [S.huzursuz > 30, 'kırgın tabanlar uzaklaşıyor'], [bos && S.bosluk > 3, 'hükûmetsizlik büyük partileri yıpratıyor'], [true, 'ilgi görmeyen destek eski yerine kayıyor']);
  if (ad === 'enf') return artti ? ilk([S.petrol, 'petrol pahalı'], [S.kitlik, 'yokluk'], [S.but < -1, 'bütçe açığı'], [S.ambargo, 'ambargo'], [true, 'fiyatlar oynak']) : 'fiyat baskısı hafifliyor';
  if (ad === 'dov') return artti ? (S.dovA > 0 ? 'ek döviz akışı' : 'işçi dövizleri') : ilk([S.petrol, 'petrol faturası'], [S.ambargo, 'ambargo'], [S.enf > 20, 'pahalılık ihracatı vuruyor'], [S.dovA < 0, 'borç ödemeleri'], [true, 'ödemeler gelirden fazla']);
  if (ad === 'ger') return artti ? ilk([S.enf > 18, 'pahalılık'], [S.kitlik, 'yokluk'], [bos, 'hükûmet boşluğu'], [S.isz > 9, 'işsizlik'], [true, 'siyasî hava sertleşiyor']) : 'ortalık biraz yatıştı';
  if (ad === 'ord') return artti ? 'kışla biraz sakinleşti' : ilk([S.ger > 40, 'sokak gerilimi'], [bos, 'hükûmet boşluğu'], [S.kitlik, 'yokluk'], [true, 'komutanlar sabırsız']);
  if (ad === 'birlik') return artti ? 'kanatlar toparlanıyor' : ilk([S.huzursuz > 40, 'parti içi huzursuzluk'], [true, 'kanatlar gözettikleri tabanı arıyor']);
  if (ad === 'huz') return artti ? huzursuzNedenleri(S)[0]?.metin || 'taban dertli' : 'dertler azalıyor';
  return artti ? 'partiye katılanlar oldu' : 'istifa ve transferler';
}
export function ozetYaz(S, once) {
  const simdi = olc(S), l = [];
  for (const ad in ESIK) if (Math.abs(simdi[ad] - once[ad]) >= ESIK[ad]) {
    const y = ad === 'oy' || ad === 'enf' ? 1 : 0;
    l.push({ ad, eski: +once[ad].toFixed(y), yeni: +simdi[ad].toFixed(y), neden: neden(S, ad, simdi[ad] > once[ad]) });
  }
  // o ay günlüğe düşen en önemli gelişme
  const yeni = S.gunluk.slice(0, Math.max(0, S.gunluk.indexOf(once.haber))), haber = (yeni.find(g => g.tur === 'kotu') || yeni[0])?.metin || null;
  S.ozet = { ay: S.ay, satirlar: l, haber };
}
