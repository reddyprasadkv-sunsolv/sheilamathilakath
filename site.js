// Shared header, footer and interactions. Contact details live here.
(() => {
  const PHONE = '919866577339';
  const EMAIL = 'sheila@lumiere24.com';
  const wa = (msg) => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;

  const page = document.body.dataset.page;
  const links = [
    ['about', 'about.html', 'About'],
    ['coaching', 'coaching.html', 'Coaching'],
    ['retreat', 'retreat.html', 'Retreats'],
    ['books', 'books.html', 'Books & Learning'],
  ];

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="header on-dark">
      <div class="wrap">
        <a class="brand" href="index.html">
          <img src="assets/mark.png" alt="">
          <span><b>Sheila Mathilakath</b><small>where inner growth begins</small></span>
        </a>
        <nav class="nav" id="nav" aria-label="Main">
          ${links.map(([id, href, label]) => `<a href="${href}"${id === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
          <a class="btn btn-sun" data-wa="Hello Sheila, I would like to book a free discovery call.">Free discovery call</a>
        </nav>
        <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i></button>
      </div>
      <span class="progress"></span>
    </header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="footer">
      <div class="wrap">
        <div class="cols">
          <div>
            <a class="brand" href="index.html"><img src="assets/mark.png" alt=""><span><b>Sheila Mathilakath</b><small>Lumiere24</small></span></a>
            <p class="tagline">Where inner growth begins.</p>
          </div>
          <ul><h4>Explore</h4>${links.map(([, href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
          <ul><h4>Connect</h4>
            <li><a data-wa="Hello Sheila, I have a query.">WhatsApp</a></li>
            <li><a href="tel:+${PHONE}">+91 98665 77339</a></li>
            <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          </ul>
          <ul><h4>Follow</h4>
            <li><a href="https://www.youtube.com/@SheilaMathilakath27" target="_blank" rel="noopener">YouTube</a></li>
            <li><a href="https://www.linkedin.com/in/sheila-mathilakath" target="_blank" rel="noopener">LinkedIn</a></li>
            <li><a href="https://chat.whatsapp.com/KNLxjOkxvJy3GNh6cqQ8iz" target="_blank" rel="noopener">WhatsApp community</a></li>
          </ul>
        </div>
        <div class="legal">
          <span>© ${new Date().getFullYear()} Sheila Mathilakath</span>
          <nav>
            <a href="https://www.sheilamathilakath.com/privacypolicy">Privacy</a>
            <a href="https://www.sheilamathilakath.com/termsofuse">Terms</a>
            <a href="https://www.sheilamathilakath.com/refundpolicy">Refunds</a>
          </nav>
        </div>
      </div>
    </footer>
    <a class="wa" data-wa="Hello Sheila, I have a query." aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.8 4.9-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.7-.4z"/></svg></a>
    <div class="breath" role="dialog" aria-modal="true" aria-label="One minute breathing pause" inert>
      <button class="close">Close ✕</button>
      <div>
        <div class="orb"><img src="assets/mark.png" alt=""></div>
        <h2 aria-live="polite">Pause.</h2>
        <p></p>
        <div class="btns"><a class="btn btn-sun" data-wa="Hello Sheila, I just took a breath with you and I would like to talk.">Talk to Sheila</a><button class="btn btn-line again">Breathe again</button></div>
      </div>
    </div>`);

  const bindWa = (root) => root.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener';
  });
  bindWa(document);

  /* Header state, progress line, rising sun */
  const header = document.querySelector('.header');
  const bar = header.querySelector('.progress');
  const sunrise = document.querySelector('.sunrise');
  const onScroll = () => {
    header.classList.toggle('solid', scrollY > 40);
    header.classList.toggle('on-dark', scrollY <= 40);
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
  burger.onclick = () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  };

  /* Reveal on scroll */
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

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
    phase(0, 'Pause.', 'Let your shoulders drop.', 0.45, 1);
    for (let i = 0; i < 3; i++) {
      const t = 2.5 + i * 14;
      phase(t, 'Breathe in', `Round ${i + 1} of 3`, 1, 4);
      phase(t + 4, 'Hold', `Round ${i + 1} of 3`, 1, 4);
      phase(t + 8, 'Breathe out', `Round ${i + 1} of 3`, 0.45, 6);
    }
    phase(44.5, "That's where it begins.", 'One breath at a time.', 0.75, 2);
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

  /* "Where are you right now?" finder (home page) */
  const finder = document.querySelector('#finder-chips');
  if (!finder) return;
  const states = [
    ['I feel lost', "Not knowing the next step doesn't mean you're behind. It means you're ready to ask better questions.", 'Personal Coaching', ['Clarity and direction', 'NLP-K and Metaphors of Movement', 'Tarot guidance, if it helps you']],
    ['My relationships hurt', "Whether you want a deeper connection or you're in a desperate emotional place, there are tools to navigate it.", 'Relationship Coaching', ['Better communication', 'Family Constellation', 'LGBTQAI+ friendly']],
    ['Money feels stuck', "It's rarely only about money. Let's find the belief that keeps pulling you back, and change it.", 'Prosperity Coaching', ['Spot limiting beliefs', 'End self-sabotaging patterns', 'You & Money, a 2-day workshop']],
    ["My mind won't switch off", "Insomnia, overthinking, panic. Bring them on. Let's work on them, together.", 'Anxiety Coaching', ['Breathwork and polyvagal regulation', 'Sound healing', 'Guided meditation']],
    ["I'm carrying old pain", "You don't have to keep carrying what was handed to you. It can be released, gently.", 'Trauma Release', ['Somatic therapies and breathwork', 'Inner child and shadow work', 'Intergenerational trauma therapy']],
    ['I need to step away', 'Sometimes you need to pause, breathe and remember the things you no longer remember about yourself.', 'I Complete Me Retreat', ['4 days, immersed in nature', 'Yoga, healing circles, campfire', 'A small group of 30'], 'retreat.html'],
  ];
  const out = document.querySelector('#finder-answer');
  const show = (i) => {
    const [, quote, name, list, href = 'coaching.html'] = states[i];
    out.innerHTML = `<div class="answer fade">
      <div><q>${quote}</q><p class="sig">— Sheila</p></div>
      <aside><p class="eyebrow">Start here</p><h3>${name}</h3>
        <ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>
        <a class="btn btn-sun" data-wa="Hello Sheila, I would like to know more about ${name}.">Talk to Sheila</a>
        <p style="margin-top:18px"><a class="more" href="${href}">Learn more</a></p>
      </aside></div>`;
    bindWa(out);
    [...finder.children].forEach((c, n) => c.setAttribute('aria-selected', n === i));
  };
  states.forEach(([label], i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = label;
    b.onclick = () => show(i);
    finder.append(b);
  });
  show(0);
})();
