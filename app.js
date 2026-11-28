/* Simran weds Ashutosh — Concept 1 paper layers + scroll parallax */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const A = 'assets/c1/';
const AW = 1536, AH = 2752;                 // artwork size; every position below is in artwork pixels

const HORIZON = 985;   // top of the mountain range (artwork px) — the sky glows paler here

/* piece: [file, x, y, width, idleClass] — positions match Concept/1-4.png */
const BACK = [
  { d: .46, i: 0, pop: 'rise', pieces: [['mtn', 0, 975, 1536]] },
  { d: .28, i: 1, pop: 'rise', pieces: [['hills', 0, 1338, 1536]] },
];
const PAGES = {
  1: {
    props: [],
    front: { file: 'front1', y: 1924, cut: [
      ['fam1', 415, 1858, 710, 'breathe'], ['p1goat', 194, 2048, 230, 'bob'], ['p1sheepR', 1195, 2145, 239, 'bob'],
      ['p1sheepC', 785, 2388, 260, 'bob'], ['p1goatR', 1160, 2337, 229, 'bob'], ['p1sheepL', 184, 2309, 208, 'bob']] },
  },
  2: {
    props: [],
    front: { file: 'front2', y: 1912, cut: [
      ['fam2', 397, 1944, 709, 'breathe'], ['p2sheepL', 154, 2145, 216, 'bob'], ['p2goatR', 1193, 2133, 224, 'bob'],
      ['p2sheepR', 1153, 2383, 218, 'bob'], ['p2sheepC', 813, 2499, 166, 'bob']],
      flames: [[270, 2346], [411, 2500], [667, 2442], [977, 2333]] },
  },
  3: {
    /* festival props: the full pieces from Concept/3.png, at their concept size, nudged just inside the frame window (x 140–1390) */
    props: [
      { d: .16, i: 2, pop: 'left', pieces: [['dhol', 140, 1392, 210, 'drum shadow'], ['mehndi', 140, 1773, 247, 'wobble shadow']] },
      { d: .16, i: 3, pop: 'right', pieces: [['pots', 1170, 1430, 220, 'wobble shadow'], ['palki', 1103, 1868, 287, 'sway shadow']] },
    ],
    front: { file: 'front3', y: 2069, cut: [
      ['p3coupleL', 232, 2101, 244, 'breathe'], ['p3doli', 551, 2078, 439, 'sway'], ['p3trio', 1070, 2101, 321, 'breathe']] },
  },
  4: {
    props: [
      { d: .28, i: 2, pop: '', pieces: [['house', 491, 1370, 564, 'shadow'], ['goats', 203, 1459, 305, 'bob'], ['sheep2', 1106, 1458, 289, 'bob']] },
    ],
    front: { file: 'front4', y: 1814, cut: [['p4coupleL', 183, 2015, 305, 'breathe'], ['p4coupleR', 1077, 2060, 279, 'breathe']],
      plaque: [558, 1832, 420] },
  },
};

const pct = (v, of) => (v / of * 100).toFixed(3) + '%';
const piece = ([file, x, y, w, idle = ''], still) =>
  `<div class="pc" style="left:${pct(x, AW)};top:${pct(y, AH)};width:${pct(w, AW)}">` +
  `<img class="${still ? idle.replace(/\b(breathe|bob|sway|wobble|drum)\b/g, '') : idle}" src="${A}${file}.webp" alt="" decoding="async"></div>`;

/* one page's landscape. still=true → no entrance / idle motion (used on the envelope doors) */
function sceneHTML(cfg, still = false) {
  const L = (d, inner, cls = '') => still ? `<div class="lay">${inner}</div>` : `<div class="lay L ${cls}" data-d="${d}">${inner}</div>`;
  const P = (pop, i, inner) =>
    `<div class="${still ? '' : 'pop ' + pop}" style="--i:${i};position:absolute;inset:0">${inner}</div>`;
  let html = '';
  BACK.forEach(b => { html += L(b.d, P(b.pop, b.i, b.pieces.map(p => piece(p, still)).join(''))); });
  cfg.props.forEach(g => { html += L(g.d, P(g.pop, g.i, g.pieces.map(p => piece(p, still)).join('')), g.over ? 'over' : ''); });
  const f = cfg.front;
  let front = piece([f.file, 0, f.y, AW]);
  f.cut.forEach(c => { front += piece(c, still); });
  if (!still) (f.flames || []).forEach(([x, y], j) => {
    front += `<span class="flame" style="left:${pct(x, AW)};top:${pct(y, AH)};animation-delay:${-j * .37}s"></span>`;
  });
  if (f.plaque) {
    const [x, y, w] = f.plaque;
    front += `<div class="${still ? '' : 'pop'}" style="--i:8;position:absolute;inset:0"><div class="pc plaque ${still ? '' : 'bob'}" style="left:${pct(x, AW)};top:${pct(y, AH)};width:${pct(w, AW)}">` +
      `<img src="${A}plaque.webp" alt=""><div class="plaque-txt"><b>Awaiting:</b><span>All Relatives &amp; Friends</span></div></div></div>`;
  }
  html += L(-.06, P('rise', 5, front), 'front');
  return html;
}

const pages = $$('.page');
pages.forEach(page => {
  const scene = document.createElement('div');
  scene.className = 'scene';
  scene.innerHTML = sceneHTML(PAGES[page.dataset.page]);
  page.prepend(scene);
});

/* envelope doors: both doors carry the SAME full card (page-1 landscape + frame); each shows its own half */
$$('.door').forEach(door => {
  door.innerHTML = `<div class="card"><div class="scene">${sceneHTML(PAGES[1], true)}</div><div class="frame-art"></div></div>`;
});
{ // fade the door landscape in once all of its pieces are decoded (no piece-by-piece popping)
  const env = $('.env');
  Promise.all($$('.dl img', env).map(i => i.decode().catch(() => {}))).then(() => env.classList.add('ready'));
}

/* split gold words into letters that flip up */
$$('[data-split]').forEach(el => {
  el.style.setProperty('--d', +(el.dataset.delay || 1));
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = [...el.textContent].map((c, k) => `<span class="ch-l" aria-hidden="true" style="--k:${k}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
});

/* floating golden motes */
const motes = $('#motes');
for (let i = 0; i < 18; i++) {
  const m = document.createElement('span');
  m.className = 'mote';
  m.style.left = (6 + Math.random() * 88) + '%';
  m.style.top = (60 + Math.random() * 45) + '%';
  m.style.animationDuration = (10 + Math.random() * 10) + 's';
  m.style.animationDelay = (-Math.random() * 20) + 's';
  m.style.scale = (.5 + Math.random() * .9).toFixed(2);
  motes.appendChild(m);
}

/* ---------------- intro / music ---------------- */
const intro = $('#intro'), seal = $('#seal'), bgm = $('#bgm'), musicBtn = $('#music');
const hint = $('#hint'), dotsNav = $('#dots');
let opened = false;
history.scrollRestoration = 'manual';
scrollTo(0, 0);

function burst() {
  const cx = innerWidth / 2, cy = innerHeight * .55;
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('span');
    p.className = 'burst';
    p.style.left = cx + 'px'; p.style.top = cy + 'px';
    document.body.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * Math.min(innerWidth, 520) * .55;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.2)`, opacity: 1, offset: .6 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.1}px), calc(-50% + ${Math.sin(a) * d - 120}px)) scale(.4)`, opacity: 0 },
    ], { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
function startMusic() {
  bgm.volume = 0;
  bgm.play().then(() => {
    musicBtn.hidden = false; musicBtn.classList.add('playing');
    let v = 0; const t = setInterval(() => { v = Math.min(.75, v + .05); bgm.volume = v; if (v >= .75) clearInterval(t); }, 120);
  }).catch(() => {});
}
musicBtn.addEventListener('click', () => {
  if (bgm.paused) { bgm.play(); musicBtn.classList.add('playing'); musicBtn.setAttribute('aria-label', 'Pause music'); }
  else { bgm.pause(); musicBtn.classList.remove('playing'); musicBtn.setAttribute('aria-label', 'Play music'); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !bgm.paused) { bgm.pause(); bgm._auto = 1; }
  else if (!document.hidden && bgm._auto) { bgm._auto = 0; bgm.play().catch(() => {}); }
});
function openInvite() {
  if (opened) return;
  opened = true;
  startMusic();
  intro.classList.add('open');
  burst();
  document.body.classList.remove('locked');
  setTimeout(() => pages[0].classList.add('in'), 500);
  setTimeout(() => hint.classList.add('show'), 2600);
  setTimeout(() => intro.remove(), 2500);
}
seal.addEventListener('click', openInvite);

/* ---------------- page dots + reveal ---------------- */
pages.forEach((p, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', `Go to page ${i + 1}`);
  b.addEventListener('click', () => p.scrollIntoView({ behavior: 'smooth' }));
  dotsNav.appendChild(b);
});
const dots = $$('button', dotsNav);
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    const p = e.target;
    if (e.intersectionRatio >= .5 && opened) p.classList.add('in');
    else if (e.intersectionRatio === 0) p.classList.remove('in');
    if (e.intersectionRatio >= .5) dots.forEach((d, i) => d.classList.toggle('on', pages[i] === p));
  });
}, { threshold: [0, .5] });
pages.forEach(p => io.observe(p));
addEventListener('scroll', () => { if (scrollY > 40) hint.classList.remove('show'); }, { passive: true });

/* ---------------- layout ----------------
   Pages are one card tall and laid out like the concept (text over the landscape, scene at the bottom).
   Only the envelope text is scaled down when a very short screen would push it into the mountains. */
const model = pages.map(p => ({ p, top: 0, h: 1, ls: $$('.L', p).map(el => ({ el, d: +el.dataset.d || 0, last: '' })) }));
let vh = innerHeight;
const horizonY = (W, H) => H - W * AH / AW + HORIZON * W / AW;
function measure() {
  vh = innerHeight;
  model.forEach(m => {
    m.top = m.p.offsetTop; m.h = m.p.offsetHeight;
    m.p.style.setProperty('--hz', horizonY(m.p.offsetWidth, m.h).toFixed(1) + 'px');
  });
  const env = intro && intro.isConnected && $('.env', intro);
  if (env) {
    const c = $('.env-centre', env);
    c.style.setProperty('--es', 1);
    const W = env.offsetWidth, H = env.offsetHeight, hz = horizonY(W, H);
    env.style.setProperty('--hz', hz.toFixed(1) + 'px');
    const room = hz + W * .06 - c.offsetTop;              // the button may just touch the peaks
    if (c.offsetHeight > room) c.style.setProperty('--es', Math.max(.72, room / c.offsetHeight).toFixed(3));
  }
}
let tx = 0, ty = 0, cx = 0, cy = 0, lastY = scrollY;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
}, { passive: true });
addEventListener('deviceorientation', e => {
  if (e.gamma == null) return;
  tx = clamp(e.gamma / 25, -1, 1); ty = clamp((e.beta - 45) / 30, -1, 1);
}, { passive: true });

function tick() {
  const y = scrollY;
  lastY = y;
  cx = lerp(cx, tx, .06); cy = lerp(cy, ty, .06);
  for (const m of model) {
    const q = (y + vh - m.top) / (vh + m.h);
    if (q < -.05 || q > 1.05) continue;
    for (const l of m.ls) {
      const py = (q - .5) * l.d * vh * 1.1 + cy * l.d * -16;
      const px = cx * l.d * -36;
      const t = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
      if (t !== l.last) { l.el.style.transform = t; l.last = t; }
    }
  }
  requestAnimationFrame(tick);
}

let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
addEventListener('load', measure);
measure();
requestAnimationFrame(tick);
})();
