(() => {
  // 1) Get a free key at https://web3forms.com (enter your email, the key is emailed to you).
  // 2) Paste it below. Form messages will then arrive in that inbox.
  const ACCESS_KEY = 'be142c4c-03b0-431d-a3b7-e7de52b52f69';
  const CONTACT_EMAIL = 'imranalicoder@gmail.com';

  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger'), top = $('#top');

  // Mobile menu
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  // Sticky nav, active link, back-to-top
  const links = $$('#menu a[href^="#"]:not(.btn)');
  const sections = links.map(l => $(l.getAttribute('href')));
  const onScroll = () => {
    nav.classList.toggle('stuck', scrollY > 20);
    top.classList.toggle('show', scrollY > 600);
    const y = scrollY + 120;
    sections.forEach((s, i) => links[i].classList.toggle('active', s.offsetTop <= y && s.offsetTop + s.offsetHeight > y));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // ---------- Motion ----------
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EASE = 'cubic-bezier(.2,.8,.2,1)';

  // Count a number up, keeping its suffix ("50+")
  const countUp = el => {
    const end = parseInt(el.textContent, 10), suffix = el.textContent.replace(/^\d+/, ''), t0 = performance.now();
    const tick = t => {
      const p = Math.min(Math.max((t - t0) / 1400, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const enter = (el, delay = 0) => {
    el.classList.remove('wait'); el.classList.add('in');
    if (calm) return;
    el.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay, easing: EASE, fill: 'backwards' });
    if (el.matches('h2')) $$('.hl', el).forEach(h => h.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -5% 0 0)' }], { duration: 650, delay: 250, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'backwards' }));
    $$('.stat b', el.parentNode).filter(b => el.contains(b)).forEach(countUp);
  };

  // Reveal on scroll; items that arrive together come in one after another
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
    io.unobserve(e.target);
    if (e.target.classList.contains('wait')) enter(e.target, i * 80);
  }), { threshold: .12 });
  $$('.reveal, .sec h2, .ab-txt > p, .stat, .eyebrow, .intro, .flow li, .checks li, .qform').forEach(el => { el.classList.add('wait'); io.observe(el); });

  // Soft background shapes, moved in paint()
  $$('.tint').forEach(s => s.insertAdjacentHTML('afterbegin', '<i class="orb a"></i><i class="orb b"></i>'));
  const orbs = $$('.orb'), darks = $$('.sec.dark');
  const band = $('.band'), rows = $$('.row'), skies = $$('.sky'), sun = $('.sun');
  const side = $('#side'), tile = $('b', side), label = $('span', side);
  const stops = $$('main > section[id]'), names = { why: 'Why Me' };
  const clamp = (v, lo = 0, hi = 1) => Math.min(Math.max(v, lo), hi);

  // Scroll progress + featured cards shrinking as the next one slides over
  const prog = $('#prog'), feats = $$('.feat');
  feats.forEach((f, i) => f.style.setProperty('--i', i));
  let queued = false;
  const paint = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    // Sidebar: move the tile along the rail and name the current section
    const y = clamp(scrollY / (max || 1)) * (side.offsetHeight - tile.offsetHeight);
    tile.style.transform = label.style.transform = `translateY(${y}px)`;
    const now = scrollY >= max - 2 ? stops.at(-1) : stops.filter(s => s.getBoundingClientRect().top <= innerHeight * .45).at(-1) || stops[0];
    label.textContent = names[now.id] || now.id[0].toUpperCase() + now.id.slice(1);
    if (calm) return;
    // Dark sections open from a rounded panel to full width
    darks.forEach(s => {
      const p = clamp((innerHeight - s.getBoundingClientRect().top) / (innerHeight * .75));
      s.style.clipPath = p < 1 ? `inset(0 ${(1 - p) * (innerWidth < 720 ? 2 : 5)}% round ${(1 - p) * 60}px)` : '';
    });
    orbs.forEach((o, i) => {
      const b = o.parentNode.getBoundingClientRect();
      if (b.bottom > 0 && b.top < innerHeight) o.style.transform = `translateY(${b.top * (i % 2 ? .22 : -.3)}px)`;
    });
    // Skyline slides sideways (the far layer slower) and the sun sets
    skies.forEach(s => {
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const tileW = r.height * 1700 / 240;
      s.style.transform = `translateX(${-((scrollY * (s.classList.contains('far') ? .15 : .4)) % tileW)}px)`;
    });
    if (scrollY < innerHeight * 1.5) sun.style.transform = `translateY(${scrollY * .22}px)`;
    const stacking = getComputedStyle(feats[0]).position === 'sticky';
    const tops = feats.map(f => f.getBoundingClientRect().top);
    feats.forEach((f, i) => {
      const next = tops[i + 1];
      const cover = stacking && next !== undefined ? Math.min(Math.max(1 - (next - tops[i]) / f.offsetHeight, 0), 1) : 0;
      f.style.transform = cover ? `scale(${1 - cover * .06})` : '';
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); paint();

  // Drag the sidebar tile, or click the rail, to scroll
  const dragTo = e => {
    const r = side.getBoundingClientRect(), t = tile.offsetHeight;
    scrollTo({ top: clamp((e.clientY - r.top - t / 2) / (r.height - t)) * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
  };
  side.addEventListener('pointerdown', e => { e.preventDefault(); side.setPointerCapture(e.pointerId); side.classList.add('drag'); dragTo(e); });
  side.addEventListener('pointermove', e => { if (side.classList.contains('drag')) dragTo(e); });
  ['pointerup', 'pointercancel'].forEach(n => side.addEventListener(n, () => side.classList.remove('drag')));

  // Click the loader to skip it
  $('#loader').addEventListener('click', () => document.documentElement.classList.remove('loading'));

  // Marquee: rows drift on their own, and scrolling pushes them along (scrolling up pushes them back)
  if (!calm) {
    const DRIFT = 70; // pixels per second
    let set = [1, 1], pos = 0, push = 0, last = scrollY, then = 0, frame = 0;
    const measure = () => { set = rows.map(r => r.scrollWidth / 4); }; // each row holds four copies of its words
    const step = t => {
      push += (scrollY - last) * .9; last = scrollY;
      const move = push * .14; push -= move;
      pos += DRIFT * Math.min(t - then, 50) / 1000 + move; then = t;
      rows.forEach((r, i) => {
        const x = ((pos % set[i]) + set[i]) % set[i];
        r.style.transform = `translateX(${i ? x - set[i] : -x}px)`;
      });
      frame = requestAnimationFrame(step);
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) { measure(); last = scrollY; then = performance.now(); frame = requestAnimationFrame(step); }
    }, { rootMargin: '80px' }).observe(band);
    addEventListener('resize', measure);
    document.fonts.ready.then(measure);
  }

  if (mouse && !calm) {
    // Hero icons drift with the pointer
    const hero = $('.hero'), floats = $$('.float');
    hero.addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      floats.forEach((f, i) => { const d = 18 + i * 9; f.style.translate = `${-x * d}px ${-y * d}px`; });
    });
    hero.addEventListener('pointerleave', () => floats.forEach(f => { f.style.translate = ''; }));
  }

  // ---------- Projects: filters + curved strip ----------
  // Cards stand on the inside of a cylinder: the middle is far away, the sides come towards you
  const stage = $('#projects'), cards = $$('.proj', stage), chips = $$('.chip'), ctrl = $('#ctrl');
  const [prevBtn, playBtn, nextBtn] = $$('button', ctrl);
  const SPEED = 42, GAP = 16; // pixels per second, pixels between cards
  let filter = 'all', slots = [], loop = false, fits = false, pos = 0, goal = null, dir = 1, speed = 0, fling = 0;
  let step = 326, radius = 1500, playing = !calm, hover = false, hold = 0, drag = null, near = false, tick = 0, shown = 0;
  const matches = (p, f) => f === 'all' || p.dataset.c.split(' ').includes(f);
  const mod = (v, n) => ((v % n) + n) % n;
  const limit = v => loop ? v : clamp(v, 0, slots.length - 1);

  const place = () => {
    const n = slots.length;
    slots.forEach((p, i) => {
      let d = i - pos;
      if (loop) d = mod(d + n / 2, n) - n / 2;
      const a = d * step / radius, on = Math.abs(a) < .95;
      p.style.visibility = on ? '' : 'hidden';
      if (Math.abs(a) < 1.3) $('img', p).loading = 'eager';
      if (on) p.style.transform = `translate(-50%,-50%) translate3d(${radius * Math.sin(a)}px,0,${radius * (1 - Math.cos(a))}px) rotateY(${-a}rad)`;
    });
  };
  const build = () => {
    $$('.copy', stage).forEach(p => p.remove());
    const list = cards.filter(p => matches(p, filter)), vw = stage.clientWidth;
    cards.forEach(p => { p.classList.toggle('hide', !list.includes(p)); p.style.height = ''; });
    step = list[0].offsetWidth + GAP; radius = vw < 700 ? 800 : 1500;
    // Few projects: show them once. Otherwise repeat the set until it fills the screen
    loop = list.length > 3; fits = !loop && list.length * step < vw;
    slots = [...list];
    while (loop && slots.length * step < vw + step * 3) list.forEach(p => {
      const copy = p.cloneNode(true);
      copy.classList.add('copy'); copy.setAttribute('aria-hidden', 'true');
      $$('a', copy).forEach(l => { l.tabIndex = -1; });
      stage.append(copy); slots.push(copy);
    });
    const tall = Math.max(...list.map(p => p.offsetHeight)), edge = Math.min(vw / 2 / radius / 1.12, .9), depth = parseFloat(getComputedStyle(stage).perspective);
    slots.forEach(p => { p.style.height = tall + 'px'; });
    stage.style.height = tall * depth / (depth - radius * (1 - Math.cos(edge))) + 24 + 'px';
    ctrl.hidden = fits;
    pos = fits ? (list.length - 1) / 2 : limit(pos);
    place();
  };
  const run = t => {
    const dt = Math.min(t - tick, 50) / 1000; tick = t;
    if (drag) { /* the pointer moves the strip */ }
    else if (goal !== null) {
      pos += (goal - pos) * Math.min(dt * 7, 1);
      if (Math.abs(goal - pos) < .002) { pos = goal; goal = null; }
    } else if (!fits) {
      const want = playing && !hover && t > hold ? SPEED / step * dir : 0;
      speed += (want - speed) * Math.min(dt * 4, 1); fling *= Math.exp(-dt * 3.5);
      pos += (speed + fling) * dt;
      if (!loop && (pos <= 0 || pos >= slots.length - 1)) { dir = pos <= 0 ? 1 : -1; pos = limit(pos); speed = fling = 0; }
    }
    if (pos !== shown) { place(); shown = pos; }
    if (near) requestAnimationFrame(run);
  };
  stage.classList.remove('grid', 'g3'); stage.classList.add('curve');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !near) { near = true; tick = performance.now(); requestAnimationFrame(run); } else near = e.isIntersecting;
  }, { rootMargin: '200px' }).observe(stage);

  const go = by => { fling = 0; goal = limit(Math.round(goal ?? pos) + by); hold = performance.now() + 3000; };
  prevBtn.addEventListener('click', () => go(-1)); nextBtn.addEventListener('click', () => go(1));
  const showPlay = () => {
    playBtn.setAttribute('aria-label', playing ? 'Pause slider' : 'Play slider');
    playBtn.firstElementChild.className = 'fa-solid fa-' + (playing ? 'pause' : 'play');
  };
  playBtn.addEventListener('click', () => { playing = !playing; hold = 0; showPlay(); }); showPlay();

  // Hover pauses, drag or swipe moves, keyboard focus brings a card to the middle
  if (mouse) { stage.addEventListener('pointerenter', () => { hover = true; }); stage.addEventListener('pointerleave', () => { hover = false; }); }
  stage.addEventListener('dragstart', e => e.preventDefault());
  let press = null, moved = false;
  stage.addEventListener('pointerdown', e => { if (e.button || fits) return; moved = false; press = { x: e.clientX, pos, last: e.clientX, at: e.timeStamp, v: 0 }; });
  stage.addEventListener('pointermove', e => {
    if (!press) return;
    const dx = e.clientX - press.x;
    if (!drag && Math.abs(dx) > 6) { drag = press; goal = null; fling = speed = 0; moved = true; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); }
    if (!drag) return;
    const dt = e.timeStamp - press.at;
    if (dt > 0) press.v = .7 * press.v + .3 * (press.last - e.clientX) / dt * 1000 / step;
    press.last = e.clientX; press.at = e.timeStamp;
    pos = limit(press.pos - dx / step);
  });
  const drop = e => {
    if (drag) { fling = e.timeStamp - press.at < 80 ? clamp(press.v, -8, 8) : 0; hold = performance.now() + 1500; }
    press = drag = null; stage.classList.remove('drag');
  };
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, drop));
  stage.addEventListener('click', e => {
    const link = e.target.closest('a');
    // A drag is not a click, and projects without a live link (href="#") must not jump to the top
    if (moved || (link && link.getAttribute('href') === '#')) e.preventDefault();
    moved = false;
  }, true);
  stage.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible') || fits) return;
    const i = slots.indexOf(e.target.closest('.proj')), n = slots.length;
    if (i >= 0) { goal = loop ? pos + mod(i - pos + n / 2, n) - n / 2 : i; hold = performance.now() + 6000; }
  });
  let wide = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; build(); } });
  document.fonts.ready.then(build);

  // Service cards open the project list on their own filter
  $$('[data-work]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    chips.find(c => c.dataset.f === a.dataset.work).click();
    requestAnimationFrame(() => $('#browse').scrollIntoView());
  }));
  chips.forEach(chip => {
    const count = document.createElement('sup');
    count.textContent = cards.filter(p => matches(p, chip.dataset.f)).length;
    chip.append(count);
    chip.addEventListener('click', () => {
      chips.forEach(c => { c.classList.toggle('on', c === chip); c.setAttribute('aria-pressed', c === chip); });
      filter = chip.dataset.f; pos = 0; goal = null; fling = speed = 0; dir = 1; build(); queue();
      if (!calm) stage.animate([{ opacity: 0, translate: '80px 0' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: EASE });
    });
  });
  build();

  // Fallback if an image fails to load: project shots show the project name instead
  addEventListener('error', ({ target: img }) => {
    if (!(img instanceof HTMLImageElement)) return;
    const shot = img.closest('.shot');
    if (shot) { shot.dataset.name = img.alt; shot.classList.add('noimg'); return; }
    img.removeAttribute('src'); img.style.background = 'linear-gradient(135deg,#1f4bff,#000)';
  }, true);

  // Contact form validation
  const form = $('#form'), status = $('#status');
  const rules = {
    name: v => v.trim().length > 1 || 'Enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
    phone: v => !v.trim() || /^[+\d][\d\s()-]{6,}$/.test(v.trim()) || 'Enter a valid phone number.',
    message: v => v.trim().length > 9 || 'Write at least 10 characters.'
  };
  form.addEventListener('submit', e => {
    e.preventDefault(); let ok = true; status.textContent = '';
    $$('.err', form).forEach(n => n.remove());
    Object.keys(rules).forEach(k => {
      const f = form.elements[k], r = rules[k](f.value);
      f.classList.toggle('bad', r !== true);
      if (r !== true) { ok = false; f.insertAdjacentHTML('afterend', `<span class="err">${r}</span>`); }
    });
    if (!ok) return;
    if (form.elements.botcheck.checked) return; // spam bot filled the hidden field
    if (ACCESS_KEY.startsWith('PASTE')) { status.className = 'bad-msg'; status.textContent = 'Form is not connected yet: add your Web3Forms access key in js/script.js.'; return; }

    const btn = form.querySelector('button[type=submit]'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending...'; status.className = ''; status.textContent = '';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        from_name: 'Portfolio Website',
        subject: 'New enquiry from ' + form.elements.name.value,
        name: form.elements.name.value, email: form.elements.email.value,
        phone: form.elements.phone.value || 'Not given',
        message: form.elements.message.value
      })
    })
      .then(r => r.json())
      .then(d => {
        if (!d.success) throw new Error(d.message);
        status.textContent = 'Message sent. I will reply within 24 hours.'; form.reset();
      })
      .catch(err => {
        console.error('Form error:', err);
        status.className = 'bad-msg';
        status.textContent = 'Could not send (' + (err.message || 'unknown error') + '). Please email me directly at ' + CONTACT_EMAIL + '.';
      })
      .finally(() => { btn.disabled = false; btn.textContent = label; });
  });


  // Clear a field's error as soon as the visitor edits it
  form.addEventListener('input', e => {
    const f = e.target; f.classList.remove('bad');
    const n = f.nextElementSibling; if (n && n.classList.contains('err')) n.remove();
  });

  $('#yr').textContent = new Date().getFullYear();
})();



document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

document.addEventListener('keydown', function(e) {

    // Disable F12
    if (e.key === 'F12') {
        e.preventDefault();
    }

    // Disable Ctrl + Shift + I
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
    }

    // Disable Ctrl + Shift + J
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
    }

    // Disable Ctrl + U
    if (e.ctrlKey && e.key.toLowerCase() === 'u') {
        e.preventDefault();
    }

    // Disable Ctrl + Shift + C
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
    }

});
