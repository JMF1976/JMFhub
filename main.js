{
document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Hello bar
const hello = $('.hello');
try { if (sessionStorage.getItem('hello-off')) hello?.remove(); } catch {}
$('.hello button')?.addEventListener('click', () => {
  hello.remove();
  try { sessionStorage.setItem('hello-off', '1'); } catch {}
});

// Menu mobile + dropdown
const menu = $('.menu');
$('.burger')?.addEventListener('click', e => {
  const open = menu.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
$$('.has-drop > button').forEach(b => b.addEventListener('click', () => {
  const li = b.parentElement, open = li.classList.toggle('open');
  b.setAttribute('aria-expanded', open);
}));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') $$('.has-drop.open').forEach(li => { li.classList.remove('open'); li.firstElementChild.setAttribute('aria-expanded', false); });
});

// Sticky nav sólido + back to top
const nav = $('.nav'), top = $('.top');
const onScroll = () => {
  const y = scrollY;
  nav?.classList.toggle('solid', y > 40);
  top?.classList.toggle('show', y > 600);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
top?.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

// Hero slider com fade
const slides = $$('.slide');
if (slides.length) {
  const dots = $('.dots');
  let i = 0, timer;
  dots.innerHTML = slides.map((_, n) => `<button type="button" aria-label="Destaque ${n + 1}"></button>`).join('');
  const btns = $$('button', dots);
  const go = n => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i); });
    btns.forEach((b, k) => b.setAttribute('aria-current', k === i));
  };
  const play = () => { clearInterval(timer); if (!calm) timer = setInterval(() => go(i + 1), 6500); };
  btns.forEach((b, k) => b.addEventListener('click', () => { go(k); play(); }));
  const hero = $('.hero');
  hero.addEventListener('mouseenter', () => clearInterval(timer));
  hero.addEventListener('mouseleave', play);
  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { go(i + 1); play(); }
    if (e.key === 'ArrowLeft') { go(i - 1); play(); }
  });
  go(0); play();
}

// Typewriter (rotator de frases)
const tw = $('.type');
if (tw) {
  const words = tw.dataset.words.split('|');
  if (calm) tw.textContent = words[0];
  else {
    let w = 0, c = 0, del = false;
    const tick = () => {
      const word = words[w];
      c += del ? -1 : 1;
      tw.textContent = word.slice(0, c);
      let wait = del ? 40 : 85;
      if (!del && c === word.length) { del = true; wait = 1800; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      setTimeout(tick, wait);
    };
    tick();
  }
}

// Spotlight seguindo o mouse (hero e cards)
$$('.hero').forEach(h => h.addEventListener('pointermove', e => {
  const r = h.getBoundingClientRect();
  h.style.setProperty('--mx', `${e.clientX - r.left}px`);
  h.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

if (fine && !calm) {
  // Botão magnético
  $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  // Tilt card + luz interna
  $$('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg)`;
      c.style.setProperty('--cx', `${x * 100}%`); c.style.setProperty('--cy', `${y * 100}%`);
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  // Cursor personalizado
  document.body.classList.add('cc');
  const c1 = document.createElement('div'), c2 = document.createElement('div');
  c1.className = 'cur'; c2.className = 'cur2';
  document.body.append(c1, c2);
  let x = 0, y = 0, x2 = 0, y2 = 0;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; c1.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
  const follow = () => { x2 += (x - x2) * .18; y2 += (y - y2) * .18; c2.style.transform = `translate(${x2}px,${y2}px)`; requestAnimationFrame(follow); };
  follow();
  document.addEventListener('pointerover', e => c2.classList.toggle('big', !!e.target.closest('a,button,.tilt,input,select,textarea')));
}

// Scroll reveal + máscara + contadores (um observer só)
const count = el => {
  const end = +el.dataset.to, t0 = performance.now(), dur = 1600;
  const step = t => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(end * (1 - (1 - k) ** 3)) + (el.dataset.suf || '');
    if (k < 1) requestAnimationFrame(step);
  };
  calm ? el.textContent = end + (el.dataset.suf || '') : requestAnimationFrame(step);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add('in');
  if (el.dataset.to) count(el);
  io.unobserve(el);
}), { threshold: .2 });
$$('.rv,.mask,[data-to]').forEach(el => io.observe(el));

// Parallax das esferas
const orbs = $$('[data-speed]');
if (orbs.length && !calm) {
  const par = () => orbs.forEach(o => {
    const r = o.parentElement.getBoundingClientRect();
    o.style.transform = `translateY(${(r.top - innerHeight / 2) * +o.dataset.speed}px)`;
  });
  addEventListener('scroll', par, { passive: true }); par();
}

// Scrollytelling com painel fixo
const pin = $('.story .pin');
if (pin) {
  const num = $('b', pin), lab = $('span', pin);
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.step').forEach(s => s.classList.toggle('on', s === e.target));
    num.textContent = e.target.dataset.n; lab.textContent = $('h3', e.target).textContent;
  }), { rootMargin: '-45% 0px -45% 0px' });
  $$('.step').forEach(s => so.observe(s));
}

// Formulário: sem servidor. Monta a mensagem e abre WhatsApp ou e-mail.
const form = $('#form');
if (form) {
  const pre = new URLSearchParams(location.search).get('assunto');
  if (pre && [...form.assunto.options].some(o => o.value === pre)) form.assunto.value = pre;
  const clean = v => String(v).replace(/[<>]/g, '').trim().slice(0, 600);
  const text = () => {
    const d = new FormData(form);
    return `Olá, JMFhub! Sou ${clean(d.get('nome'))}${d.get('empresa') ? ` (${clean(d.get('empresa'))})` : ''}.\nInteresse: ${clean(d.get('assunto'))}\n${clean(d.get('msg'))}\nContato: ${clean(d.get('fone'))} ${clean(d.get('email'))}`;
  };
  const out = $('#form-out');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    if (form.website.value) return; // honeypot anti-spam
    const via = e.submitter?.value;
    const url = via === 'mail'
      ? `mailto:adm@jmfhub.com.br?subject=${encodeURIComponent('Contato pelo site - ' + clean(form.assunto.value))}&body=${encodeURIComponent(text())}`
      : `https://wa.me/5581988530871?text=${encodeURIComponent(text())}`;
    out.textContent = 'Abrindo o aplicativo… Se não abrir, fale pelo (81) 98853-0871 ou adm@jmfhub.com.br.';
    location.href = url;
  });
}

// Logo animada: troca a estática depois que a página carrega (não atrasa a abertura)
const logo = $('img[data-anim]');
if (logo && !calm) addEventListener('load', () => {
  const im = new Image();
  im.onload = () => { logo.src = im.src; };
  im.src = logo.dataset.anim;
});

const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
}
