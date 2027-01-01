// Liderlerin hafızası: tutulan söz de yarıda bırakılan ortaklık da sonraki pazarlıkta masaya gelir. DOM bilmez.
// S.hafiza = [{ p: parti, tur, ay }] · S.sayac = başarımlar için sayaçlar · S.iz = zincir olayları başlatan kararlar { iz: ay }
export const ANILAR = {
  soz: { puan: 6, metin: 'Protokolde istediği maddeyi söz verdiğiniz gibi yasalaştırdınız' },
  destek: { puan: 5, metin: 'Hükûmetine dışarıdan destek verdiniz' },
  kutlama: { puan: 4, metin: 'Zor gününde elini sıktınız' },
  bozuk: { puan: -10, metin: 'Protokolde verdiğiniz söz kâğıtta kaldı' },
  cekildi: { puan: -12, metin: 'Ortaklığı yarıda bırakıp çekildiniz' },
  istifa: { puan: -6, metin: 'Birlikte kurduğunuz hükûmetten istifa ettiniz' },
  gensoru: { puan: -7, metin: 'Hükûmeti hakkında gensoru verdiniz' },
  vekil: { puan: -6, metin: 'Sıralarından vekil çektiniz' },
};
export const SINIR = 30, OMUR = 30; // en çok kaç anı tutulur, bir anı kaç ayda silinir
export function hatirla(S, p, tur) {
  if (!p || p === S.parti || p === 'BGS' || !ANILAR[tur]) return;
  S.hafiza.unshift({ p, tur, ay: S.ay }); if (S.hafiza.length > SINIR) S.hafiza.pop();
}
export const taze = (S, a) => Math.max(0, 1 - (S.ay - a.ay) / OMUR);
export const anilar = (S, p) => (S.hafiza || []).filter(a => (!p || a.p === p) && ANILAR[a.tur] && taze(S, a) > .15);
// Pazarlığa yansıyan toplam: kırgınlık iyilikten ağır basar
export const hafizaPuani = (S, p) => Math.round(Math.max(-22, Math.min(8, anilar(S, p).reduce((t, a) => t + ANILAR[a.tur].puan * taze(S, a), 0))));
export const say = (S, ad, n = 1) => { S.sayac[ad] = (S.sayac[ad] || 0) + n; };
export function unut(S, p, pay = .5) { // özür ya da jest: en ağır anılar silinir
  const k = anilar(S, p).filter(a => ANILAR[a.tur].puan < 0).sort((a, b) => ANILAR[a.tur].puan - ANILAR[b.tur].puan), n = Math.ceil(k.length * pay);
  S.hafiza = S.hafiza.filter(a => !k.slice(0, n).includes(a)); return n;
}
