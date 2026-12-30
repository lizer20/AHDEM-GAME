// Bu cihazdaki en iyi oyunlar. Depo dışarıdan verilir (tarayıcıda localStorage); bozuk ya da kapalı depo boş liste sayılır.
export const SKOR_ANAHTARI = 'ahdem-guvenoyu-skor', SKOR_SINIRI = 10;
const sayi = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
const gecerli = k => !!k && typeof k === 'object' && typeof k.kimlik === 'string' && typeof k.parti === 'string' && typeof k.zorluk === 'string' && typeof k.son === 'string' && sayi(k.puan, 0, 100) && sayi(k.hedef, 0, 9) && sayi(k.zaman, 0, 1e14);
export function skorOku(depo) {
  try { const l = JSON.parse(depo.getItem(SKOR_ANAHTARI)); return Array.isArray(l) ? l.filter(gecerli).slice(0, SKOR_SINIRI) : []; } catch { return []; }
}
// Aynı bitiş ikinci kez eklenmez; eşit puanda önce gelen üstte kalır
export function skorEkle(liste, k) {
  if (!gecerli(k) || liste.some(x => x.kimlik === k.kimlik)) return liste;
  return [...liste, k].sort((a, b) => b.puan - a.puan || a.zaman - b.zaman).slice(0, SKOR_SINIRI);
}
export const bitisKimligi = S => [S.parti, S.zorluk, S.tohum, S.ay, S.son.id, S.son.puan].join(':');
export function skorKaydet(depo, S, zaman) {
  if (!S.bitti || !S.son) return false;
  const eski = skorOku(depo), yeni = skorEkle(eski, { kimlik: bitisKimligi(S), parti: S.parti, zorluk: S.zorluk, son: S.son.id, puan: S.son.puan, hedef: (S.son.hedefler || []).filter(h => h.tamam).length, zaman });
  if (yeni === eski) return false;
  try { depo.setItem(SKOR_ANAHTARI, JSON.stringify(yeni)); return true; } catch { return false; }
}
