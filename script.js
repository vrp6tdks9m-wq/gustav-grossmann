// Слайды листаются пальцем: вызывает go(1) или go(-1)
function onSwipe(el, go) {
  let x = null, y = null;
  el.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    x = null;
  });
}

// ===== слайдер на первом экране =====
const slider = document.getElementById('slider');
const slides = [...slider.querySelectorAll('.slide')];
const cups = [...slider.querySelectorAll('.cups button')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let now = 0, timer;

function showSlide(n) {
  now = (n + slides.length) % slides.length;
  slides.forEach((s, i) => { s.classList.toggle('is-on', i === now); s.setAttribute('aria-hidden', i !== now); });
  cups.forEach((c, i) => { c.classList.toggle('is-on', i === now); c.setAttribute('aria-pressed', i === now); });
}
function play() { clearInterval(timer); if (!calm) timer = setInterval(() => showSlide(now + 1), 4000); }
function stop() { clearInterval(timer); }

cups.forEach((c, i) => c.addEventListener('click', () => { showSlide(i); play(); }));
slider.addEventListener('mouseenter', stop);
slider.addEventListener('mouseleave', play);
onSwipe(slider, d => { showSlide(now + d); play(); });
showSlide(0);
play();

// ===== формы =====
const ok = document.getElementById('ok');

// сегодняшняя дата в виде 2026-12-24
function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

// 89001234567 -> +7 (900) 123-45-67
function prettyPhone(value) {
  let n = value.replace(/\D/g, '');
  if (n.length === 10) n = '7' + n;
  if (n.length !== 11 || !/^[78]/.test(n)) return value;
  return `+7 (${n.slice(1, 4)}) ${n.slice(4, 7)}-${n.slice(7, 9)}-${n.slice(9)}`;
}

function isGood(field) {
  const value = field.value.trim();
  if (field.required && !value) return false;
  if (field.type === 'tel') { const n = value.replace(/\D/g, '').length; return n >= 10 && n <= 15; }
  return field.checkValidity();
}

document.querySelectorAll('.form').forEach(form => {
  const note = form.querySelector('.form-note');
  const noteText = note.textContent;
  const fields = [...form.querySelectorAll('input:not([type=radio]), textarea')];
  const date = form.elements.date;
  if (date) date.min = today();

  function mark(field) {
    const good = isGood(field);
    field.classList.toggle('is-bad', !good);
    field.setAttribute('aria-invalid', !good);
    return good;
  }
  function setNote() {
    const bad = fields.some(f => f.classList.contains('is-bad'));
    note.classList.toggle('is-bad-text', bad);
    note.textContent = bad ? 'Заполните поля, отмеченные красным.' : noteText;
  }

  fields.forEach(field => {
    // красная рамка пропадает сразу, как только поле исправили
    field.addEventListener('input', () => { if (field.classList.contains('is-bad')) { mark(field); setNote(); } });
    if (field.type === 'tel') field.addEventListener('blur', () => { field.value = prettyPhone(field.value); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (date) date.min = today();
    const bad = fields.filter(f => !mark(f));
    setNote();
    if (bad.length) { bad[0].focus(); return; }
    // сайт учебный: данные никуда не отправляются
    document.getElementById('ok-title').textContent = form.dataset.okTitle;
    document.getElementById('ok-text').textContent = form.dataset.okText;
    form.reset();
    ok.showModal();
  });
});

// ===== просмотр фото =====
const viewer = document.getElementById('viewer');
const bigPhoto = viewer.querySelector('img');
let group = [], at = 0;

function showPhoto(n) {
  at = (n + group.length) % group.length;
  bigPhoto.src = group[at].dataset.big;
  bigPhoto.alt = group[at].querySelector('img').alt;
  viewer.querySelector('.viewer-num').textContent = `${at + 1} из ${group.length}`;
}

document.querySelectorAll('[data-photos]').forEach(box => {
  const buttons = [...box.querySelectorAll('button')];
  buttons.forEach((b, i) => b.addEventListener('click', () => { group = buttons; showPhoto(i); viewer.showModal(); }));
});
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.querySelector('.viewer-prev').addEventListener('click', () => showPhoto(at - 1));
viewer.querySelector('.viewer-next').addEventListener('click', () => showPhoto(at + 1));
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') showPhoto(at - 1);
  if (e.key === 'ArrowRight') showPhoto(at + 1);
});
onSwipe(viewer, d => showPhoto(at + d));
