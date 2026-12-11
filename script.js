/* ===== CAMERA FOCUS LOADER ===== */
const loader = document.getElementById('loader');
const wall = document.getElementById('wall');
const site = document.getElementById('site');
const tcEl = document.getElementById('timecode');

const HUNT = 900;    // ms, focus hunting. Keep equal to --hunt in style.css
const LOCK = 240;    // ms, lock flash before fade out
const EXIT = 440;    // ms, fade out. Keep equal to the #loader transition in style.css
const HOLD = 200;    // ms, wall stays closed before opening
const SLIDE = 1000;  // ms, wall slide up. Keep equal to #wall.open transition in style.css
const MAX_WAIT = 6000; // ms, safety: never wait longer than this

// ticking timecode HH:MM:SS:FF (25 fps)
const t0 = performance.now();
let tcRun = true;
(function tc(now) {
  if (!tcRun) return;
  const f = Math.floor(((now - t0) / 1000) * 25);
  const p = n => String(n).padStart(2, '0');
  tcEl.textContent = `00:00:${p(Math.floor(f / 25) % 60)}:${p(f % 25)}`;
  requestAnimationFrame(tc);
})(t0);

// wait for focus animation AND full page load
const minTime = new Promise(r => setTimeout(r, HUNT));
const loaded = new Promise(r =>
  document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })
);
const safety = new Promise(r => setTimeout(r, MAX_WAIT));

Promise.race([Promise.all([minTime, loaded]), safety]).then(() => {
  // 1. focus lock
  loader.classList.add('locked');

  setTimeout(() => {
    // 2. viewfinder scales up + fades out, hero text comes in
    loader.classList.add('exit');
    wall.classList.add('in');

    setTimeout(() => {
      // camera overlay gone, remove the blur filter (keeps fixed navbar working)
      tcRun = false;
      loader.remove();
      site.style.animation = 'none';
      site.style.filter = 'none';

      setTimeout(() => {
        // wall slides up, hero text comes in
        wall.classList.add('open');
        document.body.classList.add('ready');

        setTimeout(() => {
          wall.remove();
          document.body.classList.remove('loading');
        }, SLIDE);
      }, HOLD);
    }, EXIT);
  }, LOCK);
});

/* ===== scroll reveal ===== */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ===== navbar bg on scroll ===== */
const nav = document.getElementById('nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 80));

/* ===== animated stats ===== */
const cio = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), d = 2000;
    (function tick(t) {
      const p = Math.min((t - t0) / d, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .6 });
document.querySelectorAll('.num').forEach(n => cio.observe(n));