import { Fragment, Suspense, lazy, useEffect, useRef, useState } from 'react';
import data from './data.json';
import TechText from './rb/TechText.jsx';
import CountUp from './rb/CountUp.jsx';
import DecryptedText from './rb/DecryptedText.jsx';
import SpotlightCard from './rb/SpotlightCard.jsx';
import GlareHover from './rb/GlareHover.jsx';
import Magnet from './rb/Magnet.jsx';
import AnimatedContent from './rb/AnimatedContent.jsx';
import StaggeredMenu from './rb/StaggeredMenu.jsx';
import TargetCursor from './rb/TargetCursor.jsx';
const DotGrid = lazy(() => import('./rb/DotGrid.jsx'));

const { projects: P, dims: DIMS, certs: CERTS, flag: FLAG, caseExtra: CASE_EXTRA, labelled } = data;
const LABELLED = new Set(labelled);
const EMAIL = 'Kevinspmathew@gmail.com';
/* Elements the TargetCursor brackets lock onto. The innermost match wins, so a figure inside a
   section frames the figure, a stat frames its own cell, and so on down the page. */
const CURSOR_TARGETS = [
  // controls and links
  '.btn', '.theme-btn', '.sm-toggle', '.sm-panel-item', '.sm-socials-link', '.sm-socials-title', '.brand',
  '.case-card', '.index a', '.index thead th', '.link', '.back', '.next a', '.email', '.foot a', '.foot span', 'video',
  // hero
  '.kicker', '.tech-line', '.t-hero', '.hero .role', '.hero-side > p', '.plate .callout', '.plate', '.plate-note > span', '.figs > div',
  // section heads and sheets
  '.sec-head h2', '.sec-head p', '.sheet h3', '.sheet .lede', '.specs > div', '.tb',
  '.gal figure', '.chart', '.bars .bar', '.flow > span', '.blocks > div:not(.gal)',
  // case studies
  '.case-top .lede', '.case-cover', '.case-body h2', '.case-body .txt > p', '.case-figs figure',
  // profile, certificates, contact, 404
  '.col-h', '.cols3 li', '.cert .glare-hover', '.cert figcaption', '.contact h2', '.contact .lede', '.lost h1', '.lost .lede'
].join(', ');
const ACCENT = '#f08a3c';
const byId = Object.fromEntries(P.map((p, i) => [p.id, { ...p, i }]));
/* path prefix to the site root: '' on the home page, '../' on case pages, '/' on the 404 page */
let R = '';
const num = i => `S-${String(i + 1).padStart(2, '0')}`;

/* ---------- small helpers ---------- */
const useReducedMotion = () => {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    setR(m.matches);
    const on = () => setR(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return r;
};

const Icon = ({ d, box = 16 }) => (
  <svg viewBox={`0 0 ${box} ${box}`} fill="none" aria-hidden="true">{d}</svg>
);
const Arrow = () => <Icon d={<path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />} />;
const Back = () => <Icon d={<path d="M13 8H3M7 4 3 8l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />} />;
const Down = () => <Icon d={<path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />} />;
const Copy = () => <Icon d={<><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><path d="M10.5 3H4a1.5 1.5 0 0 0-1.5 1.5V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></>} />;

const Img = ({ name, alt, cls = '', eager = false }) => {
  const [w, h] = DIMS[name] || [1200, 800];
  return <img src={`${R}assets/img/${name}.webp`} width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={cls || undefined} />;
};

/* Number-aware figure: CountUp for plain numeric values, text otherwise */
const Figure = ({ v }) => {
  const m = /^(\d+(?:\.\d+)?)(\s?(?:\/ ?\d+|%|:1|\s?[A-Za-z·°]+.*)?)$/.exec(v.replace(/,/g, ''));
  if (!m || v.includes('–') || v.includes('×') || v.includes('·') && !v.includes('N·m')) return <>{v}</>;
  return <Counted v={v} m={m} />;
};

/* SSR and first paint show the real value; CountUp takes over only for figures still below the fold */
const Counted = ({ v, m }) => {
  const ref = useRef(null);
  const [anim, setAnim] = useState(false);
  useEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    if (r && r.top > innerHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches) setAnim(true);
  }, []);
  const n = parseFloat(m[1]);
  const dec = (m[1].split('.')[1] || '').length;
  if (!anim) return <span ref={ref}>{v}</span>;
  return <CountUp to={n} decimals={dec} separator={v.includes(',') ? ',' : ''} suffix={m[2] || ''} duration={1.4} />;
};

const CopyBtn = ({ primary = false, id }) => {
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState('');
  const t = useRef(0);
  const go = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setDone(true); setMsg(`${EMAIL} copied to clipboard.`); }
    catch { setMsg(`Copy blocked here. The address is ${EMAIL}.`); }
    clearTimeout(t.current); t.current = setTimeout(() => setDone(false), 1800);
  };
  return (<>
    <button className={`btn ${primary ? 'btn-primary' : 'btn-ghost'} copy-btn`} data-cursor-label={EMAIL} type="button" onClick={go} data-state={done ? 'done' : undefined} aria-describedby={id}>
      <Copy /><span>{done ? 'Copied' : 'Copy email'}</span>
    </button>
    <p className="toast" id={id} role="status" aria-live="polite">{msg}</p>
  </>);
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState('dark');
  useEffect(() => { setTheme(document.documentElement.dataset.theme || 'dark'); }, []);
  const flip = () => {
    const t = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t; setTheme(t);
    try { localStorage.setItem('theme', t); } catch { /* storage off */ }
  };
  return (
    <button className="theme-btn" type="button" onClick={flip} aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.5a6.5 6.5 0 0 0 0 13z" fill="currentColor" /></svg>
    </button>
  );
};

const useAccent = () => {
  const [accent, setAccent] = useState(ACCENT);
  useEffect(() => {
    const read = () => setAccent(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || ACCENT);
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return accent;
};

/* ---------- navigation (React Bits StaggeredMenu) ---------- */
const Nav = ({ home }) => {
  const base = home ? '' : `${R}index.html`;
  const accent = useAccent();
  const items = [
    { label: 'Selected work', ariaLabel: 'Selected work', link: `${base}#work` },
    { label: 'Project index', ariaLabel: 'Project index', link: `${base}#index` },
    { label: 'Profile', ariaLabel: 'Profile', link: `${base}#profile` },
    { label: 'Certificates', ariaLabel: 'Certificates', link: `${base}#certificates` },
    { label: 'Contact', ariaLabel: 'Contact', link: `${base}#contact` }
  ];
  const links = [
    { label: 'Email', link: `mailto:${EMAIL}` },
    { label: 'CV (PDF)', link: `${R}Kevin_Sibi_Mathew_CV.pdf`, external: true }
  ];
  return (<>
    <header className="nav">
      <div className="wrap">
        <a className="brand" href={`${R}index.html#top`} aria-label="Kevin Sibi Mathew, home"><span className="brand-mark" aria-hidden="true">KM</span><span>Kevin Sibi Mathew</span></a>
        <div className="nav-right"><ThemeToggle /><span className="sm-slot" aria-hidden="true" /></div>
      </div>
    </header>
    <StaggeredMenu isFixed position="right" items={items} socialItems={links} socialsTitle="Get in touch"
      displaySocials displayItemNumbering colors={['var(--elevated)', accent]} accentColor={accent}
      menuButtonColor="var(--text)" openMenuButtonColor="var(--text)" changeMenuColorOnOpen={false}
      className="site-menu" />
  </>);
};

/* ---------- home sections ---------- */
const CALLOUTS = [
  [[667, 267], [560, 150], [440, 150], 'l', 'Four-bar sampling arm', 'holds the auger vertical', 1050],
  [[842, 330], [900, 255], [960, 255], 'r', '40 cm auger', 'soil acquisition', 1190],
  [[800, 450], [880, 545], [960, 545], 'r', 'Payload funnels', 'feed four assays', 1310]
];

const Plate = () => {
  const ref = useRef(null);
  useEffect(() => { ref.current?.querySelectorAll('.ld').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 'px')); }, []);
  return (
    <figure className="plate enter" style={{ '--d': '120ms', marginBottom: 0 }}>
      <Img name="rudra-field" alt="Team RUDRA rover in field testing, with its soil-sampling arm, auger and payload funnels" eager />
      <svg ref={ref} className="dims" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {CALLOUTS.map(([a, b, c, , , , d], k) => (
          <g key={k}>
            <path className="ld" d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`} style={{ '--d': `${d}ms` }} />
            <circle className="ring" cx={a[0]} cy={a[1]} r="9" style={{ '--d': `${d}ms` }} />
            <circle className="dot" cx={a[0]} cy={a[1]} r="3" style={{ '--d': `${d}ms` }} />
          </g>
        ))}
      </svg>
      {CALLOUTS.map(([, , c, side, t, sub, d], k) => (
        <div key={k} className={`callout${side === 'l' ? ' callout-l' : ''}`} style={{ left: `${(c[0] / 12).toFixed(2)}%`, top: `${(c[1] / 8).toFixed(2)}%`, '--d': `${d + 380}ms` }}>
          <b>{t}</b><span>{sub}</span>
        </div>
      ))}
    </figure>
  );
};

/* Hero name: React Bits TechText, one canvas per line so both lines share one size.
   The server renders plain text; the canvases take over after hydration. */
const HeroTitle = () => {
  const [mounted, setMounted] = useState(false);
  const accent = useAccent();
  useEffect(() => setMounted(true), []);
  if (!mounted) return <h1 className="t-hero hero-pre">Kevin Sibi Mathew</h1>;
  return (
    <h1 className="t-hero tech-hero">
      <span className="sr-only">Kevin Sibi Mathew</span>
      {['Kevin Sibi', 'Mathew'].map((line, i) => (
        <span className="tech-line" aria-hidden="true" key={line}>
          <TechText text={line} fontFamily='"Archivo", sans-serif' fontWeight={700} fontSize={200} letterSpacing={-0.035}
            align="left" accentColor={accent} reveal="letter" dashLength={4} dashGap={2} strokeWidth={1.25}
            specks={8} guides bounce={0.4} clickKick draggable sweep={false}
            intro="metrics" introDuration={1.4 + i * 0.25} />
        </span>
      ))}
    </h1>
  );
};

const Hero = () => (
  <section className="hero" id="top"><div className="wrap">
    <div className="hero-head">
      <div>
        <p className="kicker mono enter" style={{ '--d': '0ms' }}><b>KSM</b><span>Engineering portfolio · 2023–2026</span></p>
        <HeroTitle />
        <p className="role enter" style={{ '--d': '160ms' }}>Mechanical engineer. I design, build and test mechanisms: rover sampling hardware, reduction drives and printed lattice structures.</p>
      </div>
      <div className="hero-side enter" style={{ '--d': '220ms' }}>
        <p className="muted">Final-year B.Tech, SRM Institute of Science and Technology, Chennai. Applying for graduate study in mechanical design and manufacturing.</p>
        <div className="actions">
          <Magnet padding={40} magnetStrength={6} maxOffset={6} wrapperClassName="mag">
            <a className="btn btn-primary" data-cursor-label="PDF · 54 KB" href={`${R}Kevin_Sibi_Mathew_CV.pdf`} target="_blank" rel="noopener"><Down />Download CV</a>
          </Magnet>
          <CopyBtn id="copy-msg-hero" />
        </div>
      </div>
    </div>
    <Plate />
    <p className="plate-note mono enter" style={{ '--d': '300ms' }}><span>Team RUDRA rover, field test. Marked: parts I designed.</span><a className="link" href={`${R}projects/biological-payload.html`}>See the payload case study</a></p>
    <div className="figs enter" style={{ '--d': '360ms' }}>
      <div><b><Figure v="9.06 / 10" /></b><span>CGPA, mechanical engineering</span></div>
      <div><b>CSWP</b><span>Certified SOLIDWORKS Professional</span></div>
      <div><b>ICAME 2026</b><span>First-author research presenter</span></div>
      <div><b>3rd · 5th · 4th</b><span>International Rover Challenge, 2024–26</span></div>
    </div>
  </div></section>
);

const Work = () => (
  <section className="band" id="work"><div className="wrap">
    <div className="sec-head"><h2 className="t-h2">Selected work</h2><p>Three projects in depth: hardware that competed, a drive I designed and machined, and my own research.</p></div>
    <div className="featured">
      {FLAG.map(pid => {
        const p = byId[pid]; const f0 = p.figs[0];
        return (
          <SpotlightCard key={pid} className="case-spot" spotlightColor="rgba(240, 138, 60, 0.18)" intensity={0.18} spotlightSize={320} borderGlow={0.5} theme="dark">
            <a className="case-card" data-cursor-label="Read case study" href={`${R}projects/${pid}.html`} style={{ viewTransitionName: `vt-${pid}` }}>
              <div className="ph"><Img name={f0[0]} alt={f0[1]} cls={f0[2].includes('contain') ? 'fit' : ''} /></div>
              <div className="body">
                <div className="meta mono"><span>{num(p.i)}</span><span>{p.area}</span><span>{p.year}</span></div>
                <h3 className="t-h3">{p.title}</h3>
                <p>{p.lede}</p>
                <span className="go">Read the case study<Arrow /></span>
              </div>
            </a>
          </SpotlightCard>
        );
      })}
    </div>
  </div></section>
);

const Index = () => {
  const peek = useRef(null);
  useEffect(() => {
    const el = peek.current; if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const img = el.querySelector('img'); let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px'); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0; };
    const rows = [...document.querySelectorAll('.index a[data-peek]')];
    const on = [];
    rows.forEach(a => {
      const en = e => { img.src = a.dataset.peek; tx = x = e.clientX + 24; ty = y = e.clientY - 120; el.setAttribute('data-on', ''); };
      const mv = e => { tx = Math.min(e.clientX + 24, innerWidth - 300); ty = e.clientY - 120; if (!raf) raf = requestAnimationFrame(tick); };
      const lv = () => el.removeAttribute('data-on');
      a.addEventListener('pointerenter', en); a.addEventListener('pointermove', mv); a.addEventListener('pointerleave', lv);
      on.push(() => { a.removeEventListener('pointerenter', en); a.removeEventListener('pointermove', mv); a.removeEventListener('pointerleave', lv); });
    });
    return () => on.forEach(f => f());
  }, []);
  return (
    <section className="band" id="index"><div className="wrap">
      <div className="sec-head"><h2 className="t-h2">Project index</h2><p>{P.length} sheets, 2023–2026. Case studies open on their own page; the rest follow below.</p></div>
      <table className="index"><thead><tr><th scope="col">Sheet · project · area · year</th></tr></thead><tbody>
        {P.map((p, i) => {
          const href = FLAG.includes(p.id) ? `${R}projects/${p.id}.html` : `#${p.id}`;
          const pk = p.figs.find(f => f[2] !== 'video');
          return (
            <tr key={p.id}><td><a href={href} data-cursor-label={FLAG.includes(p.id) ? 'Open case study' : 'Jump to sheet'} data-peek={pk ? `${R}assets/img/${pk[0]}.webp` : undefined}>
              <span className="no"><DecryptedText text={num(i)} animateOn="view" sequential speed={40} characters="0123456789" useOriginalCharsOnly={false} /></span>
              <span className="ti">{p.title}</span><span className="ar">{p.area}</span><span className="yr">{p.year}</span>
              <span className="ar-r" aria-hidden="true"><Arrow /></span>
            </a></td></tr>
          );
        })}
      </tbody></table>
      <div className="peek" ref={peek} aria-hidden="true"><img alt="" /></div>
    </div></section>
  );
};

const FigureEl = ({ f, extra = '' }) => {
  const [name, alt, fit] = f;
  if (fit === 'video') return (
    <figure className={`tall dark ${extra}`}><video src={`${R}assets/media/${name}.mp4`} poster={`${R}assets/img/${name}-poster.webp`} controls playsInline preload="none" aria-label={alt} /></figure>
  );
  return (
    <figure className={extra.trim() || undefined}><Img name={name} alt={alt} cls={fit.includes('contain') ? 'fit' : ''} />{LABELLED.has(name) && <span className="fig-label">{alt}</span>}</figure>
  );
};

const Gallery = ({ p }) => {
  const f = p.figs; const n = f.length; if (!n) return null;
  if ((p.galcls || '').startsWith('tall')) return <div className={`gal ${n === 5 ? 'gal-5' : 'gal-3'}`}>{f.map(x => <FigureEl key={x[0]} f={x} />)}</div>;
  return <div className="gal">{f.map((x, i) => <FigureEl key={x[0]} f={x} extra={[1, 3, 5].includes(n) && i === 0 ? 'wide' : ''} />)}</div>;
};

const SSDChart = () => {
  const ref = useRef(null);
  useEffect(() => {
    const s = ref.current; if (!s) return;
    const pts = [[25, 48.11, 48.15], [30, 51.91, 51.95], [40, 59.36, 59.42], [50, 66.93, 67.01]];
    const draw = () => {
      const W = s.clientWidth, H = s.clientHeight; if (!W) return;
      const m = { l: 40, r: 12, t: 26, b: 40 };
      const x = t => m.l + (t - 25) / 25 * (W - m.l - m.r), y = v => m.t + (70 - v) / 25 * (H - m.t - m.b);
      let g = '';
      for (const v of [45, 55, 65]) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--border)"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
      for (const [t] of pts) g += `<text x="${x(t)}" y="${H - m.b + 18}" text-anchor="middle">${t}</text>`;
      const line = i => pts.map(p => `${x(p[0])},${y(p[i])}`).join(' ');
      g += `<polyline points="${line(1)}" fill="none" stroke="var(--text-2)" stroke-width="1.5" stroke-dasharray="4 4"/><polyline points="${line(2)}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
      g += pts.map(p => `<circle cx="${x(p[0])}" cy="${y(p[2])}" r="3.5" fill="var(--accent)"/>`).join('');
      g += `<text x="${m.l}" y="14" style="fill:var(--accent)">Junction</text><text x="${m.l + 76}" y="14">Case, dashed</text><text x="${(W + m.l) / 2}" y="${H - 6}" text-anchor="middle">Thermal design power (W)</text>`;
      s.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
    };
    const ro = new ResizeObserver(draw); ro.observe(s); return () => ro.disconnect();
  }, []);
  return <figure className="chart" aria-label="Case and junction temperature rise almost linearly, from about 48 °C at 25 W to 67 °C at 50 W"><div ref={ref} style={{ height: 220 }} /></figure>;
};

const Specs = ({ p }) => <div className="specs">{p.stats.map(([v, l]) => <div key={l}><b><Figure v={v} /></b><span>{l}</span></div>)}</div>;
const TB = ({ p }) => <dl className="tb">{[['Area', p.area], ['Role', p.role], ['Tools', p.tools], ['Year', p.year]].map(([a, b]) => <Fragment key={a}><dt>{a}</dt><dd>{b}</dd></Fragment>)}</dl>;
const Flow = ({ p }) => p.flow ? <div className="flow" aria-label="Sample path">{p.flow.map((s, i) => <span key={s} style={{ display: 'contents' }}>{i > 0 && <i aria-hidden="true">→</i>}<span>{s}</span></span>)}</div> : null;

const Reveal = ({ children }) => <AnimatedContent distance={24} duration={0.6} ease="power3.out" threshold={0.15} once>{children}</AnimatedContent>;

const More = () => (
  <section className="band" id="more" aria-labelledby="more-h"><div className="wrap">
    <div className="sec-head"><h2 className="t-h2" id="more-h">More projects</h2><p>Robotics, mechanisms, thermal and machine-learning work, one sheet each.</p></div>
    {P.filter(p => !FLAG.includes(p.id)).map(p => (
      <article className="sheet" id={p.id} key={p.id}>
        <div className="sheet-text"><p className="kicker mono"><b>{num(byId[p.id].i)}</b><span>{p.area}</span></p><h3 className="t-h3">{p.title}</h3><p className="lede">{p.lede}</p><Specs p={p} /><TB p={p} /></div>
        <Reveal>
          <div className="blocks">
            <Gallery p={p} />
            {p.chart && <SSDChart />}
            {p.bars && <div className="bars" aria-label="Average precision at 50% IoU by class">{p.bars.map(([k, v]) => <div className="bar" key={k}><span>{k}</span><div className="tr"><i style={{ '--w': `${v}%` }} /></div><b>{v}%</b></div>)}</div>}
            <Flow p={p} />
            {p.blocks.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}
          </div>
        </Reveal>
      </article>
    ))}
  </div></section>
);

const PROFILE = [
  ['Education and credentials', [
    ['B.Tech, Mechanical Engineering', 'SRM Institute of Science and Technology, Kattankulathur · 2023–2027 · ABET-accredited · CGPA 9.06 / 10'],
    ['SOLIDWORKS certifications', 'CSWP, February 2026 · CSWA, August 2025'],
    ['ICAME 2026, SRMIST', 'First-author paper ICAME-M248 on Gibson–Ashby calibration of printed PLA gyroid lattices'],
    ['Internships', 'Fittons Engineering Consultancy, Dubai, 2025 · Gradiant Tech Engineering at Larsen & Toubro, Hazira, 2026'],
    ['Member, ASM International', 'Materials science society']]],
  ['Competition record', [
    ['University Rover Challenge 2026', 'Finalist, 38 of 116 teams · Team RUDRA'],
    ['International Rover Challenge 2026', '4th of 33 · Special Mission Award, Astrobiology Expedition'],
    ['International Rover Challenge 2025', '5th · Special Mission Award, Reconnaissance and Delivery'],
    ['International Rover Challenge 2024', '3rd'],
    ['SkyThrust Aerial Systems Innovators Challenge', 'Finalist from nearly 100 teams · IIT Hyderabad, 22 March 2025 · Team Halcyone']]],
  ['Tools and interests', [
    ['Design', 'SolidWorks, nTop, GD&T'],
    ['Simulation', 'ANSYS Mechanical, Fluent, Icepak; MATLAB'],
    ['Programming and electronics', 'Python, C, OpenCV, Arduino, ESP32'],
    ['Manufacturing', '3D printing, CNC-machined parts, laser cutting, ASTM D695 testing'],
    ['Research interests', 'Mechanical design and manufacturing, robotic mechanisms and actuation, additive manufacturing and architected materials']]]
];

const Profile = () => (
  <section className="band" id="profile"><div className="wrap">
    <div className="sec-head"><h2 className="t-h2">Profile</h2><p>Education, competition record and the tools I work with.</p></div>
    <div className="cols3">{PROFILE.map(([h, items]) => (
      <div key={h}><p className="col-h">{h}</p><ul className="list">{items.map(([b, s]) => <li key={b}><b>{b}</b><span>{s}</span></li>)}</ul></div>
    ))}</div>
  </div></section>
);

const Certificates = () => (
  <section className="band" id="certificates"><div className="wrap">
    <div className="sec-head"><h2 className="t-h2">Certificates</h2><p>Certifications, a conference presentation and competition finals.</p></div>
    <div className="certs">{CERTS.map(c => (
      <figure className="cert" key={c.img}>
        <GlareHover width="100%" height="auto" background="var(--sheet)" borderRadius="4px" glareColor="#ffffff" glareOpacity={0.35} glareSize={40} variant="sheen" blendMode="soft-light" className="ph-glare">
          <div className="ph"><Img name={c.img} alt={c.alt} /></div>
        </GlareHover>
        <figcaption><b>{c.title}</b><span>{c.sub}</span></figcaption>
      </figure>
    ))}</div>
  </div></section>
);

const Contact = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    if (ref.current) io.observe(ref.current); return () => io.disconnect();
  }, []);
  return (
    <section className="band contact" id="contact" ref={ref}>
      <div className="contact-bg" aria-hidden="true">
        {visible && <Suspense fallback={null}><DotGrid dotSize={3} gap={22} baseColor="#2f333b" activeColor={ACCENT} proximity={120} shockRadius={200} shockStrength={3} glow={0.3} swell={0.6} fade={0.6} intro={false} /></Suspense>}
      </div>
      <div className="wrap contact-grid">
        <div><h2 className="t-h2">Get in touch</h2><a className="email link" href={`mailto:${EMAIL}`}>{EMAIL}</a><p className="lede">Applying for graduate study in mechanical design and manufacturing for 2027. Happy to share reports, CAD and data for any project here.</p></div>
        <div><div className="actions"><CopyBtn primary id="copy-msg" /><a className="btn btn-ghost" href={`${R}Kevin_Sibi_Mathew_CV.pdf`} target="_blank" rel="noopener"><Down />Download CV</a></div></div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="foot"><div className="wrap"><span>Kevin Sibi Mathew · Chennai, India</span><span>Rover figures are Team RUDRA, SRM work; my part is stated on each project. UI components from React Bits. <a href={`${R}Kevin_Sibi_Mathew_CV.pdf`}>CV (PDF)</a></span></div></footer>
);

/* ---------- case study ---------- */
const Case = ({ pid }) => {
  const p = byId[pid]; const cover = p.figs[0]; const rest = p.figs.slice(1);
  const blocks = [...p.blocks, ...(CASE_EXTRA[pid] || [])];
  const chunks = blocks.map((_, j) => rest.filter((_, k) => k % blocks.length === j));
  const k = FLAG.indexOf(pid); const nx = byId[FLAG[(k + 1) % FLAG.length]]; const pv = byId[FLAG[(k + FLAG.length - 1) % FLAG.length]];
  return (
    <div className="wrap">
      <section className="case-hero">
        <a className="back" href={`${R}index.html#work`}><Back />All work</a>
        <div className="case-top">
          <div>
            <p className="kicker mono enter" style={{ '--d': '0ms' }}><b>{num(p.i)}</b><span>{p.area} · {p.year}</span></p>
            <h1 className="t-h2 enter" style={{ '--d': '60ms', fontSize: 'clamp(2.25rem,5vw,4rem)' }}>{p.title}</h1>
            <p className="lede enter" style={{ '--d': '120ms', marginTop: 20 }}>{p.lede}</p>
          </div>
          <div className="enter" style={{ '--d': '200ms' }}><TB p={p} /></div>
        </div>
        <figure className="case-cover" style={{ viewTransitionName: `vt-${pid}` }}><Img name={cover[0]} alt={cover[1]} cls={cover[2].includes('contain') ? '' : 'cover'} eager /></figure>
        <div className="figs" style={{ gridTemplateColumns: `repeat(${p.stats.length},minmax(0,1fr))` }}>
          {p.stats.map(([v, l]) => <div key={l}><b><Figure v={v} /></b><span>{l}</span></div>)}
        </div>
      </section>
      {blocks.map(([h, t], j) => (
        <Reveal key={h}>
          <section className="case-body"><h2>{h}</h2><div className="txt"><p>{t}</p>
            {pid === 'biological-payload' && j === 0 && <Flow p={p} />}
            {chunks[j]?.length > 0 && <div className="case-figs">{chunks[j].map(x => <FigureEl key={x[0]} f={x} extra={chunks[j].length === 1 ? 'wide' : ''} />)}</div>}
          </div></section>
        </Reveal>
      ))}
      <nav className="next" aria-label="More case studies">
        <a href={`${R}projects/${pv.id}.html`}><span className="mono">Previous case study</span><b>{pv.title}</b></a>
        <a href={`${R}projects/${nx.id}.html`} style={{ textAlign: 'right' }}><span className="mono">Next case study</span><b>{nx.title}</b></a>
      </nav>
    </div>
  );
};

const Lost = () => (
  <div className="lost"><div className="wrap"><p className="t-hero">404</p><h1 className="t-h3" style={{ marginTop: 16 }}>This sheet is missing from the set.</h1><p className="lede" style={{ margin: '12px 0 28px' }}>The page you asked for is not here. The full drawing index is on the home page.</p><a className="btn btn-primary" href={`${R}index.html#index`}>Open the project index</a></div></div>
);

export default function App({ page, root = '' }) {
  R = root;
  const home = page === 'home';
  return (<>
    <a className="skip" href="#main">Skip to content</a>
    <Nav home={home} />
    <main id="main" className={page === '404' ? 'lost-main' : undefined}>
      {home && <><Hero /><Work /><Index /><More /><Profile /><Certificates /><Contact /></>}
      {page === '404' && <Lost />}
      {FLAG.includes(page) && <Case pid={page} />}
    </main>
    <Footer />
    <TargetCursor targetSelector={CURSOR_TARGETS} cursorColor="#ffffff" blendMode="difference" spinDuration={4}
      hoverDuration={0.18} size={30} cornerSize={9} thickness={2} padding={6} dotSize={4} parallaxOn showLabel clickEffect />
  </>);
}
