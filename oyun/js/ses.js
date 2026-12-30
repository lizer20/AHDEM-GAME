// Arka plan müziği: açma kapama, ses seviyesi, şarkı değiştirme. Tercih tarayıcıda saklanır.
const SARKILAR = [
  { id: 'karaoglan-1973', ad: 'Gel Karaoğlan', kim: 'CHP seçim şarkısı, 1973', parti: 'CHP' },
  { id: 'demirel-1973', ad: 'Demirel İktidara Yine Gel', kim: 'AP seçim şarkısı, 1973', parti: 'AP' },
  { id: 'zuhtu-1977', ad: 'Komüniste Kanma Zühtü', kim: 'AP seçim şarkısı, 1977', parti: 'AP' },
  { id: 'gir-koluma-1992', ad: 'Gir Koluma', kim: 'DYP seçim şarkısı, 1992' },
];
const ANAHTAR = 'ahdem-guvenoyu-ses';
let ayar = { acik: true, seviye: 40 };
try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k) ayar = { acik: k.acik !== false, seviye: Math.max(0, Math.min(100, +k.seviye || 0)) }; } catch { /* */ }
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(ayar)); } catch { /* */ } };

const cal = new Audio(); cal.preload = 'none';
let liste = SARKILAR, sira = 0, istendi = false, hata = 0, ctx = null, kazanc = null;
// iPhone'da audio.volume değiştirilemez; orada seviye Web Audio ile ayarlanır
const sabitSes = (() => { const a = new Audio(); a.volume = .5; return a.volume !== .5; })();
function seviyeUygula() {
  const v = (ayar.seviye / 100) ** 2; // kulağa eşit aralıklı gelsin
  if (!sabitSes) { cal.volume = v; return; }
  if (!ctx && istendi) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctx = new C(); kazanc = ctx.createGain(); ctx.createMediaElementSource(cal).connect(kazanc); kazanc.connect(ctx.destination);
  }
  if (kazanc) kazanc.gain.value = v;
}
const calar = () => ayar.acik && ayar.seviye > 0;
function oynat() {
  if (!istendi || !calar() || document.hidden) return;
  seviyeUygula(); ctx?.resume?.();
  if (!cal.src) cal.src = `ses/${liste[sira].id}.mp3`;
  cal.play().then(() => { hata = 0; }, () => { /* tarayıcı izin vermedi; sonraki dokunuşta denenir */ });
}
function gec(n = 1) { sira = (sira + n + liste.length) % liste.length; cal.src = `ses/${liste[sira].id}.mp3`; oynat(); ciz(); }
cal.addEventListener('ended', () => gec());
cal.addEventListener('error', () => { if (cal.src && ++hata < liste.length) gec(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) cal.pause(); else oynat(); });

// Oyun başlarken çağrılır: oyuncunun partisinin şarkısı öne geçer
export function muzikBaslat(parti) {
  if (!istendi || cal.paused) { liste = [...SARKILAR].sort((a, b) => (b.parti === parti) - (a.parti === parti)); sira = 0; cal.removeAttribute('src'); }
  istendi = true; oynat();
}

/* ---------- düğme ve ayar kutusu ---------- */
const simge = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="${calar() ? 'M16 8.5q3 3.5 0 7M18.6 5.5q6 6.5 0 13' : 'M16.5 9l6 6M22.5 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const etiket = () => `Müzik ayarları, müzik ${calar() ? 'açık' : 'kapalı'}`;
export const sesDugmesi = () => `<button type="button" class="ses-d" data-ses="kutu" aria-haspopup="dialog" aria-label="${etiket()}">${simge()}</button>`;

const kutu = document.createElement('div');
kutu.className = 'ses-kutu'; kutu.hidden = true; kutu.setAttribute('role', 'dialog'); kutu.setAttribute('aria-label', 'Müzik ayarları');
kutu.innerHTML = `<p class="ses-ad"><b></b><small></small></p>
  <div class="ses-satir"><button type="button" class="dugme" data-ses="ac"></button><button type="button" class="dugme ince" data-ses="sonraki">Sonraki şarkı</button></div>
  <label>Ses seviyesi <output></output><input type="range" min="0" max="100" step="5"></label>`;
document.body.append(kutu);
const sec = s => kutu.querySelector(s), kaydirak = sec('input');
function ciz() {
  const p = liste[sira];
  sec('.ses-ad b').textContent = p.ad; sec('.ses-ad small').textContent = p.kim;
  sec('[data-ses=ac]').textContent = calar() ? 'Müziği kapat' : 'Müziği aç';
  kaydirak.value = ayar.seviye; kaydirak.style.setProperty('--d', ayar.seviye + '%'); sec('output').textContent = '%' + ayar.seviye;
  document.querySelectorAll('.ses-d').forEach(d => { d.innerHTML = simge(); d.setAttribute('aria-label', etiket()); });
}
function kapat(odak) { if (kutu.hidden) return; kutu.hidden = true; if (odak) document.querySelector('.ses-d')?.focus({ preventScroll: true }); }
kaydirak.addEventListener('input', () => { ayar.seviye = +kaydirak.value; ayar.acik = ayar.seviye > 0; sakla(); istendi = true; seviyeUygula(); if (!calar()) cal.pause(); else if (cal.paused) oynat(); ciz(); });
document.addEventListener('click', ev => {
  const b = ev.target.closest?.('[data-ses]');
  if (!b) { if (!kutu.contains(ev.target)) kapat(); if (istendi && cal.paused) oynat(); return; }
  if (b.dataset.ses === 'kutu') {
    if (!kutu.hidden) return kapat(true);
    const r = b.getBoundingClientRect(), g = Math.min(300, innerWidth - 24);
    kutu.style.width = g + 'px'; kutu.style.top = r.bottom + 8 + 'px'; kutu.style.left = Math.max(12, Math.min(innerWidth - g - 12, r.right - g)) + 'px';
    kutu.hidden = false; ciz(); sec('[data-ses=ac]').focus({ preventScroll: true }); return;
  }
  istendi = true;
  if (b.dataset.ses === 'ac') { ayar.acik = !calar(); if (ayar.acik && !ayar.seviye) ayar.seviye = 40; sakla(); if (ayar.acik) oynat(); else cal.pause(); ciz(); }
  if (b.dataset.ses === 'sonraki') { ayar.acik = true; if (!ayar.seviye) ayar.seviye = 40; sakla(); gec(); }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') kapat(true); });
addEventListener('resize', () => kapat());
