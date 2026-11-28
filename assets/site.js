{
  const d = document;

  // Theme toggle (dark by default)
  const tb = d.querySelector('.theme-btn');
  if (tb) {
    const set = t => { d.documentElement.dataset.theme = t; tb.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme'); };
    set(d.documentElement.dataset.theme || 'dark');
    tb.addEventListener('click', () => { const t = d.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; set(t); try { localStorage.setItem('theme', t); } catch {} });
  }

  // Mobile menu
  const nav = d.querySelector('.nav');
  const btn = d.querySelector('.menu-btn');
  if (nav && btn) {
    const close = () => { nav.removeAttribute('data-open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; };
    btn.addEventListener('click', () => {
      const open = nav.toggleAttribute('data-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
    nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', close));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.hasAttribute('data-open')) { close(); btn.focus(); } });
  }

  // Active-section indicator
  const links = [...d.querySelectorAll('.nav-links a[href^="#"]')];
  const ind = d.querySelector('.nav-ind');
  const list = d.querySelector('.nav-links');
  if (links.length && ind && list) {
    const place = a => {
      if (!a) { ind.style.opacity = '0'; return; }
      const r = a.getBoundingClientRect(), p = list.getBoundingClientRect();
      ind.style.transform = `translateX(${r.left - p.left + 14}px) scaleX(${r.width - 28})`;
      ind.style.opacity = '1';
    };
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    let current = null;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) current = en.target.id; });
      links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + current)));
      place(map.get(current));
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = d.getElementById(id); if (s) io.observe(s); });
    addEventListener('resize', () => place(map.get(current)));
  }

  // Drawing index: image follows the pointer (desktop only)
  const peek = d.querySelector('.peek');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (peek && fine) {
    const img = peek.querySelector('img');
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      peek.style.setProperty('--x', x + 'px'); peek.style.setProperty('--y', y + 'px');
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    d.querySelectorAll('.index a[data-peek]').forEach(a => {
      a.addEventListener('pointerenter', e => {
        img.src = a.dataset.peek; img.alt = '';
        tx = x = e.clientX + 24; ty = y = e.clientY - 120;
        peek.setAttribute('data-on', '');
      });
      a.addEventListener('pointermove', e => {
        tx = Math.min(e.clientX + 24, innerWidth - 300); ty = e.clientY - 120;
        if (!raf) raf = requestAnimationFrame(tick);
      });
      a.addEventListener('pointerleave', () => peek.removeAttribute('data-on'));
    });
  }

  // Copy email with feedback
  d.querySelectorAll('.copy-btn').forEach(b => {
    const label = b.querySelector('span');
    const msg = d.getElementById(b.getAttribute('aria-describedby'));
    b.addEventListener('click', async () => {
      const text = b.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        b.dataset.state = 'done'; label.textContent = 'Copied';
        if (msg) msg.textContent = text + ' copied to clipboard.';
      } catch {
        if (msg) msg.textContent = 'Copy blocked here. The address is ' + text + '.';
      }
      clearTimeout(b._t);
      b._t = setTimeout(() => { delete b.dataset.state; label.textContent = 'Copy email'; }, 1800);
    });
  });

  // Leader-line lengths for the draw-on animation
  d.querySelectorAll('.dims .ld').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 'px'));

  // SSD chart, drawn at real pixel size
  const s = d.querySelector('#ssdchart');
  if (s) {
    const pts = [[25, 48.11, 48.15], [30, 51.91, 51.95], [40, 59.36, 59.42], [50, 66.93, 67.01]];
    const draw = () => {
      const W = s.clientWidth, H = s.clientHeight; if (!W) return;
      const m = { l: 40, r: 12, t: 26, b: 40 };
      const x = t => m.l + (t - 25) / 25 * (W - m.l - m.r), y = v => m.t + (70 - v) / 25 * (H - m.t - m.b);
      let g = '';
      for (const v of [45, 55, 65]) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--border)"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
      for (const [t] of pts) g += `<text x="${x(t)}" y="${H - m.b + 18}" text-anchor="middle">${t}</text>`;
      const line = i => pts.map(p => `${x(p[0])},${y(p[i])}`).join(' ');
      g += `<polyline points="${line(1)}" fill="none" stroke="var(--text-2)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
      g += `<polyline points="${line(2)}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
      g += pts.map(p => `<circle cx="${x(p[0])}" cy="${y(p[2])}" r="3.5" fill="var(--accent)"/>`).join('');
      g += `<text x="${m.l}" y="14" style="fill:var(--accent)">Junction</text><text x="${m.l + 76}" y="14">Case, dashed</text>`;
      g += `<text x="${(W + m.l) / 2}" y="${H - 6}" text-anchor="middle">Thermal design power (W)</text>`;
      s.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
    };
    const ro = new ResizeObserver(draw); ro.observe(s);
  }
}
