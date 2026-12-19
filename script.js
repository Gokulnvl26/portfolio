// Collapse navigation on small screens. Leave links available without JS.
const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
menu.hidden = false;
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});

// Use the section nearest the top, including short sections at the page end.
function highlightSection() {
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= innerHeight * .32) current = index;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = links.length - 1;
  if (!links[current].hasAttribute('aria-current')) {
    links.forEach(link => link.removeAttribute('aria-current'));
    links[current].setAttribute('aria-current', 'location');
  }
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
highlightSection();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('article, .split').forEach(item => observer.observe(item));
}

// Browser validation handles required fields and email format.
// Keep the message on screen if the visitor has no email app.
const form = document.querySelector('form');
form.querySelector('button').disabled = false;
form.addEventListener('input', event => {
  event.target.setCustomValidity(event.target.value.trim() ? '' : 'Please enter a value.');
  form.querySelector('[role=status]').textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const subject = encodeURIComponent(fields.get('subject').trim());
  const body = encodeURIComponent(fields.get('message').trim() + '\n\n' +
    fields.get('name').trim() + '\n' + fields.get('email').trim());
  form.querySelector('[role=status]').textContent =
    'Send the draft in your email app. If it did not open, copy your message and use the listed email address.';
  window.location.href = document.querySelector('#email').href + '?subject=' + subject + '&body=' + body;
});

// Draw a layered wave of dots. This is decorative, with no recorded data.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function drawWave(time) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  ctx.clearRect(0, 0, w, h);
  const mobile = w <= 680;
  const phase = Math.sin(time / 2700) * .24;
  ctx.globalCompositeOperation = 'lighter';
  for (let row = 0; row < 66; row++) {
    const depth = row / 65;
    ctx.fillStyle = 'hsla(' + (201 + depth * 54) + ',100%,68%,' + (.85 - depth * .38) + ')';
    ctx.beginPath();
    for (let x = mobile ? 0 : w * .2; x < w; x += mobile ? 5 : 6) {
      const u = mobile ? .45 + x / w * .55 : x / w;
      const ripple = Math.sin(u * 12 + depth * 2.8 + phase) * .16 +
        Math.cos(u * 19 - depth * 3.4 + phase) * .105;
      const y = h * (mobile ? .74 : .34) + (depth * .39 + ripple) * h * (mobile ? .45 : 1);
      const radius = (1.55 - depth * .7) * (mobile ? .82 : 1);
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}
let lastFrame = 0;
let frame;
function animate(time) {
  if (time - lastFrame > 55) {
    drawWave(time);
    lastFrame = time;
  }
  frame = requestAnimationFrame(animate);
}
function refreshWave() {
  cancelAnimationFrame(frame);
  drawWave(0);
  if (!reduced.matches && canvas.getBoundingClientRect().bottom > 0) frame = requestAnimationFrame(animate);
}
window.addEventListener('resize', refreshWave);
reduced.addEventListener('change', refreshWave);
if ('IntersectionObserver' in window) new IntersectionObserver(refreshWave).observe(canvas);
refreshWave();
