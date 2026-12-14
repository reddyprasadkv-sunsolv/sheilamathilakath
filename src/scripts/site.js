// Wording comes from the CMS (see Overlays.astro).
const words = JSON.parse(document.querySelector('#ui-text').textContent);
const round = (i) => words.breathRound.replace('{n}', i + 1);

/* Header, progress line, rising sun */
const header = document.querySelector('.header');
const bar = header.querySelector('.progress');
const sunrise = document.querySelector('.sunrise');
const darkTop = document.querySelector('main > .hero.on-dark:first-child');
const onScroll = () => {
  const solid = scrollY > 40;
  header.classList.toggle('solid', solid);
  header.classList.toggle('on-dark', !solid && !!darkTop);
  if (darkTop && scrollY < innerHeight) darkTop.style.setProperty('--scroll', scrollY);
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  if (sunrise) {
    const r = sunrise.getBoundingClientRect();
    sunrise.style.setProperty('--rise', Math.min(1, Math.max(0, (innerHeight - r.top) / r.height)));
  }
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile menu */
const burger = header.querySelector('.burger');
burger.onclick = () => burger.setAttribute('aria-expanded', document.body.classList.toggle('menu-open'));

/* Dropdown: hover works on its own; the arrow button is for touch and keyboard */
const closeSubs = (except) => document.querySelectorAll('.has-sub.open').forEach((el) => {
  if (el === except) return;
  el.classList.remove('open');
  el.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false');
});
document.querySelectorAll('.sub-toggle').forEach((b) => b.addEventListener('click', () => {
  const item = b.closest('.has-sub');
  closeSubs(item);
  b.setAttribute('aria-expanded', item.classList.toggle('open'));
  if (!item.classList.contains('open')) b.blur();
}));
document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub')) closeSubs(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSubs(); document.activeElement?.closest('.has-sub') && document.activeElement.blur(); } });

/* Reveal on scroll */
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* "Where are you right now?" */
document.querySelectorAll('[data-finder]').forEach((root) => {
  const chips = [...root.querySelectorAll('[role=tab]')];
  const panels = [...root.querySelectorAll('[role=tabpanel]')];
  chips.forEach((chip, i) => chip.addEventListener('click', () => {
    chips.forEach((c, n) => c.setAttribute('aria-selected', n === i));
    panels.forEach((p, n) => { p.hidden = n !== i; });
  }));
});

/* Breathing pause: three rounds of in 4s, hold 4s, out 6s */
const box = document.querySelector('.breath');
const orb = box.querySelector('.orb img');
const title = box.querySelector('h2');
const sub = box.querySelector('p');
let timers = [];
let opener;
const stop = () => { timers.forEach(clearTimeout); timers = []; };
const phase = (at, text, note, scale, secs) => timers.push(setTimeout(() => {
  title.textContent = text; sub.textContent = note;
  orb.style.transitionDuration = `${secs}s`;
  orb.style.transform = `scale(${scale})`;
}, at * 1000));
const start = () => {
  stop(); box.classList.remove('done');
  phase(0, words.breathStart, words.breathStartNote, 0.45, 1);
  for (let i = 0; i < 3; i++) {
    const t = 2.5 + i * 14;
    phase(t, words.breathIn, round(i), 1, 4);
    phase(t + 4, words.breathHold, round(i), 1, 4);
    phase(t + 8, words.breathOut, round(i), 0.45, 6);
  }
  phase(44.5, words.breathEnd, words.breathEndNote, 0.75, 2);
  timers.push(setTimeout(() => box.classList.add('done'), 44500));
};
const close = () => {
  stop(); box.classList.remove('open'); box.inert = true;
  document.body.style.overflow = ''; opener?.focus();
};
document.querySelectorAll('[data-breathe]').forEach((b) => b.addEventListener('click', () => {
  opener = b; box.inert = false; box.classList.add('open');
  document.body.style.overflow = 'hidden';
  box.querySelector('.close').focus({ preventScroll: true });
  start();
}));
box.querySelector('.close').onclick = close;
box.querySelector('.again').onclick = start;
addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) close(); });

/* Booking form: emails through Web3Forms when a key is set, otherwise opens WhatsApp */
const form = document.querySelector('[data-booking]');
if (form) {
  const select = form.elements.interest;
  const wanted = new URLSearchParams(location.search).get('for');
  if (wanted) {
    if (![...select.options].some((o) => o.value === wanted)) select.add(new Option(wanted, wanted));
    select.value = wanted;
  }
  const status = form.querySelector('[data-status]');
  const done = document.querySelector('[data-done]');
  const finish = (text) => {
    const pay = select.selectedOptions[0].dataset.pay;
    const link = done.querySelector('[data-pay]');
    if (pay) { link.href = pay; link.hidden = false; }
    done.querySelector('[data-done-text]').textContent = text;
    form.hidden = true; done.hidden = false; done.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;
    const { key, phone } = form.dataset;

    if (!key) {
      const message = `Hello Sheila, I would like to book: ${data.interest}\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}`
        + (data.preferred_date ? `\nPreferred date: ${data.preferred_date}` : '')
        + (data.message ? `\n${data.message}` : '');
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
      finish(words.sentWhatsApp);
      return;
    }

    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    status.textContent = words.sending;
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, access_key: key, subject: `Website booking: ${data.interest}` }),
      });
      if (!(await res.json()).success) throw new Error('rejected');
      finish(words.sent);
    } catch {
      status.textContent = words.sendError;
      button.disabled = false;
    }
  });
}

/* "Sign up for updates" forms */
document.querySelectorAll('[data-signup]').forEach((f) => f.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  if (data.botcheck) return;
  const { key, phone, signup: list } = f.dataset;
  const status = f.querySelector('[data-status]');
  const button = f.querySelector('[type=submit]');
  if (!key) {
    const message = `Hello Sheila, please send me updates on ${list}.\nName: ${data.name}\nEmail: ${data.email}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    status.textContent = words.signupWhatsApp;
    return;
  }
  button.disabled = true;
  status.textContent = words.sending;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...data, access_key: key, subject: `Updates sign-up: ${list}` }),
    });
    if (!(await res.json()).success) throw new Error('rejected');
    f.reset();
    status.textContent = words.signupSent;
  } catch {
    status.textContent = words.sendError;
  }
  button.disabled = false;
}));

/* Quiz: the most chosen answer type wins */
document.querySelectorAll('[data-quiz]').forEach((quiz) => {
  const steps = [...quiz.querySelectorAll('[data-step]')];
  const outcomes = [...quiz.querySelectorAll('[data-outcome]')];
  let picks = [];
  const show = (el) => { [...steps, ...outcomes].forEach((x) => { x.hidden = x !== el; }); };
  quiz.addEventListener('click', (e) => {
    if (e.target.closest('[data-restart]')) { picks = []; show(steps[0]); return; }
    const option = e.target.closest('[data-result]');
    if (!option) return;
    picks.push(option.dataset.result);
    if (picks.length < steps.length) { show(steps[picks.length]); return; }
    const count = (k) => picks.filter((p) => p === k).length;
    const best = outcomes.reduce((a, b) => (count(b.dataset.outcome) > count(a.dataset.outcome) ? b : a));
    show(best);
    best.focus();
  });
});
