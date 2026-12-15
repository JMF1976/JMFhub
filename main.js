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
  const play = () => { clearInterval(timer); if (!calm) timer = setInterval(() => go(i + 1), 12000); };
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
  // reserva a altura da frase mais longa: o título não muda de linhas e a página não pula
  const h1 = tw.closest('h1');
  const fit = () => {
    const cur = tw.textContent; h1.style.minHeight = '';
    let m = 0; for (const x of words) { tw.textContent = x; m = Math.max(m, h1.offsetHeight); }
    tw.textContent = cur; h1.style.minHeight = m + 'px';
  };
  fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
  if (calm) tw.textContent = words[0];
  else {
    let w = 0, c = 0, del = false;
    const tick = () => {
      const word = words[w];
      c += del ? -1 : 1;
      tw.textContent = word.slice(0, c);
      let wait = del ? 55 : 95;
      if (!del && c === word.length) { del = true; wait = 4000; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      setTimeout(tick, wait);
    };
    tick();
  }
}

// Cérebro de partículas no fundo do topo (canvas 2D, sem bibliotecas)
const cv = $('.hero .brain'), slidesBox = $('.hero .slides');
if (cv) {
  const ctx = cv.getContext('2d');
  const small = innerWidth < 700, N = small ? 2200 : 6000, P = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const side = Math.random() > .5 ? -1 : 1, th = Math.PI * 2 * Math.random(), ph = Math.acos(2 * Math.random() - 1);
    const r = 1.3 + Math.random() * .12;
    let x = r * Math.sin(ph) * Math.cos(th) * .75, y = r * Math.sin(ph) * Math.sin(th) * 1.1, z = r * Math.cos(ph) * 1.45;
    x += side * .52; x = side * Math.max(side * x, .22);
    const fold = .16 * Math.sin(x * 10) * Math.cos(y * 10) * Math.sin(z * 10);
    P[i * 3] = x + fold; P[i * 3 + 1] = y + fold; P[i * 3 + 2] = z + fold;
  }
  // furta-cor: 8 faixas em tons de azul que mudam com o tempo
  // buffers fixos por faixa: nada é alocado a cada quadro (evita pausas do coletor de lixo)
  const COL = new Array(8), BUF = Array.from({ length: 8 }, () => new Float32Array(N * 3)), CNT = new Int32Array(8);
  let W = 0, H = 0, d = 1, on = true;
  let tr = 0;
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight, dd = Math.min(devicePixelRatio, 2);
    if (w === W && h === H && dd === d) return; // redimensionar limpa o canvas: só quando muda de verdade
    d = dd; W = w; H = h; cv.width = W * d; cv.height = H * d;
    if (slidesBox) tr = slidesBox.getBoundingClientRect().right - cv.getBoundingClientRect().left;
  };
  const ro = new ResizeObserver(size); ro.observe(cv);
  const vis = new IntersectionObserver(([e]) => { on = e.isIntersecting; }); vis.observe(cv);
  const draw = t => {
    // só gira no eixo vertical: sem inclinação, para o cérebro não subir e descer
    const a = Math.PI * 2 * t / 24, ca = Math.cos(a), sa = Math.sin(a);
    const cx = W * (small ? .62 : .77), cy = H * (small ? .62 : .5), sc = Math.min(W * (small ? .8 : .3) / 2.6, H * (small ? .6 : .5) / 3.2);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    CNT.fill(0);
    for (let i = 0; i < N; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const y2 = y, z2 = z1;
      const k = 9 / (9 - z2), w = Math.sin(x * 1.5 + y * 1.5 + a * 6);
      const j = (w + 1) * 3.5 | 0, B = BUF[j], o = CNT[j]; B[o] = cx + x1 * sc * k; B[o + 1] = cy - y2 * sc * k; B[o + 2] = k; CNT[j] = o + 3;
    }
    for (let j = 0; j < 8; j++) COL[j] = `hsl(${208 + 26 * Math.sin(j * .9 + t * .7)},95%,${60 + 16 * Math.sin(j * 1.3 - t * .9)}%)`;
    ctx.globalAlpha = .8;
    for (let j = 0; j < 8; j++) {
      const b = BUF[j], m = CNT[j]; ctx.fillStyle = COL[j];
      for (let i = 0; i < m; i += 3) { const s = 1.5 * b[i + 2]; ctx.fillRect(b[i] - s / 2, b[i + 1] - s / 2, s, s); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // nome no centro do cérebro
    ctx.font = `800 ${Math.round(sc * .5)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const w1 = ctx.measureText('JMF').width, w2 = ctx.measureText('hub').width, x0 = cx - (w1 + w2) / 2;
    // fios saem das bordas do nome (desenhados antes do texto, que fica por cima)
    if (orb.length && innerWidth >= 1100) ring(t, cx, cy, sc, (w1 + w2) / 2 + 8, sc * .3);
    ctx.shadowColor = 'rgba(45,81,141,.95)'; ctx.shadowBlur = sc * .35;
    ctx.fillStyle = '#fff'; ctx.fillText('JMF', x0, cy);
    ctx.fillStyle = '#B4BDC6'; ctx.fillText('hub', x0 + w1, cy);
    ctx.shadowBlur = 0;
  };
  // Portfólio orbitando o cérebro, ligado por fios com um sinal saindo do cérebro para cada card
  const orb = $$('.orbit a');
  let hold = 0, ot = 0, last = 0;
  orb.forEach(a => { a.addEventListener('pointerenter', () => hold = 1); a.addEventListener('pointerleave', () => hold = 0); a.addEventListener('focus', () => hold = 1); a.addEventListener('blur', () => hold = 0); });
  const ring = (t, cx, cy, sc, hw, hh) => {
    ot += hold ? 0 : Math.min(t - last, .1); last = t;
    const R = Math.max(sc * 1.7, Math.min(W - cx - 100, cx - tr - 100, sc * 2.6)), n = orb.length;
    ctx.lineWidth = 1.6;
    orb.forEach((a, i) => {
      const th = ot * .18 + i * Math.PI * 2 / n, z = Math.sin(th);
      const x = cx + Math.cos(th) * R, y = cy + z * R * .8 - Math.cos(th) * R * .08;
      const f = (z + 1) / 2, dx = x - cx, dy = y - cy, q = Math.min(hw / (Math.abs(dx) || 1e-6), hh / (Math.abs(dy) || 1e-6)), sx = cx + dx * q, sy = cy + dy * q;
      ctx.strokeStyle = `rgba(255,255,255,${.3 + .55 * f})`;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke();
      const p = (t * .5 + i / n) % 1;
      ctx.fillStyle = `rgba(255,255,255,${.6 + .4 * f})`;
      ctx.beginPath(); ctx.arc(sx + (x - sx) * p, sy + (y - sy) * p, 3, 0, 7); ctx.fill();
      a.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${.82 + .18 * f})`;
      a.style.opacity = .45 + .55 * f; a.style.zIndex = z > 0 ? 2 : 0;
    });
  };
  if (calm) { requestAnimationFrame(() => { size(); draw(3); }); }
  else {
    // relógio próprio: avança no máximo 1/30 s por quadro, então um quadro lento ou a volta da aba não dão salto
    let clk = 0, prev = 0;
    const loop = now => {
      requestAnimationFrame(loop);
      const dt = prev ? Math.min((now - prev) / 1000, 1 / 30) : 0; prev = now;
      if (on && !document.hidden && W) { clk += dt; draw(clk); }
    };
    requestAnimationFrame(loop);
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
