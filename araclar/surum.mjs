// Siteye giden kopyada kod ve stil adreslerine içerik özetinden sürüm ekler (?v=...).
// Böylece güncellemeden sonra tarayıcıdaki eski dosyalarla yenileri karışmaz. Kullanım: node araclar/surum.mjs <oyun klasörünün kopyası>
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function surumle(kok) {
  const js = readdirSync(join(kok, 'js')).filter(f => f.endsWith('.js')).sort(), oku = f => readFileSync(join(kok, f), 'utf8');
  const ozet = createHash('sha256'); for (const f of ['index.html', 'oyun.css', ...js.map(f => 'js/' + f)]) ozet.update(f).update(oku(f));
  const v = ozet.digest('hex').slice(0, 10);
  for (const f of js) writeFileSync(join(kok, 'js', f), oku('js/' + f).replace(/(\bfrom\s*|\bimport\s*\(?\s*)'(\.\/[\w-]+\.js)'/g, `$1'$2?v=${v}'`));
  writeFileSync(join(kok, 'index.html'), oku('index.html').replace(/(href|src)="(js\/[\w-]+\.js|oyun\.css)"/g, `$1="$2?v=${v}"`));
  return v;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('sürüm', surumle(process.argv[2]));
