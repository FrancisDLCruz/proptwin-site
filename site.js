// PropTwin landing: tape numbers, header state, phone menu. Nothing is sent anywhere.
document.documentElement.classList.add('js');

// Tape measure: one number every centimeter (64px), optional teal box around one mark.
function drawTapes() {
  for (const t of document.querySelectorAll('[data-tape]')) {
    t.querySelectorAll('.tape__n,.tape__mark').forEach(n => n.remove());
    const step = 64, n = Math.ceil(t.offsetWidth * 1.05 / step) + 1;
    // On a narrow screen start the tape later, so the marked number is always in view.
    let from = +t.dataset.from || 1;
    const room = Math.floor(t.offsetWidth * 0.9 / step);
    if (t.dataset.mark && +t.dataset.mark - from + 1 > room) from = +t.dataset.mark - room + 1;
    const frag = document.createDocumentFragment();
    for (let i = 1; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'tape__n'; s.style.left = (i * step) + 'px'; s.textContent = from + i - 1;
      frag.append(s);
      if (t.dataset.mark && from + i - 1 === +t.dataset.mark) {
        const m = document.createElement('span'); m.className = 'tape__mark'; m.style.left = (i * step) + 'px'; frag.append(m);
      }
    }
    t.append(frag);
  }
}
drawTapes();
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawTapes, 150); });

// Logo wink: plays once each time the letter comes into view (still image with reduced motion).
const wink = document.querySelector('.letter__mark[data-anim]');
if (wink && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const still = wink.getAttribute('src'); let data = null, url = null, n = 0;
  const load = () => data || (data = fetch(wink.dataset.anim).then(r => r.ok ? r.blob() : null).catch(() => null));
  new IntersectionObserver(async ([e]) => {
    if (e.isIntersecting) {
      const b = await load();
      if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
      // a new address starts the animation from the first frame (file opened from disk: no fetch, so a new query)
      url = b ? URL.createObjectURL(b) : wink.dataset.anim + '?' + (++n); wink.src = url;
    } else if (url) { wink.src = still; if (url.startsWith('blob:')) URL.revokeObjectURL(url); url = null; }
  }, {threshold: 0.6}).observe(wink);
}

// Header line once the page has scrolled.
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive: true}); onScroll();

// Phone menu.
const btn = document.querySelector('.nav__toggle'), menu = document.getElementById('menu');
const setMenu = open => {
  btn.setAttribute('aria-expanded', String(open)); menu.classList.toggle('is-open', open);
  btn.querySelector('.sr').textContent = open ? 'Close the menu' : 'Open the menu';
};
btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); } });
