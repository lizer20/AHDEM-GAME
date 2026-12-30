// İlk oyun rehberi: beş kısa ipucu. Durum bu cihazda tutulur: null hiç başlamadı, '0'-'4' sıradaki ipucu, 'kapali' bitti.
export const IPUCLARI = [
  ['Gazete', 'Gelen olayda bir seçenek işaretleyin. Yeşil ok işinize yarar, kırmızı ok zarar verir. Çift ok güçlü etki demektir.'],
  ['Masa', 'Konulardan kart çekmek bedavadır. Kart oynamak, yasa teklif etmek ve koalisyon teklifi birer hamle harcar.'],
  ['Hükûmet', 'Kabineyi Cumhurbaşkanının görev verdiği parti kurar. Masaya oturup ortaklık arayın; kabine güvenoyu almalıdır.'],
  ['Ayı bitir', 'Hamleleriniz bitince yukarıdaki "Ayı bitir" düğmesine basın. Ekonomi, sokak ve kamuoyu ilerler.'],
  ['Takip', '"Durum" paneli ve sekmeleri ortakları, partinizi ve ülkeyi gösterir. Bu rehberi Yardım ya da Menü içinden yeniden açabilirsiniz.'],
];
export function rehberDurumu(eski, komut, ilkOyun = false) {
  if (komut === 'yeniOyun') return eski === null && ilkOyun ? '0' : 'kapali'; // yalnızca ilk oyunda kendiliğinden çıkar
  if (komut === 'ac') return '0';
  if (komut === 'kapat') return 'kapali';
  const i = adim(eski); if (i === null) return eski;
  if (komut === 'ileri') return i + 1 < IPUCLARI.length ? String(i + 1) : 'kapali';
  if (komut === 'geri') return String(Math.max(0, i - 1));
  return eski;
}
export const adim = v => /^[0-9]$/.test(v ?? '') && +v < IPUCLARI.length ? +v : null;
