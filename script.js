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

  // Scroll reveal + skill bars
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal, .skill').forEach(el => io.observe(el));

  // Project filters
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.remove('on')); chip.classList.add('on');
    const f = chip.dataset.f;
    $$('.proj').forEach(p => p.classList.toggle('hide', f !== 'all' && !p.dataset.c.split(' ').includes(f)));
  }));

  // Fallback if a remote image fails to load
  $$('img').forEach(img => img.addEventListener('error', () => {
    img.removeAttribute('src'); img.style.background = 'linear-gradient(135deg,#1f4bff,#000)';
  }));

  // Contact form validation
  const form = $('#form'), status = $('#status');
  const rules = {
    name: v => v.trim().length > 1 || 'Enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
    subject: v => v.trim().length > 2 || 'Enter a subject.',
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
        subject: 'New enquiry: ' + form.elements.subject.value,
        name: form.elements.name.value, email: form.elements.email.value,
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



// document.addEventListener('contextmenu', function(e) {
//     e.preventDefault();
// });

// document.addEventListener('keydown', function(e) {

//     // Disable F12
//     if (e.key === 'F12') {
//         e.preventDefault();
//     }

//     // Disable Ctrl + Shift + I
//     if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
//         e.preventDefault();
//     }

//     // Disable Ctrl + Shift + J
//     if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'j') {
//         e.preventDefault();
//     }

//     // Disable Ctrl + U
//     if (e.ctrlKey && e.key.toLowerCase() === 'u') {
//         e.preventDefault();
//     }

//     // Disable Ctrl + Shift + C
//     if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'c') {
//         e.preventDefault();
//     }

// });
