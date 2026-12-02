(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header state
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const btn = $('#menuBtn'), nav = $('#nav');
  const closeMenu = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menú'); };
  btn.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('a', nav).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // Active section in nav
  const links = $$('.nav a:not(.btn):not(.nav__li)');
  const map = new Map(links.filter(a => a.getAttribute('href').startsWith('#')).map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && map.has(en.target.id)) {
        links.forEach(l => l.classList.remove('is-active'));
        map.get(en.target.id).classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['perfil', 'trayectoria', 'practica', 'notariado', 'contacto'].forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });

  // Reveal
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 90}ms`; io.observe(el); });

  // Diamond step numbers already in markup
  // Agendar cita
  const form = $('#form'), done = $('#done');
  const rules = {
    nombre: v => v.trim().length >= 3 || 'Ingrese su nombre.',
    tel: v => v.replace(/\D/g, '').length >= 8 || 'Ingrese un número válido (mínimo 8 dígitos).'
  };
  const check = el => {
    const r = rules[el.name](el.value);
    const f = el.closest('.field');
    f.classList.toggle('invalid', r !== true);
    $('.err', f).textContent = r === true ? '' : r;
    el.setAttribute('aria-invalid', r !== true);
    return r === true;
  };
  $$('input', form).forEach(el => {
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('invalid')) check(el); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const els = $$('input', form);
    if (!els.map(check).every(Boolean)) { els.find(el => el.getAttribute('aria-invalid') === 'true').focus(); return; }
    const msg = `Hola Lic. Mariano Yaxón, deseo agendar una cita.\n\nNombre: ${$('#nombre').value.trim()}\nTeléfono: ${$('#tel').value.trim()}`;
    $('#sendWa').href = `https://wa.me/50235726405?text=${encodeURIComponent(msg)}`;
    form.hidden = true; done.hidden = false;
    $('#sendWa').focus();
  });
  $('#again').addEventListener('click', () => { done.hidden = true; form.hidden = false; $('#nombre').focus(); });

  // Redes sociales: coloque aquí los enlaces reales cuando estén disponibles
  const SOCIAL = {
    li: 'https://www.linkedin.com/in/mariano-yax%C3%B3n-97a579394',
    fb: '',
    ig: '',
    x: ''
  };
  $$('[data-social]').forEach(a => {
    const url = SOCIAL[a.dataset.social];
    if (url) a.href = url;
    else { a.removeAttribute('target'); a.addEventListener('click', e => e.preventDefault()); }
  });

  $('#yr').textContent = new Date().getFullYear();

})();
