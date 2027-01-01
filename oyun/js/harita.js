// Kıbrıs'ın temsilî haritası: istenen pay, alan hesabıyla boyanır.
const KIYI = [[32.92, 35.4], [33.1, 35.35], [33.32, 35.34], [33.6, 35.36], [33.95, 35.44], [34.28, 35.57], [34.59, 35.69], [34.42, 35.56], [34.2, 35.43], [33.98, 35.32], [33.9, 35.24], [33.95, 35.12], [33.99, 35.05], [34.08, 34.96], [33.9, 34.95], [33.72, 34.97], [33.64, 34.91], [33.61, 34.82], [33.38, 34.74], [33.2, 34.7], [33.03, 34.66], [33.01, 34.57], [32.93, 34.57], [32.92, 34.65], [32.72, 34.64], [32.5, 34.7], [32.4, 34.76], [32.31, 34.88], [32.28, 35.1], [32.42, 35.04], [32.55, 35.16], [32.7, 35.19], [32.86, 35.14], [32.94, 35.18], [32.92, 35.28]]
  .map(([x, y]) => [(x - 32.16) * 138, (35.8 - y) * 169]);
const EN = 360, BOY = 224;
const icinde = (x, y) => { let c = false; for (let i = 0, j = KIYI.length - 1; i < KIYI.length; j = i++) { const [a, b] = KIYI[i], [d, e] = KIYI[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const NOKTA = []; for (let x = 2; x < EN; x += 4) for (let y = 2; y < BOY; y += 2) if (icinde(x, y)) NOKTA.push([x, y]);
const payi = f => NOKTA.filter(f).length / NOKTA.length * 100;
const bul = (hedef, f, a, b) => { for (let i = 0; i < 16; i++) { const o = (a + b) / 2; if (payi(f(o)) < hedef) a = o; else b = o; } return (a + b) / 2; };
// Kuzeyden başlayarak istenen alanı ayıran çizgi
const cizgiY = oran => bul(oran, s => ([, y]) => y < s, 0, BOY);
const ODAK = { kanton: [[160, 88], [244, 104], [92, 122], [66, 168], [306, 40]], ozerk: [[160, 88], [244, 104], [92, 122], [66, 168], [306, 40], [200, 148], [124, 170], [196, 88], [40, 138]] };
const daireR = (l, oran) => bul(oran, r => ([x, y]) => l.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < r * r), 2, 160);

export function adaHaritasi({ oran, elde, duzen }) {
  const kiyi = KIYI.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '), hat = cizgiY(elde).toFixed(1), l = ODAK[duzen];
  const alan = l ? l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${daireR(l, oran).toFixed(1)}"/>`).join('') : `<rect width="${EN}" height="${cizgiY(oran).toFixed(1)}"/>`;
  const sehir = [['Girne', 160, 78, 0, -5], ['Lefkoşa', 166, 105, 7, 4], ['Mağusa', 245, 115, 7, 4], ['Larnaka', 204, 149, 7, 4], ['Limasol', 120, 190, -5, -7], ['Baf', 35, 172, 7, 3]];
  return `<svg viewBox="0 0 ${EN} ${BOY}" role="img" aria-label="Kıbrıs haritası: adanın yüzde ${oran} kadarı isteniyor, bugün yaklaşık yüzde ${elde} kadarı Türk denetiminde."><defs><clipPath id="ada-k"><polygon points="${kiyi}"/></clipPath></defs><polygon points="${kiyi}" fill="#F7F1E3" stroke="#8C8472"/><g clip-path="url(#ada-k)"><g fill="#B4322A" opacity="${duzen === 'ozerk' ? .5 : .82}">${alan}</g><path d="M0 ${hat}H${EN}" stroke="#12203A" stroke-width="2" stroke-dasharray="6 4"/></g><polygon points="${kiyi}" fill="none" stroke="#5E5747" stroke-width="1.2"/>${sehir.map(([ad, x, y, dx, dy]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#12203A"/><text x="${x + dx}" y="${y + dy}" font-size="11" font-weight="600" fill="#12203A" stroke="#F7F1E3" stroke-width="2.6" paint-order="stroke"${dx ? '' : ' text-anchor="middle"'}>${ad}</text>`).join('')}</svg>`;
}
