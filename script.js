/* Ahmed Naveed, portfolio. No dependencies. */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Single entrance moment */
  root.classList.add('js');
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));

  /* 2. Header border on scroll */
  const header = document.querySelector('.site-header');
  const bar = document.getElementById('progress');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* 3. Mobile menu */
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* 4. Active nav link */
  const links = [...nav.querySelectorAll('a')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.setAttribute('aria-current', String(l.hash === '#' + entry.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((l) => { const s = document.querySelector(l.hash); if (s) spy.observe(s); });

  /* 5. Code editor tabs (arrow keys supported); cycles once on load until the visitor interacts */
  const tabs = [...document.querySelectorAll('.ed-tabs [role="tab"]')];
  let touched = false;
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { touched = true; select(t); });
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
    });
  });
  if (!reduceMotion) {
    let i = 0;
    const timer = setInterval(() => {
      if (touched || ++i >= tabs.length) return clearInterval(timer);
      select(tabs[i]);
    }, 4200);
  }

  /* 6. Contact form: validate, then open the visitor's email app with the message filled in */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  const fields = {
    name: { el: form.elements.name, err: document.getElementById('e-name'), ok: (v) => v.trim().length > 1 },
    email: { el: form.elements.email, err: document.getElementById('e-email'), ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
    message: { el: form.elements.message, err: document.getElementById('e-msg'), ok: (v) => v.trim().length > 4 },
  };
  const check = (f) => {
    const valid = f.ok(f.el.value);
    f.el.setAttribute('aria-invalid', String(!valid));
    f.err.hidden = valid;
    if (!valid) f.el.setAttribute('aria-describedby', f.err.id); else f.el.removeAttribute('aria-describedby');
    return valid;
  };
  Object.values(fields).forEach((f) => f.el.addEventListener('blur', () => { if (f.el.value) check(f); }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = Object.values(fields).map(check);
    if (results.includes(false)) {
      Object.values(fields).find((f) => f.el.getAttribute('aria-invalid') === 'true').el.focus();
      note.textContent = '';
      return;
    }
    const subject = `${form.elements.type.value}: ${form.elements.name.value.trim()}`;
    const body = `${form.elements.message.value.trim()}\n\n${form.elements.name.value.trim()}\n${form.elements.email.value.trim()}`;
    window.location.href = `mailto:ahmedmalik2644475@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email app should open with the message ready to send. If it doesn\'t, email ahmedmalik2644475@gmail.com directly.';
  });

  /* 7. Year */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
