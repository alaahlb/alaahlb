#!/usr/bin/env node
/**
 * build-hud.mjs — the animated HUD panels on github.com/alaahlb.
 *
 *   node tools/build-hud.mjs        writes assets/hud/*.svg
 *
 * An original cyberpunk-style interface, written against how GitHub serves SVG
 * (raw.githubusercontent.com: `default-src 'none'; style-src 'unsafe-inline'; sandbox`):
 *   · inline <style> is allowed, so all motion is CSS @keyframes;
 *   · no font can load (not even a data: URI), so text is system monospace and
 *     the name is drawn as vector paths;
 *   · every element is written in its final, visible state and animates *from*
 *     hidden (fill-mode `backwards`). Under prefers-reduced-motion animation is
 *     off and each panel is still complete and readable;
 *   · single-line text carries textLength, so its width is identical on every
 *     OS, and check() fails the build if anything would overflow its box.
 *
 * Facts in DATA (commit counts, dates, stacks) were read from the repos on
 * 2026-12-01. Update DATA and re-run.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'hud');

/* ── facts ────────────────────────────────────────────────────────────────── */
const DATA = {
  role: 'SOFTWARE & AI ENGINEER // DIGITAL SYSTEMS BUILDER',
  tagline: 'I build software that removes work instead of adding it.',
  ticker: ['TYPESCRIPT', 'NEXT.JS 16', 'REACT 19', 'TAILWIND V4', 'SUPABASE', 'POSTGRES', 'RUST', 'TAURI 2',
    'PYTHON', 'FASTAPI', 'GSAP', 'THREE.JS', 'CLERK', 'STRIPE', 'MCP', 'CLAUDE API'],
  mission: [
    'I turn manual processes into software that',
    'runs itself: agency platforms, local-first',
    'desktop apps, scrapers, browser tools and',
    'immersive 3D sites.',
    '',
    'One place to control everything. Less',
    'boring work waiting tomorrow.',
  ],
  directives: [
    ['CLARITY', 'cleverness', 'Code is read far more often than written.'],
    ['MAINTAINABILITY', 'hacks', 'A shortcut today is a ticket in March.'],
    ['SYSTEMS', 'scripts', 'If it happens twice, it should run itself.'],
    ['LONG-TERM', 'short-term wins', 'Build the version that survives success.'],
  ],
  // own products: [code, class, [status, colour], description (4 lines), tags, [meter label, fill 0..1]]
  products: [
    ['CITADEL', 'AGENCY OS // MULTI-TENANT SAAS', ['LIVE', 'grn'],
      ['Operating system for a web, SEO, AI and', 'paid-ads agency: pipeline, proposals,',
        'projects, invoicing, VAT and a client', 'portal. Live and in use by an agency.'],
      ['TANSTACK START', 'SUPABASE', 'CLERK', 'STRIPE'], ['751 COMMITS', 1]],
    ['RESON', 'DESKTOP APP // LOCAL AI ON WINDOWS', ['MILESTONE 2', 'cyn'],
      ['Local-first dictation for Windows.', 'Speak anywhere; polished text lands in',
        'the focused app. whisper.cpp runs on', 'device: no cloud, audio never leaves.'],
      ['TAURI 2', 'RUST', 'REACT', 'WHISPER.CPP'], ['16 COMMITS', 0.42]],
    ['HELM', 'CHROME EXTENSION // MANIFEST V3', ['v1.0.0', 'grn'],
      ['Your new tab as a calm desktop: save', 'pages into named fences, add notes and',
        'start from one place. Claude Code can', 'arrange it through an MCP bridge.'],
      ['VANILLA JS', 'MV3', 'MCP', 'NO BUILD STEP'], ['32 COMMITS', 0.52]],
    ['BLAKSITE', 'RENTAL SEARCH ENGINE // 7 SOURCES', ['DAILY WATCH', 'grn'],
      ['Finds the best-value rental across 7', 'listing sites: true monthly cost, no',
        'duplicates, ranked and price-tracked,', 'then drafts each landlord message.'],
      ['PYTHON', 'FASTAPI', 'POSTGRES', 'BROWSER AUTOMATION'], ['7 SOURCES', 0.7]],
    ['HAIDRA', 'SOCIAL PUBLISHER // MULTI-PLATFORM', ['IN BUILD', 'yel'],
      ['Post once, publish everywhere. One', 'body, many heads: make a reel or post',
        'once, pick the platforms, schedule it', 'and it goes out on its own.'],
      ['NEXT.JS', 'SUPABASE', 'CLAUDE API', 'MCP'], ['24 COMMITS', 0.48]],
    ['SCRAPER', 'LEAD-LIST PIPELINE // DATA', ['OPERATIONAL', 'grn'],
      ['Business lead lists built from Google', 'Maps, company websites, open map data',
        'and public registers, crawled, merged', 'and delivered as clean Excel files.'],
      ['PYTHON', 'CRAWLERS', 'OSM + OVERTURE', 'EXCEL'], ['5 DATASETS · 3 COUNTRIES', 0.6]],
  ],
  // client work, names withheld: [last push, sector · location, what was built, my commits]
  deployments: [
    ['2026-11', 'PAINTING & DECORATING · DUBAI', 'Next.js 16 · Supabase · GSAP · blog', 194],
    ['2026-11', 'PAINTING & DECORATING · LONDON', 'Site + CMS/CRM admin · Supabase RLS', 71],
    ['2026-11', 'SOURCING AGENT · CHINA / UAE', '4 languages incl. Arabic RTL + Chinese', 79],
    ['2026-11', 'FREIGHT FORWARDER · DUBAI', 'WordPress → Next.js migration', 75],
    ['2026-09', 'FINTECH MARKETPLACE · BULGARIA', 'Django/DRF + Next.js · contributor', 80],
    ['2026-08', 'BRAND SITE · UAE', 'Single-scene WebGL scroll experience', 8],
    ['2026-08', 'REAL ESTATE · DUBAI', 'Immersive 3D scroll site · R3F · Lenis', 4],
  ],
  telemetry: {
    counters: [['1,343', 'COMMITS SINCE JUL 2026'], ['12', 'REPOSITORIES'], ['6', 'OWN PRODUCTS'], ['7', 'CLIENT PROJECTS']],
    months: [['JUL', 21], ['AUG', 150], ['SEP', 520], ['OCT', 404], ['NOV', 248]],
    own: 832, client: 511,
  },
  loadout: [
    ['CORE LANGUAGES', 'TypeScript · JavaScript · SQL', 'Python · Rust'],
    ['INTERFACE', 'Next.js 16 · React 19', 'Tailwind v4 · TanStack Start'],
    ['MOTION & 3D', 'GSAP · Three.js · R3F', 'Lenis · WebGL'],
    ['DATA · AUTH · PAY', 'Supabase · Postgres · FastAPI', 'Clerk · Stripe · Vercel'],
    ['NATIVE & BROWSER', 'Tauri 2 · whisper.cpp', 'Chrome extensions (MV3)'],
    ['AI & AGENTS', 'Claude API · OpenAI', 'MCP servers · Claude Code'],
  ],
};

/* ── design tokens ────────────────────────────────────────────────────────── */
const W = 1000;
const C = {
  panel: '#090D13', card: '#0D131B', strip: '#04060A', redact: '#111923',
  line: '#18222E', line2: '#263445',
  yel: '#F5E400', cyn: '#00E5FF', red: '#FF2E63', grn: '#3DFF8C',
  txt: '#E8EEF4', mut: '#93A0B2', dim: '#5B6880', ink: '#05070B',
};
const MONO = `'JetBrains Mono','Cascadia Mono','SF Mono',Consolas,'DejaVu Sans Mono','Liberation Mono',Menlo,monospace`;

const BASE_CSS = `
text{font-family:${MONO};font-variant-ligatures:none}
@keyframes draw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes fade{from{opacity:0}}
@keyframes blink{0%,49.9%{opacity:1}50%,100%{opacity:0}}
@keyframes pulse{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes spinr{to{transform:rotate(-360deg)}}
@keyframes eq{0%,100%{transform:scaleY(.15)}50%{transform:scaleY(1)}}
@keyframes growx{from{transform:scaleX(0)}}
@keyframes growy{from{transform:scaleY(0)}}
@keyframes odo{from{transform:translateY(0)}}
@keyframes bootin{0%{opacity:0}12%{opacity:1}18%{opacity:.1}26%{opacity:1}34%{opacity:.35}42%,100%{opacity:1}}
@keyframes ping{from{transform:scale(1);opacity:.9}to{transform:scale(2.6);opacity:0}}
@keyframes blip{0%{opacity:1}30%{opacity:.25}70%,100%{opacity:0}}
@keyframes flick{0%,100%{opacity:1}1.5%{opacity:.78}3%{opacity:1}4.5%{opacity:.9}6%{opacity:1}}
.gx{transform-box:fill-box;transform-origin:0 50%}
.gy{transform-box:fill-box;transform-origin:50% 100%}
.gc{transform-box:fill-box;transform-origin:50% 50%}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

/* ── primitives ───────────────────────────────────────────────────────────── */
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n) => +(+n).toFixed(2);
const pc = (v) => `${f1(v * 100)}%`;
const len = (s) => [...s].length;
const adv = (size, ls = 0) => size * 0.6 + ls;              // monospace advance
const tw = (s, size, ls = 0) => len(s) * adv(size, ls) - ls; // width textLength will force
/**
 * animation shorthand. Fill-mode is `backwards`, never `both`: the base style IS
 * the final state, so once a reveal ends the element simply falls back to it.
 * (`both` holds the easing's value at progress 1.0, and float error in
 * delay+duration can leave that at 0.9999… — under steps(n) that pins the
 * reveal one step short, e.g. a date stuck at "2026-1".)
 */
const A = (name, dur, delay = 0, timing = 'linear', iter = 1) =>
  `animation:${name} ${f1(dur)}s ${timing} ${f1(delay)}s ${iter} backwards`;
const typeA = (s, dur, delay) => A('type', dur, delay, `steps(${len(s)},end)`);

function rng(seed) { // mulberry32 — deterministic, so rebuilds produce identical files
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function text(s, x, y, o = {}) {
  const { size = 14, fill = C.txt, ls = 0, weight, anchor, style, opacity, fit = true } = o;
  const attrs = [`x="${f1(x)}"`, `y="${f1(y)}"`, `font-size="${size}"`, `fill="${fill}"`,
    weight ? `font-weight="${weight}"` : '', anchor ? `text-anchor="${anchor}"` : '',
    opacity != null ? `fill-opacity="${opacity}"` : '',
    fit && len(s) > 1 ? `textLength="${f1(tw(s, size, ls))}" lengthAdjust="spacing"` : '',
    style ? `style="${style}"` : ''].filter(Boolean).join(' ');
  return `<text ${attrs}>${esc(s)}</text>`;
}
/** one line in several colours: parts = [[string, fill, weight?], ...] */
function textParts(parts, x, y, o = {}) {
  const { size = 14, ls = 0, style, anchor } = o;
  const all = parts.map((p) => p[0]).join('');
  const spans = parts.map(([s, fill, w]) => `<tspan fill="${fill}"${w ? ` font-weight="${w}"` : ''}>${esc(s)}</tspan>`).join('');
  return `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}"${anchor ? ` text-anchor="${anchor}"` : ''} textLength="${f1(tw(all, size, ls))}" lengthAdjust="spacing"${style ? ` style="${style}"` : ''}>${spans}</text>`;
}
function cham(x, y, w, h, c, cuts = 'tl br') {
  const has = (k) => cuts.includes(k);
  const pts = [
    ...(has('tl') ? [[x, y + c], [x + c, y]] : [[x, y]]),
    ...(has('tr') ? [[x + w - c, y], [x + w, y + c]] : [[x + w, y]]),
    ...(has('br') ? [[x + w, y + h - c], [x + w - c, y + h]] : [[x + w, y + h]]),
    ...(has('bl') ? [[x + c, y + h], [x, y + h - c]] : [[x, y + h]]),
  ];
  return 'M' + pts.map(([a, b]) => `${f1(a)} ${f1(b)}`).join('L') + 'Z';
}
function sector(cx, cy, r, a1, a2) {
  const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `M${cx} ${cy}L${f1(x1)} ${f1(y1)}A${r} ${r} 0 0 1 ${f1(x2)} ${f1(y2)}Z`;
}

class Ctx {
  constructor(h, w = W) { this.h = h; this.w = w; this.css = []; this.defs = []; this.names = new Set(); }
  kf(name, body) { if (!this.names.has(name)) { this.names.add(name); this.css.push(`@keyframes ${name}{${body}}`); } return name; }
  def(s) { this.defs.push(s); }
}
function doc(ctx, title, desc, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ctx.w} ${ctx.h}" width="${ctx.w}" height="${ctx.h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>
<style>${BASE_CSS}
${ctx.css.join('\n')}</style>
<defs>${ctx.defs.join('')}</defs>
${body}
</svg>
`;
}

/* ── glitch: a jittering base copy plus colour slices that burst on a schedule ── */
function glitchKF(ctx, name, seed, { at, span, n = 7, dx }) {
  const r = rng(seed);
  const hide = 'opacity:0;transform:translate(0px,0px);clip-path:inset(0 0 100% 0)';
  let s = `0%,${pc(at)}{${hide}}`;
  for (let i = 0; i < n; i++) {
    const t = at + (span * (i + 0.5)) / n;
    const top = Math.floor(r() * 85), hh = 4 + Math.floor(r() * 22);
    s += `${pc(t)}{opacity:1;transform:translate(${f1((r() * 2 - 1) * dx)}px,0px);clip-path:inset(${top}% 0 ${Math.max(0, 100 - top - hh)}% 0)}`;
  }
  return ctx.kf(name, `${s}${pc(at + span)},100%{${hide}}`);
}
function jitterKF(ctx, name, seed, { at, span, n = 5, dx }) {
  const r = rng(seed);
  let s = `0%,${pc(at)}{transform:translate(0px,0px);opacity:1}`;
  for (let i = 0; i < n; i++) {
    const t = at + (span * (i + 0.5)) / n;
    s += `${pc(t)}{transform:translate(${f1((r() * 2 - 1) * dx * 0.4)}px,${f1((r() * 2 - 1) * dx * 0.12)}px);opacity:${r() < 0.3 ? 0.55 : 1}}`;
  }
  return ctx.kf(name, `${s}${pc(at + span)},100%{transform:translate(0px,0px);opacity:1}`);
}
/** make(fill|null) → markup; null means "your normal colour" */
function glitch(ctx, make, { seed, period = 6, delay = 0, at = 0.15, span = 0.1, dx = 9, layers = [C.cyn, C.red] }) {
  const j = jitterKF(ctx, `j${seed}`, seed, { at, span, dx });
  let out = `<g style="${A(j, period, delay, 'steps(1,end)', 'infinite')}">${make(null)}</g>`;
  layers.forEach((col, i) => {
    const g = glitchKF(ctx, `g${seed}_${i}`, seed * 7 + i * 13, { at, span, dx });
    out += `<g style="${A(g, period, delay, 'steps(1,end)', 'infinite')}">${make(col)}</g>`;
  });
  return out;
}
function noiseKF(ctx, name, seed) {
  const r = rng(seed);
  const t = 0.05 + r() * 0.85, d = 0.012 + r() * 0.02;
  return ctx.kf(name, `0%,${pc(t)}{opacity:0}${pc(t + 0.001)}{opacity:.85}${pc(t + d)}{opacity:0}${pc(t + d * 1.8)}{opacity:.6}${pc(t + d * 2.4)},100%{opacity:0}`);
}

/* ── shared chrome ────────────────────────────────────────────────────────── */
function frame(ctx, { cut = 18, glows = [] } = {}) {
  const h = ctx.h, W = ctx.w;
  const d = cham(0.5, 0.5, W - 1, h - 1, cut, 'tl br');
  ctx.def(`<clipPath id="pc"><path d="${d}"/></clipPath>`);
  ctx.def(`<pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="${C.cyn}" stroke-opacity=".055"/></pattern>`);
  ctx.def(`<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.3" fill="#000" fill-opacity=".32"/></pattern>`);
  ctx.def(`<pattern id="seg" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="4" fill="${C.yel}"/></pattern>`);
  ctx.def(`<linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyn}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyn}" stop-opacity=".09"/><stop offset="1" stop-color="${C.cyn}" stop-opacity="0"/></linearGradient>`);
  let back = `<path d="${d}" fill="${C.panel}"/><g clip-path="url(#pc)"><rect width="${W}" height="${h}" fill="url(#grid)"/>`;
  glows.forEach(([x, y, r, col, op], i) => {
    ctx.def(`<radialGradient id="gl${i}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);
    back += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gl${i})"/>`;
  });
  back += '</g>';
  // a refresh bar sweeping down + static scanlines, then the border and accents on top
  ctx.def(`<linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyn}" stop-opacity="0"/><stop offset=".6" stop-color="${C.cyn}" stop-opacity=".07"/><stop offset="1" stop-color="${C.cyn}" stop-opacity="0"/></linearGradient>`);
  const rk = ctx.kf(`rf${h}`, `from{transform:translateY(0px)}to{transform:translateY(${h + 90}px)}`);
  let front = `<g clip-path="url(#pc)"><rect width="${W}" height="${h}" fill="url(#scan)"/><rect y="-90" width="${W}" height="90" fill="url(#rf)" style="${A(rk, 7, 0.5, 'linear', 'infinite')}"/></g>`;
  front += `<path d="${d}" fill="none" stroke="${C.line2}" pathLength="100" style="stroke-dasharray:100;${A('draw', 1.6, 0, 'cubic-bezier(.6,0,.2,1)')}"/>`;
  front += `<path d="M0.5 ${cut + 26}V${cut}L${cut} 0.5H${cut + 26}" fill="none" stroke="${C.yel}" stroke-width="2"/>`;
  front += `<path d="M${W - 0.5} ${h - cut - 26}V${h - cut}L${W - cut} ${h - 0.5}H${W - cut - 26}" fill="none" stroke="${C.yel}" stroke-width="2"/>`;
  front += `<path d="M${W - 30} 0.5H${W - 0.5}V30" fill="none" stroke="${C.yel}" stroke-opacity=".55" stroke-width="2"/>`;
  front += `<path d="M30 ${h - 0.5}H0.5V${h - 30}" fill="none" stroke="${C.yel}" stroke-opacity=".55" stroke-width="2"/>`;
  return { back, front };
}
function header(ctx, idx, title, right) {
  const W = ctx.w, size = 12, ls = 2.4, label = `${idx} // ${title}`;
  const x0 = 26, y0 = 16, th = 26, mid = y0 + th / 2;
  const tabR = x0 + tw(label, size, ls) + 30;
  let s = `<path d="M${x0} ${y0}H${f1(tabR)}L${f1(tabR + 13)} ${mid}L${f1(tabR)} ${y0 + th}H${x0}Z" fill="${C.yel}" style="${A('bootin', 0.9, 0.1)}"/>`;
  s += text(label, x0 + 14, y0 + 18, { size, ls, fill: C.ink, weight: 700, style: typeA(label, 0.45, 0.25) });
  const rw = right ? tw(right, 10, 2) : 0;
  const lx1 = f1(tabR + 26), lx2 = f1(W - 26 - (right ? rw + 16 : 0));
  check(lx2 - lx1 > 60, `header "${title}" has no room for its rule`);
  s += `<line x1="${lx1}" y1="${mid}" x2="${lx2}" y2="${mid}" stroke="${C.line2}"/>`;
  for (let x = lx1; x <= lx2; x += 40) s += `<line x1="${f1(x)}" y1="${mid - 3}" x2="${f1(x)}" y2="${mid + 3}" stroke="${C.line2}"/>`;
  const pk = ctx.kf(`pk${Math.round(lx2 - lx1)}`, `from{transform:translateX(0px)}to{transform:translateX(${f1(lx2 - lx1 - 24)}px)}`);
  s += `<rect x="${lx1}" y="${mid - 1.5}" width="24" height="3" fill="${C.yel}" style="${A(pk, 3.2, 0.6, 'cubic-bezier(.7,0,.3,1)', 'infinite')};animation-direction:alternate"/>`;
  if (right) s += text(right, W - 26, y0 + 17, { size: 10, ls: 2, fill: C.mut, anchor: 'end' });
  return s;
}
function led(cx, cy, col, delay = 0, dur = 1.6) {
  return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="6" fill="${col}" fill-opacity=".18" style="${A('pulse', dur, delay, 'ease-in-out', 'infinite')}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.2" fill="${col}" style="${A('blink', dur, delay, 'linear', 'infinite')}"/>`;
}
function pill(xRight, y, label, col, delay) {
  const size = 10, ls = 1.5, h = 20, w = tw(label, size, ls) + 32, x = xRight - w;
  return `<g style="${A('fade', 0.3, delay)}"><path d="${cham(x, y, w, h, 5, 'tl br')}" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-opacity=".7"/>` +
    led(x + 12, y + h / 2, col, delay) + text(label, x + 22, y + 14, { size, ls, fill: col }) + '</g>';
}
function chips(items, x, y, maxW, delay) {
  const size = 10, ls = 1.2, padX = 9, gap = 7, h = 20;
  let cx = x, s = '';
  items.forEach((t, k) => {
    const w = tw(t, size, ls) + padX * 2;
    s += `<g style="${A('fade', 0.25, delay + k * 0.08)}"><path d="${cham(cx, y, w, h, 5, 'tl br')}" fill="${C.cyn}" fill-opacity=".05" stroke="${C.line2}"/>${text(t, cx + padX, y + 14, { size, ls, fill: C.mut })}</g>`;
    cx += w + gap;
  });
  check(cx - gap - x <= maxW, `chips overflow (${f1(cx - gap - x)} > ${maxW}): ${items.join(', ')}`);
  return s;
}
function stripes(ctx, id, x, y, w, h, delay = 0) {
  ctx.def(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`);
  let p = '';
  for (let i = -2; i < w / 20 + 2; i++) { const sx = x + i * 20; p += `<path d="M${sx} ${y + h}L${f1(sx + h * 0.62)} ${y}H${f1(sx + 10 + h * 0.62)}L${sx + 10} ${y + h}Z"/>`; }
  const k = ctx.kf('stripe', 'from{transform:translateX(0px)}to{transform:translateX(-20px)}');
  return `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.ink}"/><g fill="${C.yel}" style="${A(k, 0.9, delay, 'linear', 'infinite')}">${p}</g></g>`;
}
function noise(ctx, seed, count, box) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = box[0] + r() * box[2], y = box[1] + r() * box[3], w = 6 + r() * 60, h = 2 + r() * 6;
    const k = noiseKF(ctx, `nz${seed}_${i}`, seed * 31 + i);
    s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${[C.yel, C.cyn, C.red][i % 3]}" style="${A(k, 4 + r() * 5, 0, 'steps(1,end)', 'infinite')}"/>`;
  }
  return s;
}

/* ── the wordmark: original angular capitals, drawn as paths (cap height 100) ── */
const GLYPHS = {
  A: { w: 80, d: 'M0 100V24L24 0H80V100H60V66H20V100ZM20 46H60V20H30L20 30Z' },
  L: { w: 62, d: 'M0 0H20V80H62V92L54 100H0Z' },
  H: { w: 80, d: 'M0 0H20V40H60V0H80V100H60V60H20V100H0Z' },
  B: { w: 78, d: 'M0 0H62L78 16V36L70 44L78 52V84L62 100H0ZM20 20H58V36H20ZM20 56H58V80H20Z' },
  I: { w: 20, d: 'M0 0H20V100H0Z' },
};
function wordmark(word, id = 'wm') {
  let x = 0, parts = '';
  for (const ch of word) {
    if (ch === ' ') { x += 24; continue; } // 36-unit word gap (12 already added)
    parts += `<path transform="translate(${x} 0)" d="${GLYPHS[ch].d}"/>`;
    x += GLYPHS[ch].w + 12;
  }
  return { def: `<g id="${id}" fill-rule="evenodd">${parts}</g>`, width: x - 12 };
}

/** radar reticle: rotating rings, a sweep, and blips phase-locked to the sweep. R scales it. */
function reticle(ctx, CX, CY, R = 1, { label = 10, sub = 9.5, tracking = true } = {}) {
  const k = (v) => f1(v * R);
  const rot = (dur, rev = false) => `transform-box:view-box;transform-origin:${CX}px ${CY}px;${A(rev ? 'spinr' : 'spin', dur, 0, 'linear', 'infinite')}`;
  let s = `<circle cx="${CX}" cy="${CY}" r="${k(134)}" fill="none" stroke="${C.cyn}" stroke-opacity=".45" stroke-dasharray="2 7" style="${rot(46)}"/>`;
  let ticks = '';
  for (let a = 0; a < 360; a += 6) {
    const r1 = (a % 30 === 0 ? 104 : 110) * R, r2 = 117 * R, rad = (a * Math.PI) / 180;
    ticks += `<line x1="${f1(CX + r1 * Math.cos(rad))}" y1="${f1(CY + r1 * Math.sin(rad))}" x2="${f1(CX + r2 * Math.cos(rad))}" y2="${f1(CY + r2 * Math.sin(rad))}"/>`;
  }
  s += `<g stroke="${C.yel}" stroke-opacity=".5" style="${rot(80, true)}">${ticks}</g>`;
  s += `<circle cx="${CX}" cy="${CY}" r="${k(96)}" fill="none" stroke="${C.cyn}" stroke-width="2.5" pathLength="100" stroke-dasharray="18 7 11 15 24 25" style="${rot(14)}"/>`;
  s += `<circle cx="${CX}" cy="${CY}" r="${k(72)}" fill="none" stroke="${C.line2}"/><circle cx="${CX}" cy="${CY}" r="${k(40)}" fill="none" stroke="${C.line2}" stroke-dasharray="3 5"/>`;
  s += `<g stroke="${C.cyn}" stroke-opacity=".35"><line x1="${f1(CX - 128 * R)}" y1="${CY}" x2="${f1(CX - 50 * R)}" y2="${CY}"/><line x1="${f1(CX + 50 * R)}" y1="${CY}" x2="${f1(CX + 128 * R)}" y2="${CY}"/><line x1="${CX}" y1="${f1(CY - 128 * R)}" x2="${CX}" y2="${f1(CY - 50 * R)}"/><line x1="${CX}" y1="${f1(CY + 50 * R)}" x2="${CX}" y2="${f1(CY + 128 * R)}"/></g>`;
  const SW = 3.6, SR = k(94);
  let wedges = '';
  for (let i = 0; i < 9; i++) wedges += `<path d="${sector(CX, CY, SR, -(i + 1) * 6, -i * 6)}" fill="${C.cyn}" fill-opacity="${f1(0.28 * (1 - i / 9))}"/>`;
  s += `<g style="${rot(SW)}">${wedges}<line x1="${CX}" y1="${CY}" x2="${f1(CX + SR)}" y2="${CY}" stroke="${C.cyn}" stroke-width="1.5"/></g>`;
  // blips light up exactly as the sweep passes their bearing
  [[38, 62, C.red], [121, 48, C.yel], [205, 78, C.cyn], [262, 30, C.red], [318, 70, C.yel]].forEach(([ang, r, col]) => {
    const rad = (ang * Math.PI) / 180, bx = CX + r * R * Math.cos(rad), by = CY + r * R * Math.sin(rad);
    const st = A('blip', SW, (ang / 360) * SW - SW, 'ease-out', 'infinite');
    s += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="3.4" fill="${col}" style="${st}"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="7" fill="none" stroke="${col}" stroke-opacity=".6" style="${st}"/>`;
  });
  s += `<circle cx="${CX}" cy="${CY}" r="3.5" fill="${C.yel}"/><circle class="gc" cx="${CX}" cy="${CY}" r="9" fill="none" stroke="${C.yel}" style="${A('ping', 2.4, 0, 'ease-out', 'infinite')}"/>`;
  const bx1 = f1(CX - 140 * R), by1 = f1(CY - 140 * R), bx2 = f1(CX + 140 * R), by2 = f1(CY + 140 * R), bl = f1(22 * R);
  s += `<path d="M${bx1} ${f1(by1 + bl)}V${by1}H${f1(bx1 + bl)}M${f1(bx2 - bl)} ${by1}H${bx2}V${f1(by1 + bl)}M${bx2} ${f1(by2 - bl)}V${by2}H${f1(bx2 - bl)}M${f1(bx1 + bl)} ${by2}H${bx1}V${f1(by2 - bl)}" fill="none" stroke="${C.yel}" stroke-width="2" pathLength="100" style="stroke-dasharray:100;${A('draw', 0.9, 0.3, 'ease-out')}"/>`;
  s += text('SCAN // ACTIVE', bx1, by1 - 8, { size: label, ls: 2, fill: C.yel });
  if (tracking) s += text('TRACKING 05', bx2, by1 - 8, { size: label, ls: 2, fill: C.mut, anchor: 'end' });
  s += text('AZ 000-360 // R 120', bx2, by2 + 15, { size: sub, ls: 1.5, fill: C.dim, anchor: 'end' });
  return { s, box: [bx1, by1, bx2, by2] };
}

/* ══ 1 · HERO ════════════════════════════════════════════════════════════════ */
function hero() {
  const ctx = new Ctx(480);
  const CX = 790, CY = 214;
  const fr = frame(ctx, { glows: [[170, 150, 400, C.yel, 0.075], [CX, CY, 300, C.cyn, 0.1]] });
  let s = fr.back + `<g style="${A('flick', 9, 4, 'linear', 'infinite')}">`;

  // top bar
  s += `<path d="M1 18L18 1H${W - 1}V36H1Z" fill="${C.strip}"/><line x1="1" y1="36" x2="${W - 1}" y2="36" stroke="${C.line2}"/>`;
  s += `<rect x="26" y="14" width="8" height="8" fill="${C.yel}" style="${A('pulse', 1.8, 0, 'ease-in-out', 'infinite')}"/>`;
  s += text('SYS://OPERATOR.PROFILE', 42, 22.5, { size: 11, ls: 2, fill: C.yel });
  s += text('UPLINK', 430, 22.5, { size: 10, ls: 2, fill: C.mut });
  for (let i = 0; i < 5; i++) {
    const bh = 4 + i * 2.5;
    s += `<rect x="${492 + i * 6}" y="${f1(26 - bh)}" width="3.5" height="${bh}" fill="${C.cyn}" style="${A('pulse', 1.4, -i * 0.18, 'steps(2,end)', 'infinite')}"/>`;
  }
  const live = 'LIVE // GMT+4';
  s += `<circle cx="${f1(W - 26 - tw(live, 11, 2) - 12)}" cy="18.5" r="3.6" fill="${C.red}" style="${A('blink', 1.2, 0, 'linear', 'infinite')}"/>`;
  s += text(live, W - 26, 22.5, { size: 11, ls: 2, fill: C.mut, anchor: 'end' });

  // boot log
  const pad = (t, n) => t + '.'.repeat(Math.max(0, n - t.length));
  const BS = 12.5, ok = [' [ OK ]', C.grn];
  const log = [
    [['> ', C.yel], [pad('uplink.open --node uae-01 ', 42), C.mut], ok],
    [['> ', C.yel], [pad('auth.handshake ', 42), C.mut], ok],
    [['> ', C.yel], ['decrypt operator_profile.bin', C.mut]],
    [['> ', C.yel], [pad('mount /operations /loadout /telemetry ', 42), C.mut], ok],
  ];
  const T0 = [0.15, 0.55, 0.9, 1.6], TD = [0.35, 0.3, 0.25, 0.3];
  log.forEach((parts, i) => {
    const all = parts.map((p) => p[0]).join('');
    check(tw(all, BS) <= 560, `boot line too long: ${all}`);
    s += textParts(parts, 40, 74 + i * 21, { size: BS, style: typeA(all, TD[i], T0[i]) });
  });
  const barX = 40 + tw('> decrypt operator_profile.bin', BS) + 12, barY = 74 + 2 * 21;
  s += `<rect x="${f1(barX)}" y="${barY - 10}" width="150" height="11" fill="none" stroke="${C.line2}"/>`;
  s += `<rect class="gx" x="${f1(barX + 2)}" y="${barY - 8}" width="146" height="7" fill="url(#seg)" style="${A('growx', 0.45, 1.15, 'steps(12,end)')}"/>`;
  s += text('100%', barX + 160, barY, { size: BS, fill: C.grn, style: A('fade', 0.01, 1.6, 'steps(1,end)') });

  // the name
  const wm = wordmark('ALAA HALABI');
  ctx.def(wm.def);
  ctx.def(`<mask id="cut" maskUnits="userSpaceOnUse" x="-60" y="-20" width="980" height="140"><rect x="-60" y="-20" width="980" height="140" fill="#fff"/><rect x="-60" y="72" width="980" height="3.5" fill="#000"/></mask>`);
  const NX = 40, NY = 190, NS = 0.66;
  check(NX + wm.width * NS <= 620, 'wordmark runs into the reticle');
  s += `<rect x="40" y="167" width="3" height="11" fill="${C.yel}"/>`;
  s += text('OPERATOR', 50, 177, { size: 11, ls: 3, fill: C.yel, style: A('fade', 0.01, 1.85, 'steps(1,end)') });
  s += `<line x1="${f1(50 + tw('OPERATOR', 11, 3) + 12)}" y1="173" x2="590" y2="173" stroke="${C.line2}"/>`;
  s += `<g transform="translate(${NX} ${NY}) scale(${NS})" mask="url(#cut)"><g style="${A('bootin', 0.9, 1.95)}">`;
  s += `<use href="#wm" x="-4" fill="${C.cyn}" fill-opacity=".5"/><use href="#wm" x="4" fill="${C.red}" fill-opacity=".45"/>`;
  s += glitch(ctx, (col) => `<use href="#wm" fill="${col || C.yel}"/>`, { seed: 11, period: 5.2, delay: 1.95, at: 0.18, dx: 16 });
  s += '</g></g>';
  s += `<rect class="gx" x="40" y="267" width="150" height="4" fill="${C.yel}" style="${A('growx', 0.5, 2.2, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += `<line x1="198" y1="269" x2="590" y2="269" stroke="${C.line2}"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${206 + i * 9}" y="266" width="5" height="6" fill="${C.cyn}" style="${A('pulse', 1.2, i * 0.15, 'steps(2,end)', 'infinite')}"/>`;

  // role, tagline, status chips
  check(tw(DATA.role, 13.5, 1.4) <= 560, 'role line too long');
  s += text(DATA.role, 40, 300, { size: 13.5, ls: 1.4, fill: C.cyn, style: typeA(DATA.role, 0.6, 2.35) });
  check(tw(DATA.tagline, 14) <= 560, 'tagline too long');
  s += text(DATA.tagline, 40, 330, { size: 14, fill: C.txt, style: typeA(DATA.tagline, 0.7, 2.9) });
  let chx = 40;
  [['ONLINE', C.grn, true], ['LOC: UAE', C.cyn], ['OPEN TO COLLABORATE', C.yel]].forEach(([label, col, dot], k) => {
    const w = tw(label, 11, 1.5) + 24 + (dot ? 14 : 0);
    s += `<g style="${A('fade', 0.25, 3.5 + k * 0.15)}"><path d="${cham(chx, 352, w, 26, 6, 'tl br')}" fill="${col}" fill-opacity=".07" stroke="${col}" stroke-opacity=".65"/>`;
    if (dot) s += led(chx + 14, 365, col, 0);
    s += text(label, chx + 12 + (dot ? 14 : 0), 369, { size: 11, ls: 1.5, fill: col }) + '</g>';
    chx += w + 10;
  });
  check(chx <= 600, 'status chips run into the reticle');

  // reticle
  const ret = reticle(ctx, CX, CY);
  s += ret.s;
  const [, by1, , by2] = ret.box;

  // hex streams beside the reticle
  ctx.def(`<clipPath id="hx"><rect x="944" y="${by1}" width="40" height="${by2 - by1}"/></clipPath>`);
  const hr = rng(5), n = 20, colH = n * 14;
  const hk = ctx.kf('hx', `from{transform:translateY(0px)}to{transform:translateY(-${colH}px)}`);
  for (const [x, dur] of [[948, 9], [968, 13]]) {
    let col = '';
    for (let i = 0; i < n; i++) col += text(Math.floor(hr() * 256).toString(16).toUpperCase().padStart(2, '0'), x, i * 14, { size: 10, fill: i % 9 === 4 ? C.yel : C.dim, fit: false });
    s += `<g clip-path="url(#hx)"><g style="${A(hk, dur, 0, 'linear', 'infinite')}"><g transform="translate(0 ${by1 + 12})">${col}</g><g transform="translate(0 ${by1 + 12 + colH})">${col}</g></g></g>`;
  }

  // spectrum
  const er = rng(77);
  for (let i = 0; i < 26; i++) {
    s += `<rect class="gy" x="${664 + i * 10}" y="376" width="6" height="22" fill="${i % 7 === 3 ? C.yel : C.cyn}" fill-opacity=".85" style="${A('eq', 0.55 + er() * 0.9, -er() * 2, 'ease-in-out', 'infinite')}"/>`;
  }

  // ticker
  const TICK = DATA.ticker.join('  //  ') + '  //  ', tsz = 10.5, tls = 2;
  const copyW = tw(TICK, tsz, tls) + tls;
  ctx.def(`<clipPath id="tk"><rect x="21" y="414" width="${W - 42}" height="24"/></clipPath>`);
  s += `<rect x="20" y="414" width="${W - 40}" height="24" fill="${C.strip}" stroke="${C.line2}"/>`;
  const mk = ctx.kf('marq', `from{transform:translateX(0px)}to{transform:translateX(-${f1(copyW)}px)}`);
  s += `<g clip-path="url(#tk)"><g style="${A(mk, copyW / 38, 0, 'linear', 'infinite')}">${text(TICK, 34, 430, { size: tsz, ls: tls, fill: C.mut })}${text(TICK, 34 + copyW, 430, { size: tsz, ls: tls, fill: C.mut })}</g></g>`;

  // hazard band + footer readouts
  s += stripes(ctx, 'st', 20, 448, 300, 16);
  s += text('SYSTEMS NOMINAL // ALL CHANNELS OPEN', 336, 460, { size: 10, ls: 2, fill: C.mut });
  s += text('HUD REV 4.0 // AH-00', W - 28, 460, { size: 9.5, ls: 1.5, fill: C.dim, anchor: 'end' });

  s += noise(ctx, 31, 9, [30, 50, 900, 380]);
  s += '</g>' + fr.front;
  return doc(ctx, 'Alaa Halabi — operator profile',
    `Alaa Halabi. ${DATA.role}. ${DATA.tagline} Based in the UAE, open to collaborate.`, s);
}

/* ══ buttons ═════════════════════════════════════════════════════════════════ */
const OCTOCAT = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z';
function button({ label, icon, solid = false, col = C.cyn, seed, aria, compact = false, iconOnly = false }) {
  // compact = the mobile variant: same 44px height, smaller label, tighter padding.
  // iconOnly drops the label entirely (the alt text still names the link).
  const h = 44, size = compact ? 11.5 : 13, ls = compact ? 1.1 : 1.6, iconW = icon === 'flag' ? 28 : 18;
  const px = iconOnly ? 13 : compact ? 12 : 16, gap = compact ? 9 : 11, padR = compact ? 14 : 18;
  const w = iconOnly ? px + iconW + px : Math.ceil(px + iconW + gap + tw(label, size, ls) + padR);
  const ctx = new Ctx(h, w);
  const d = cham(1, 1, w - 2, h - 2, 9, 'tl br');
  ctx.def(`<clipPath id="bc"><path d="${d}"/></clipPath>`);
  const fg = solid ? C.ink : col, iy = (h - 18) / 2;
  const icons = {
    in: `<rect x="${px}" y="${iy}" width="18" height="18" rx="2" fill="${fg}"/><text x="${px + 9}" y="${iy + 13.5}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${solid ? C.yel : C.ink}">in</text>`,
    gh: `<path transform="translate(${px + 1} ${iy + 1})" fill="${fg}" d="${OCTOCAT}"/>`,
    mail: `<rect x="${px}" y="${iy + 2.5}" width="18" height="13" rx="1.5" fill="none" stroke="${fg}" stroke-width="1.8"/><path d="M${px + 1} ${iy + 4}L${px + 9} ${iy + 10}L${px + 17} ${iy + 4}" fill="none" stroke="${fg}" stroke-width="1.8"/>`,
    flag: `<rect x="${px}" y="${h / 2 - 7}" width="7" height="14" fill="#FF0000"/><rect x="${px + 7}" y="${h / 2 - 7}" width="21" height="4.67" fill="#00732F"/><rect x="${px + 7}" y="${f1(h / 2 - 2.33)}" width="21" height="4.67" fill="#FFFFFF"/><rect x="${px + 7}" y="${f1(h / 2 + 2.33)}" width="21" height="4.67" fill="#000000"/><rect x="${px}" y="${h / 2 - 7}" width="28" height="14" fill="none" stroke="${C.txt}" stroke-opacity=".5"/>`,
  };
  const per = 6.5 + (seed % 3) * 1.3;
  const jk = jitterKF(ctx, 'bj', seed, { at: 0.86, span: 0.06, dx: 5 });
  const sk = ctx.kf('sheen', `0%{transform:translateX(0px)}35%,100%{transform:translateX(${w + 120}px)}`);
  let s = `<g style="${A(jk, per, 0.6, 'steps(1,end)', 'infinite')}">`;
  // offset ghost outlines that flash during the glitch
  [[C.cyn, -3], [C.red, 3]].forEach(([gc, ox], i) => {
    const gk = ctx.kf(`bg${i}`, `0%,86%{opacity:0;transform:translateX(0px)}87%{opacity:1;transform:translateX(${ox}px)}89%{opacity:0}90%{opacity:.8;transform:translateX(${-ox}px)}92%,100%{opacity:0;transform:translateX(0px)}`);
    s += `<path d="${d}" fill="none" stroke="${gc}" stroke-width="1.5" style="${A(gk, per, 0.6, 'steps(1,end)', 'infinite')}"/>`;
  });
  s += solid
    ? `<path d="${d}" fill="${C.yel}"/>`
    : `<path d="${d}" fill="${C.panel}"/><path d="${d}" fill="none" stroke="${col}" stroke-opacity=".85" stroke-width="1.5" pathLength="100" style="stroke-dasharray:100;${A('draw', 1, 0.1, 'ease-out')}"/>`;
  s += icons[icon];
  if (!iconOnly) s += text(label, px + iconW + gap, h / 2 + 4.6, { size, ls, fill: fg, weight: 700 });
  s += `<g clip-path="url(#bc)"><g transform="skewX(-22)"><rect x="-60" y="0" width="34" height="${h}" fill="#fff" fill-opacity="${solid ? 0.45 : 0.14}" style="${A(sk, 4.2, 1 + (seed % 4) * 0.4, 'cubic-bezier(.5,0,.3,1)', 'infinite')}"/></g></g>`;
  s += `<path d="M${w - 1} ${h - 14}V${h - 10}L${w - 10} ${h - 1}H${w - 14}" fill="none" stroke="${solid ? C.ink : C.yel}" stroke-width="2" style="${A('blink', 1.4, seed * 0.1, 'linear', 'infinite')}"/>`;
  s += '</g>';
  return doc(ctx, aria, aria, s);
}

/* ══ 01 · PROFILE ════════════════════════════════════════════════════════════ */
function profile() {
  const ctx = new Ctx(322);
  const H = ctx.h, fr = frame(ctx, { glows: [[180, 200, 340, C.yel, 0.05]] });
  let s = fr.back + header(ctx, '01', 'PROFILE', 'OPERATOR DOSSIER // CLEARANCE: PUBLIC');
  s += text('MISSION', 40, 88, { size: 11, ls: 3, fill: C.yel });
  DATA.mission.forEach((ln, i) => {
    if (!ln) return;
    check(tw(ln, 15) <= 500, `mission line too long: ${ln}`);
    s += text(ln, 40, 120 + i * 25, { size: 15, fill: i >= 5 ? C.yel : C.txt, style: typeA(ln, 0.28, 0.4 + i * 0.22) });
  });
  s += `<line x1="560" y1="74" x2="560" y2="${H - 34}" stroke="${C.line2}"/>`;
  const dv = ctx.kf('pdv', `from{transform:translateY(0px)}to{transform:translateY(${H - 34 - 74 - 30}px)}`);
  s += `<rect x="558.5" y="74" width="3" height="30" fill="${C.yel}" style="${A(dv, 2.6, 0.8, 'cubic-bezier(.7,0,.3,1)', 'infinite')};animation-direction:alternate"/>`;
  s += text('DIRECTIVES', 588, 88, { size: 11, ls: 3, fill: C.yel });
  DATA.directives.forEach(([k, v, gloss], i) => {
    const y = 120 + i * 50, d = 0.9 + i * 0.25, main = `${k} > ${v}`;
    check(632 + tw(main, 14) <= W - 30 && 632 + tw(gloss, 11.5) <= W - 30, `directive too long: ${main}`);
    s += `<rect class="gy" x="588" y="${y - 13}" width="3" height="34" fill="${C.yel}" style="${A('growy', 0.4, d, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += text(`0${i + 1}`, 602, y, { size: 14, fill: C.yel, weight: 700, style: A('fade', 0.01, d, 'steps(1,end)') });
    s += textParts([[k, C.txt, 700], [` > ${v}`, C.mut]], 632, y, { size: 14, style: typeA(main, 0.3, d + 0.05) });
    s += text(gloss, 632, y + 21, { size: 11.5, fill: C.mut, style: A('fade', 0.3, d + 0.3) });
  });
  s += glitch(ctx, (col) => text('// AH-01', W - 30, H - 12, { size: 9.5, ls: 2, fill: col || C.dim, anchor: 'end' }), { seed: 3, period: 6.4, delay: 1, dx: 6 });
  s += noise(ctx, 17, 4, [40, 70, 900, 220]) + fr.front;
  return doc(ctx, '01 // Profile', `${DATA.mission.filter(Boolean).join(' ')} Directives: ${DATA.directives.map(([k, v]) => `${k.toLowerCase()} over ${v}`).join('; ')}.`, s);
}

/* ══ 02 · OPERATIONS (own products) ══════════════════════════════════════════ */
function operations() {
  const CW = 466, CH = 280, G = 20, X0 = 24, Y0 = 70, rows = Math.ceil(DATA.products.length / 2);
  const ctx = new Ctx(Y0 + rows * CH + (rows - 1) * G + 28);
  const fr = frame(ctx, { glows: [[250, 300, 420, C.yel, 0.045], [760, 700, 420, C.cyn, 0.05]] });
  let s = fr.back + header(ctx, '02', 'ACTIVE OPERATIONS', `OWN PRODUCTS // ${DATA.products.length} RUNNING`);
  DATA.products.forEach((p, i) => {
    const x = X0 + (i % 2) * (CW + G), y = Y0 + Math.floor(i / 2) * (CH + G);
    s += card(ctx, p, x, y, CW, CH, i);
  });
  s += fr.front;
  return doc(ctx, '02 // Active operations', DATA.products.map(([code, cls, st, desc]) => `${code} (${cls.toLowerCase()}, ${st[0].toLowerCase()}): ${desc.join(' ')}`).join(' '), s);
}
function card(ctx, [code, cls, [status, sc], desc, tags, [mlabel, mfrac]], x, y, w, h, i) {
  const d0 = 0.2 + i * 0.14, d = cham(x, y, w, h, 14, 'tl br');
  ctx.def(`<clipPath id="cc${i}"><path d="${d}"/></clipPath>`);
  let s = `<path d="${d}" fill="${C.card}" stroke="${C.line2}" pathLength="100" style="stroke-dasharray:100;${A('draw', 1.2, d0, 'cubic-bezier(.6,0,.2,1)')}"/>`;
  s += `<rect class="gx" x="${x + 14}" y="${y}" width="80" height="3" fill="${C.yel}" style="${A('growx', 0.5, d0 + 0.3, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += text(`OP-0${i + 1}`, x + 22, y + 30, { size: 10, ls: 2, fill: C.dim });
  check(22 + tw(code, 24, 3) + 20 + tw(status, 10, 1.5) + 32 + 22 <= w, `codename + status collide: ${code}`);
  s += `<g style="${A('bootin', 0.7, d0 + 0.2)}">` + glitch(ctx, (col) => text(code, x + 22, y + 62, { size: 24, ls: 3, weight: 700, fill: col || C.yel }), { seed: 40 + i, period: 7, delay: 2 + i * 1.15, dx: 10 }) + '</g>';
  s += pill(x + w - 22, y + 20, status, C[sc], d0);
  check(tw(cls, 10.5, 1.6) <= w - 44, `class line too long: ${cls}`);
  s += text(cls, x + 22, y + 86, { size: 10.5, ls: 1.6, fill: C.cyn, style: typeA(cls, 0.35, d0 + 0.45) });
  s += `<line x1="${x + 22}" y1="${y + 100}" x2="${x + w - 22}" y2="${y + 100}" stroke="${C.line2}"/>`;
  desc.forEach((ln, j) => {
    check(tw(ln, 14) <= w - 44, `description too long [${code}]: ${ln}`);
    s += text(ln, x + 22, y + 126 + j * 22, { size: 14, fill: C.txt, style: typeA(ln, 0.22, d0 + 0.7 + j * 0.12) });
  });
  s += chips(tags, x + 22, y + 208, w - 44, d0 + 1.2);
  // meter: the real number is the label, segments are its gauge
  const mls = 1.5, mx = x + 22 + tw(mlabel, 11, mls) + 16, mw = x + w - 22 - mx, n = 24, segW = mw / n;
  check(mw > 80, `meter has no room: ${mlabel}`);
  const on = Math.max(1, Math.round(mfrac * n));
  s += text(mlabel, x + 22, y + 252, { size: 11, ls: mls, fill: C.yel, weight: 700 });
  for (let k = 0; k < n; k++) {
    const lit = k < on;
    s += `<rect x="${f1(mx + k * segW)}" y="${y + 243}" width="${f1(segW - 2)}" height="9" fill="${lit ? C.yel : C.line2}"${lit ? ` style="${A('fade', 0.05, d0 + 1.4 + k * 0.04, 'steps(1,end)')}"` : ''}/>`;
  }
  ctx.def(`<clipPath id="mc${i}"><rect x="${f1(mx)}" y="${y + 243}" width="${f1(on * segW - 2)}" height="9"/></clipPath>`);
  const mk = ctx.kf(`mt${i}`, `from{transform:translateX(0px)}to{transform:translateX(${f1(Math.max(segW, on * segW - segW * 2))}px)}`);
  s += `<g clip-path="url(#mc${i})"><rect x="${f1(mx)}" y="${y + 243}" width="${f1(segW * 2)}" height="9" fill="#fff" fill-opacity=".55" style="${A(mk, 1.6, d0 + 2.4, 'ease-in-out', 'infinite')};animation-direction:alternate"/></g>`;
  // a scan band passes over each card in turn
  const ck = ctx.kf(`cs${h}`, `0%{transform:translateY(0px);opacity:0}8%{opacity:1}55%{transform:translateY(${h + 40}px);opacity:1}56%,100%{transform:translateY(${h + 40}px);opacity:0}`);
  s += `<g clip-path="url(#cc${i})"><rect x="${x}" y="${y - 40}" width="${w}" height="40" fill="url(#cs)" style="${A(ck, 9, 1 + i * 1.3, 'linear', 'infinite')}"/></g>`;
  s += `<path d="M${x + w - 32} ${y + h}H${x + w - 14}L${x + w} ${y + h - 14}V${y + h - 32}" fill="none" stroke="${C.yel}" stroke-width="2" style="${A('pulse', 2.2, i * 0.3, 'ease-in-out', 'infinite')}"/>`;
  return s;
}

/* ══ 03 · DEPLOYMENT LOG (client work, names withheld) ═══════════════════════ */
function deployments() {
  const rows = DATA.deployments, Y0 = 118, LH = 34;
  const ctx = new Ctx(Y0 + rows.length * LH + 52);
  const fr = frame(ctx, { glows: [[500, 200, 480, C.cyn, 0.04]] });
  let s = fr.back + header(ctx, '03', 'DEPLOYMENT LOG', 'CLIENT WORK // NAMES REDACTED');
  const col = { date: 40, client: 116, sector: 214, build: 486, bar: 800, num: 960 };
  [['UPDATED', col.date], ['CLIENT', col.client], ['SECTOR / LOCATION', col.sector], ['BUILD', col.build], ['MY COMMITS', col.bar]].forEach(([t, x]) => {
    s += text(t, x, 84, { size: 9.5, ls: 2, fill: C.dim });
  });
  s += `<line x1="24" y1="94" x2="${W - 24}" y2="94" stroke="${C.line2}"/>`;
  const maxLog = Math.log10(Math.max(...rows.map((r) => r[3])) + 1);
  const rk = ctx.kf('redact', 'from{transform:translateX(0px)}to{transform:translateX(110px)}');
  rows.forEach(([date, sector, build, commits], i) => {
    const y = Y0 + i * LH, d = 0.4 + i * 0.18;
    check(col.sector + tw(sector, 12.5) <= col.build - 14, `sector too long: ${sector}`);
    check(col.build + tw(build, 12) <= col.bar - 14, `build too long: ${build}`);
    if (i % 2 === 0) s += `<rect x="24" y="${y - 21}" width="${W - 48}" height="${LH - 4}" fill="${C.cyn}" fill-opacity=".025"/>`;
    s += text(date, col.date, y, { size: 12, fill: C.mut, style: typeA(date, 0.15, d) });
    ctx.def(`<clipPath id="rc${i}"><rect x="${col.client}" y="${y - 12}" width="78" height="15"/></clipPath>`);
    s += `<rect x="${col.client}" y="${y - 12}" width="78" height="15" fill="${C.redact}" stroke="${C.line2}" style="${A('fade', 0.2, d)}"/>`;
    s += `<g clip-path="url(#rc${i})"><rect x="${col.client - 30}" y="${y - 12}" width="24" height="15" fill="#fff" fill-opacity=".08" style="${A(rk, 2.6, d + i * 0.2, 'ease-in-out', 'infinite')}"/></g>`;
    s += text(sector, col.sector, y, { size: 12.5, fill: C.txt, style: typeA(sector, 0.3, d + 0.05) });
    s += text(build, col.build, y, { size: 12, fill: C.mut, style: typeA(build, 0.3, d + 0.12) });
    const bw = f1((Math.log10(commits + 1) / maxLog) * 110);
    s += `<rect x="${col.bar}" y="${y - 9}" width="110" height="7" fill="${C.line2}" fill-opacity=".6"/><rect class="gx" x="${col.bar}" y="${y - 9}" width="${bw}" height="7" fill="${C.cyn}" style="${A('growx', 0.5, d + 0.3, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += text(String(commits), col.num, y, { size: 12, fill: C.yel, weight: 700, anchor: 'end', style: A('fade', 0.2, d + 0.5) });
  });
  const total = rows.reduce((a, r) => a + r[3], 0);
  const foot = `${rows.length} deployments logged · ${total} commits · client names withheld`;
  const fy = Y0 + rows.length * LH + 16;
  s += textParts([['> ', C.yel], [foot, C.cyn]], 40, fy, { size: 12.5, style: typeA(`> ${foot}`, 0.6, 0.4 + rows.length * 0.18 + 0.4) });
  s += `<rect x="${f1(40 + tw(`> ${foot}`, 12.5) + 6)}" y="${fy - 11}" width="8" height="14" fill="${C.cyn}" style="${A('blink', 1, 0, 'linear', 'infinite')}"/>`;
  s += fr.front;
  return doc(ctx, '03 // Deployment log', `Client work, names withheld. ${rows.map(([d, sec, b, c]) => `${d}: ${sec.toLowerCase()} — ${b} (${c} commits)`).join('. ')}.`, s);
}

/* ══ 04 · TELEMETRY ══════════════════════════════════════════════════════════ */
function odometer(ctx, str, x, base, size, delay, id) {
  const a = size * 0.6, lh = f1(size * 1.1);
  ctx.def(`<clipPath id="od${id}"><rect x="${x - 4}" y="${f1(base - size * 0.92)}" width="${f1(len(str) * a + 8)}" height="${f1(size * 1.12)}"/></clipPath>`);
  let s = `<g clip-path="url(#od${id})">`;
  [...str].forEach((ch, k) => {
    const cx = x + k * a;
    if (!/\d/.test(ch)) { s += text(ch, cx, base, { size, fill: C.yel, weight: 700, fit: false }); return; }
    let col = '';
    for (let n = 0; n <= 9; n++) col += text(String(n), cx, base + n * lh, { size, fill: C.yel, weight: 700, fit: false });
    s += `<g style="transform:translateY(-${f1(+ch * lh)}px);${A('odo', 1.4 + k * 0.15, delay, 'cubic-bezier(.15,.85,.25,1)')}">${col}</g>`;
  });
  return s + '</g>';
}
function telemetry() {
  const ctx = new Ctx(346);
  const T = DATA.telemetry, fr = frame(ctx, { glows: [[720, 190, 330, C.yel, 0.05]] });
  let s = fr.back + header(ctx, '04', 'TELEMETRY', 'SRC: GIT LOG --AUTHOR // JUL-NOV 2026');
  T.counters.forEach(([num, label], i) => {
    const x = 40 + (i % 2) * 230, y = 70 + Math.floor(i / 2) * 100;
    check(tw(label, 10, 2) <= 210, `counter label too long: ${label}`);
    s += `<path d="M${x} ${y + 14}V${y}H${x + 14}" fill="none" stroke="${C.yel}" stroke-width="2"/>`;
    s += odometer(ctx, num, x + 12, y + 52, 40, 0.4 + i * 0.2, i);
    s += text(label, x + 12, y + 76, { size: 10, ls: 2, fill: C.mut, style: A('fade', 0.3, 0.9 + i * 0.2) });
  });
  // monthly commits, segmented bars
  const max = Math.max(...T.months.map((m) => m[1]));
  const x0 = 548, base = 268, mh = 150, bw = 58, gap = 24, span = T.months.length * (bw + gap) - gap;
  [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<line x1="${x0 - 10}" y1="${f1(base - f * mh)}" x2="${x0 + span + 10}" y2="${f1(base - f * mh)}" stroke="${C.line2}" stroke-dasharray="2 4"/>`; });
  s += `<line x1="${x0 - 10}" y1="${base}" x2="${x0 + span + 10}" y2="${base}" stroke="${C.mut}" stroke-opacity=".5"/>`;
  T.months.forEach(([m, v], k) => {
    const bh = f1((v / max) * mh), bx = x0 + k * (bw + gap);
    s += `<rect class="gy" x="${bx}" y="${f1(base - bh)}" width="${bw}" height="${bh}" fill="url(#seg)" style="${A('growy', 0.9, 0.5 + k * 0.12, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += text(String(v), bx + bw / 2, base - bh - 8, { size: 11, fill: C.txt, anchor: 'middle', style: A('fade', 0.3, 1.2 + k * 0.12) });
    s += text(m, bx + bw / 2, base + 18, { size: 10, ls: 2, fill: C.mut, anchor: 'middle' });
    if (v === max) s += text('PEAK', bx + bw / 2, base - bh - 26, { size: 9.5, ls: 2, fill: C.yel, anchor: 'middle', style: A('blink', 1.3, 2, 'linear', 'infinite') });
  });
  const sk = ctx.kf('sample', `from{transform:translateX(0px)}to{transform:translateX(${span + 20}px)}`);
  s += `<line x1="${x0 - 10}" y1="${base - mh - 30}" x2="${x0 - 10}" y2="${base}" stroke="${C.cyn}" stroke-opacity=".55" style="${A(sk, 3.4, 1.6, 'linear', 'infinite')}"/>`;
  // own vs client split
  const tot = T.own + T.client, ow = f1((T.own / tot) * 920);
  const lo = `OWN PRODUCTS ${T.own} // ${Math.round((T.own / tot) * 100)}%`, lc = `${Math.round((T.client / tot) * 100)}% // ${T.client} CLIENT WORK`;
  s += text(lo, 40, 304, { size: 10.5, ls: 1.5, fill: C.yel }) + text(lc, 960, 304, { size: 10.5, ls: 1.5, fill: C.cyn, anchor: 'end' });
  s += `<rect class="gx" x="40" y="312" width="${ow}" height="8" fill="${C.yel}" style="${A('growx', 1, 1.2, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += `<rect class="gx" x="${f1(40 + ow + 3)}" y="312" width="${f1(920 - ow - 3)}" height="8" fill="${C.cyn}" style="${A('growx', 0.8, 1.9, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += fr.front;
  return doc(ctx, '04 // Telemetry', `${T.counters.map(([n, l]) => `${n} ${l.toLowerCase()}`).join(', ')}. Commits per month: ${T.months.map(([m, v]) => `${m} ${v}`).join(', ')}. Own products ${T.own}, client work ${T.client}.`, s);
}

/* ══ 05 · LOADOUT ════════════════════════════════════════════════════════════ */
function loadout() {
  const BW = 298, BH = 120, G = 15, X0 = 38, Y0 = 70;
  const ctx = new Ctx(Y0 + 2 * BH + G + 30);
  const fr = frame(ctx, { glows: [[500, 190, 460, C.cyn, 0.045]] });
  let s = fr.back + header(ctx, '05', 'LOADOUT', `INSTALLED MODULES // ${DATA.loadout.length} BAYS`);
  const pk = ctx.kf('bayp', `from{transform:translateX(0px)}to{transform:translateX(${BW - 32 - 30}px)}`);
  DATA.loadout.forEach(([name, l1, l2], i) => {
    const x = X0 + (i % 3) * (BW + G), y = Y0 + Math.floor(i / 3) * (BH + G), d0 = 0.25 + i * 0.15;
    [name, l1, l2].forEach((t, k) => check(tw(t, 13, k ? 0 : 2) <= BW - 32, `loadout text too long: ${t}`));
    s += `<g style="${A('bootin', 0.8, d0)}"><path d="${cham(x, y, BW, BH, 12, 'tr bl')}" fill="${C.card}" stroke="${C.line2}"/>`;
    s += text(`BAY-0${i + 1}`, x + 16, y + 24, { size: 9.5, ls: 2, fill: C.dim }) + led(x + BW - 22, y + 20, C.grn, i * 0.2, 2);
    s += text(name, x + 16, y + 46, { size: 13, ls: 2, fill: C.yel, weight: 700 }) + '</g>';
    s += text(l1, x + 16, y + 72, { size: 13, fill: C.txt, style: typeA(l1, 0.3, d0 + 0.35) });
    s += text(l2, x + 16, y + 94, { size: 13, fill: C.txt, style: typeA(l2, 0.3, d0 + 0.5) });
    s += `<rect x="${x + 16}" y="${y + 106}" width="${BW - 32}" height="3" fill="${C.line2}"/>`;
    s += `<rect class="gx" x="${x + 16}" y="${y + 106}" width="${BW - 32}" height="3" fill="${C.yel}" style="${A('growx', 0.7, d0 + 0.6, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += `<rect x="${x + 16}" y="${y + 105}" width="30" height="5" fill="#fff" fill-opacity=".7" style="${A(pk, 1.8, d0 + 1.4 + i * 0.2, 'ease-in-out', 'infinite')};animation-direction:alternate"/>`;
  });
  s += noise(ctx, 61, 4, [40, 80, 900, 220]) + fr.front;
  return doc(ctx, '05 // Loadout', DATA.loadout.map(([n, a, b]) => `${n}: ${a} · ${b}`).join('. ') + '.', s);
}

/* ══ END OF TRANSMISSION ═════════════════════════════════════════════════════ */
function eot() {
  const ctx = new Ctx(226);
  const fr = frame(ctx, { glows: [[500, 110, 380, C.yel, 0.06]] });
  let s = fr.back + stripes(ctx, 'st1', 26, 16, W - 52, 10);
  s += text('// END OF TRANSMISSION', W / 2, 60, { size: 11, ls: 4, fill: C.yel, anchor: 'middle', style: A('bootin', 1, 0.3) });
  const big = "LET'S BUILD SOMETHING THAT RUNS WITHOUT YOU.";
  check(tw(big, 23) <= W - 80, 'sign-off too long');
  s += glitch(ctx, (col) => text(big, W / 2, 102, { size: 23, weight: 700, fill: col || C.txt, anchor: 'middle' }), { seed: 91, period: 5.8, delay: 0.8, dx: 12 });
  const cmd = '> open_channel --linkedin alaahlb --github alaahlb';
  s += text(cmd, W / 2, 142, { size: 13, fill: C.cyn, anchor: 'middle', style: typeA(cmd, 0.9, 0.6) });
  s += `<rect x="${f1(W / 2 + tw(cmd, 13) / 2 + 6)}" y="131" width="8" height="14" fill="${C.cyn}" style="${A('blink', 1, 0, 'linear', 'infinite')}"/>`;
  for (let i = 0; i < 5; i++) {
    const bh = 4 + i * 2.5;
    s += `<rect x="${40 + i * 6}" y="${f1(186 - bh)}" width="3.5" height="${bh}" fill="${C.grn}" style="${A('pulse', 1.4, -i * 0.18, 'steps(2,end)', 'infinite')}"/>`;
  }
  s += text('SIGNAL // STABLE', 78, 186, { size: 10, ls: 2, fill: C.mut });
  s += text('AH-06 // GMT+4 // UAE', W - 40, 186, { size: 10, ls: 2, fill: C.dim, anchor: 'end' });
  s += stripes(ctx, 'st2', 26, 200, W - 52, 10, 0.3);
  s += noise(ctx, 73, 5, [40, 40, 900, 150]) + fr.front;
  return doc(ctx, 'End of transmission', `${big} Reach Alaa on LinkedIn or GitHub: alaahlb.`, s);
}

/* ══ MOBILE — served to viewports ≤ 600px via <picture><source media> ═════════
 * GitHub's mobile README column is ~280-350px wide (308px on a 390px phone).
 * A 340-unit canvas renders at ~0.8-1.0x there, so 13-unit text stays 11-13px.
 * These are re-layouts, not resizes: one column, copy re-flowed by wrap(), the
 * deployment table as stacked entries, the name over two lines.             */
const MW = 340, MX = 18, MIN = MW - MX * 2; // canvas width, side margin, inner width (304)

/** greedy word-wrap to a pixel width, using the same monospace advance as tw() */
function wrap(str, size, maxW, ls = 0) {
  const lines = [];
  let cur = '';
  for (const word of str.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (tw(next, size, ls) <= maxW) { cur = next; continue; }
    check(tw(word, size, ls) <= maxW, `word too long to wrap: ${word}`);
    lines.push(cur);
    cur = word;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** chips that wrap onto new rows; pure, so it can also be called just to measure */
function chipsFlow(items, x, y, maxW, delay, { size = 9, ls = 0.8, padX = 7, gap = 5, h = 18, rowGap = 6 } = {}) {
  let cx = x, cy = y, s = '';
  items.forEach((t, k) => {
    const w = tw(t, size, ls) + padX * 2;
    check(w <= maxW, `chip wider than its row: ${t}`);
    if (cx > x && cx + w > x + maxW) { cx = x; cy += h + rowGap; }
    s += `<g style="${A('fade', 0.25, delay + k * 0.08)}"><path d="${cham(cx, cy, w, h, 4, 'tl br')}" fill="${C.cyn}" fill-opacity=".05" stroke="${C.line2}"/>${text(t, cx + padX, cy + 12.8, { size, ls, fill: C.mut })}</g>`;
    cx += w + gap;
  });
  return { s, h: cy - y + h };
}

function mHero() {
  const ctx = new Ctx(748, MW);
  const CX = MW / 2, CY = 560, R = 0.6;
  const fr = frame(ctx, { glows: [[90, 210, 220, C.yel, 0.08], [CX, CY, 180, C.cyn, 0.1]] });
  let s = fr.back + `<g style="${A('flick', 9, 4, 'linear', 'infinite')}">`;

  // top bar
  s += `<path d="M1 18L18 1H${MW - 1}V32H1Z" fill="${C.strip}"/><line x1="1" y1="32" x2="${MW - 1}" y2="32" stroke="${C.line2}"/>`;
  s += `<rect x="${MX}" y="12" width="7" height="7" fill="${C.yel}" style="${A('pulse', 1.8, 0, 'ease-in-out', 'infinite')}"/>`;
  s += text('SYS://OPERATOR', MX + 13, 20, { size: 9.5, ls: 1.6, fill: C.yel });
  for (let i = 0; i < 5; i++) {
    const bh = 3 + i * 2;
    s += `<rect x="${150 + i * 5}" y="${23 - bh}" width="3" height="${bh}" fill="${C.cyn}" style="${A('pulse', 1.4, -i * 0.18, 'steps(2,end)', 'infinite')}"/>`;
  }
  const live = 'LIVE // GMT+4';
  check(MX + 13 + tw('SYS://OPERATOR', 9.5, 1.6) < 146 && MW - MX - tw(live, 9.5, 1.6) - 16 > 178, 'mobile top bar collides');
  s += `<circle cx="${f1(MW - MX - tw(live, 9.5, 1.6) - 10)}" cy="16.5" r="3" fill="${C.red}" style="${A('blink', 1.2, 0, 'linear', 'infinite')}"/>`;
  s += text(live, MW - MX, 20, { size: 9.5, ls: 1.6, fill: C.mut, anchor: 'end' });

  // boot log, shortened to fit
  const pad = (t, n) => t + '.'.repeat(Math.max(0, n - t.length));
  const BS = 10.5, ok = [' [ OK ]', C.grn];
  const log = [
    [['> ', C.yel], [pad('uplink.open uae-01 ', 28), C.mut], ok],
    [['> ', C.yel], [pad('auth.handshake ', 28), C.mut], ok],
    [['> ', C.yel], ['decrypt profile.bin', C.mut]],
    [['> ', C.yel], [pad('mount /ops /stack /stats ', 28), C.mut], ok],
  ];
  const T0 = [0.15, 0.55, 0.9, 1.6], TD = [0.35, 0.3, 0.25, 0.3];
  log.forEach((parts, i) => {
    const all = parts.map((p) => p[0]).join('');
    check(tw(all, BS) <= MIN, `mobile boot line too long: ${all}`);
    s += textParts(parts, MX, 54 + i * 17, { size: BS, style: typeA(all, TD[i], T0[i]) });
  });
  const barX = MX + tw('> decrypt profile.bin', BS) + 8, barY = 54 + 2 * 17;
  s += `<rect x="${f1(barX)}" y="${barY - 8}" width="92" height="9" fill="none" stroke="${C.line2}"/>`;
  s += `<rect class="gx" x="${f1(barX + 2)}" y="${barY - 6}" width="88" height="5" fill="url(#seg)" style="${A('growx', 0.45, 1.15, 'steps(9,end)')}"/>`;
  check(barX + 100 + tw('100%', BS) <= MW - MX, 'mobile decrypt bar overflows');
  s += text('100%', barX + 100, barY, { size: BS, fill: C.grn, style: A('fade', 0.01, 1.6, 'steps(1,end)') });

  // the name over two lines — as big as the column allows
  const w1 = wordmark('ALAA', 'wm1'), w2 = wordmark('HALABI', 'wm2'), NS = f1(MIN / w2.width);
  check(MX + w2.width * NS <= MW - MX, 'mobile wordmark too wide');
  ctx.def(w1.def + w2.def);
  ctx.def(`<mask id="cut" maskUnits="userSpaceOnUse" x="-60" y="-20" width="600" height="140"><rect x="-60" y="-20" width="600" height="140" fill="#fff"/><rect x="-60" y="72" width="600" height="3.5" fill="#000"/></mask>`);
  s += `<rect x="${MX}" y="118" width="3" height="10" fill="${C.yel}"/>`;
  s += text('OPERATOR', MX + 9, 127, { size: 9.5, ls: 2.6, fill: C.yel, style: A('fade', 0.01, 1.85, 'steps(1,end)') });
  s += `<line x1="${f1(MX + 9 + tw('OPERATOR', 9.5, 2.6) + 10)}" y1="123" x2="${MW - MX}" y2="123" stroke="${C.line2}"/>`;
  [['wm1', 136, 11, 1.95], ['wm2', 214, 12, 2.1]].forEach(([id, y, seed, delay]) => {
    s += `<g transform="translate(${MX} ${y}) scale(${NS})" mask="url(#cut)"><g style="${A('bootin', 0.9, delay)}">`;
    s += `<use href="#${id}" x="-4" fill="${C.cyn}" fill-opacity=".5"/><use href="#${id}" x="4" fill="${C.red}" fill-opacity=".45"/>`;
    s += glitch(ctx, (col) => `<use href="#${id}" fill="${col || C.yel}"/>`, { seed, period: 5.2 + (seed - 11) * 1.3, delay, at: 0.18, dx: 16 });
    s += '</g></g>';
  });
  s += `<rect class="gx" x="${MX}" y="292" width="100" height="4" fill="${C.yel}" style="${A('growx', 0.5, 2.3, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += `<line x1="${MX + 108}" y1="294" x2="${MW - MX}" y2="294" stroke="${C.line2}"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${MX + 116 + i * 8}" y="291" width="4" height="6" fill="${C.cyn}" style="${A('pulse', 1.2, i * 0.15, 'steps(2,end)', 'infinite')}"/>`;

  // role, tagline, status chips
  ['SOFTWARE & AI ENGINEER', '// DIGITAL SYSTEMS BUILDER'].forEach((t, i) => {
    check(tw(t, 12, 1.1) <= MIN, `mobile role too long: ${t}`);
    s += text(t, MX, 320 + i * 18, { size: 12, ls: 1.1, fill: C.cyn, style: typeA(t, 0.45, 2.4 + i * 0.45) });
  });
  const tag = wrap(DATA.tagline, 13, MIN);
  check(tag.length <= 2, 'mobile tagline wraps to more than 2 lines');
  tag.forEach((t, i) => { s += text(t, MX, 366 + i * 19, { size: 13, fill: C.txt, style: typeA(t, 0.45, 3.3 + i * 0.45) }); });
  [[['ONLINE', C.grn, true], ['LOC: UAE', C.cyn]], [['OPEN TO COLLABORATE', C.yel]]].forEach((row, r) => {
    let chx = MX;
    const y = 400 + r * 30;
    row.forEach(([label, col, dot], k) => {
      const w = tw(label, 10.5, 1.3) + 22 + (dot ? 13 : 0);
      s += `<g style="${A('fade', 0.25, 4.1 + (r * 2 + k) * 0.15)}"><path d="${cham(chx, y, w, 24, 6, 'tl br')}" fill="${col}" fill-opacity=".07" stroke="${col}" stroke-opacity=".65"/>`;
      if (dot) s += led(chx + 13, y + 12, col, 0);
      s += text(label, chx + 11 + (dot ? 13 : 0), y + 16, { size: 10.5, ls: 1.3, fill: col }) + '</g>';
      chx += w + 8;
    });
    check(chx - 8 <= MW - MX, 'mobile status chips overflow');
  });

  // reticle, flanked by hex streams
  const ret = reticle(ctx, CX, CY, R, { label: 9, sub: 8.5, tracking: false });
  s += ret.s;
  const [, by1, , by2] = ret.box;
  ctx.def(`<clipPath id="hx"><rect x="${MX}" y="${by1}" width="${MIN}" height="${f1(by2 - by1)}"/></clipPath>`);
  const hr = rng(5), n = 13, colH = n * 14;
  check(colH >= by2 - by1, 'mobile hex column shorter than its window');
  const hk = ctx.kf('hx', `from{transform:translateY(0px)}to{transform:translateY(-${colH}px)}`);
  for (const [x, dur] of [[24, 9], [304, 13]]) {
    let col = '';
    for (let i = 0; i < n; i++) col += text(Math.floor(hr() * 256).toString(16).toUpperCase().padStart(2, '0'), x, i * 14, { size: 9, fill: i % 9 === 4 ? C.yel : C.dim, fit: false });
    s += `<g clip-path="url(#hx)"><g style="${A(hk, dur, 0, 'linear', 'infinite')}"><g transform="translate(0 ${f1(by1 + 12)})">${col}</g><g transform="translate(0 ${f1(by1 + 12 + colH)})">${col}</g></g></g>`;
  }
  const er = rng(77);
  for (let i = 0; i < 17; i++) {
    s += `<rect class="gy" x="${CX - 85 + i * 10}" y="670" width="6" height="16" fill="${i % 7 === 3 ? C.yel : C.cyn}" fill-opacity=".85" style="${A('eq', 0.55 + er() * 0.9, -er() * 2, 'ease-in-out', 'infinite')}"/>`;
  }

  // ticker + hazard band
  const TICK = DATA.ticker.join('  //  ') + '  //  ', tsz = 9, tls = 1.5;
  const copyW = tw(TICK, tsz, tls) + tls;
  ctx.def(`<clipPath id="tk"><rect x="17" y="694" width="${MW - 34}" height="20"/></clipPath>`);
  s += `<rect x="16" y="694" width="${MW - 32}" height="20" fill="${C.strip}" stroke="${C.line2}"/>`;
  const mk = ctx.kf('marq', `from{transform:translateX(0px)}to{transform:translateX(-${f1(copyW)}px)}`);
  s += `<g clip-path="url(#tk)"><g style="${A(mk, copyW / 30, 0, 'linear', 'infinite')}">${text(TICK, 26, 708, { size: tsz, ls: tls, fill: C.mut })}${text(TICK, 26 + copyW, 708, { size: tsz, ls: tls, fill: C.mut })}</g></g>`;
  s += stripes(ctx, 'st', 16, 724, 100, 11);
  s += text('ALL SYSTEMS NOMINAL', 126, 733, { size: 8.5, ls: 1.3, fill: C.mut });
  s += text('AH-00', MW - MX, 733, { size: 8.5, ls: 1.3, fill: C.dim, anchor: 'end' });

  s += noise(ctx, 31, 5, [MX, 40, MIN, 660]);
  s += '</g>' + fr.front;
  return doc(ctx, 'Alaa Halabi — operator profile',
    `Alaa Halabi. ${DATA.role}. ${DATA.tagline} Based in the UAE, open to collaborate.`, s);
}

function mProfile() {
  const paras = [DATA.mission.slice(0, 4).join(' '), DATA.mission.slice(5).join(' ')];
  const ML = paras.map((p) => wrap(p, 13.5, MIN));
  const nLines = ML.reduce((a, l) => a + l.length, 0);
  const divY = 104 + nLines * 20 + ML.length * 12 - 8, dy0 = divY + 56;
  const ctx = new Ctx(dy0 + 3 * 44 + 18 + 26, MW);
  const fr = frame(ctx, { glows: [[90, 180, 220, C.yel, 0.05]] });
  let s = fr.back + header(ctx, '01', 'PROFILE', null);
  s += text('MISSION', MX, 80, { size: 10, ls: 2.6, fill: C.yel });
  let y = 104, k = 0;
  ML.forEach((lines, pi) => {
    lines.forEach((ln) => {
      s += text(ln, MX, y, { size: 13.5, fill: pi ? C.yel : C.txt, style: typeA(ln, 0.28, 0.4 + k * 0.2) });
      y += 20; k++;
    });
    y += 12;
  });
  s += `<line x1="${MX}" y1="${divY}" x2="${MW - MX}" y2="${divY}" stroke="${C.line2}"/>`;
  const pk = ctx.kf('pdh', `from{transform:translateX(0px)}to{transform:translateX(${MIN - 28}px)}`);
  s += `<rect x="${MX}" y="${divY - 1.5}" width="28" height="3" fill="${C.yel}" style="${A(pk, 2.6, 0.8, 'cubic-bezier(.7,0,.3,1)', 'infinite')};animation-direction:alternate"/>`;
  s += text('DIRECTIVES', MX, divY + 26, { size: 10, ls: 2.6, fill: C.yel });
  DATA.directives.forEach(([key, v, gloss], i) => {
    const yy = dy0 + i * 44, d = 1.6 + i * 0.25, main = `${key} > ${v}`;
    check(MX + 36 + tw(main, 13) <= MW - MX && MX + 36 + tw(gloss, 10.5) <= MW - MX, `mobile directive too long: ${main}`);
    s += `<rect class="gy" x="${MX}" y="${yy - 11}" width="3" height="30" fill="${C.yel}" style="${A('growy', 0.4, d, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += text(`0${i + 1}`, MX + 10, yy, { size: 13, fill: C.yel, weight: 700, style: A('fade', 0.01, d, 'steps(1,end)') });
    s += textParts([[key, C.txt, 700], [` > ${v}`, C.mut]], MX + 36, yy, { size: 13, style: typeA(main, 0.3, d + 0.05) });
    s += text(gloss, MX + 36, yy + 18, { size: 10.5, fill: C.mut, style: A('fade', 0.3, d + 0.3) });
  });
  s += glitch(ctx, (col) => text('// AH-01', MW - MX - 4, ctx.h - 10, { size: 8.5, ls: 2, fill: col || C.dim, anchor: 'end' }), { seed: 3, period: 6.4, delay: 1, dx: 6 });
  s += noise(ctx, 17, 3, [MX, 70, MIN, 380]) + fr.front;
  return doc(ctx, '01 // Profile', `${paras.join(' ')} Directives: ${DATA.directives.map(([key, v]) => `${key.toLowerCase()} over ${v}`).join('; ')}.`, s);
}

/** a mobile card's internal layout, relative to its top — pure, used to size the panel first */
function mCardLayout([, , , desc, tags]) {
  const lines = wrap(desc.join(' '), 13, MIN - 28);
  const chipsY = 101 + (lines.length - 1) * 19 + 16;
  const meterY = chipsY + chipsFlow(tags, 0, 0, MIN - 28, 0).h + 24;
  return { lines, chipsY, meterY, h: meterY + 16 };
}
function mCard(ctx, [code, cls, [status, sc], , tags, [mlabel, mfrac]], x, y, w, L, i) {
  const h = L.h, d0 = 0.2 + i * 0.12, d = cham(x, y, w, h, 11, 'tl br');
  ctx.def(`<clipPath id="cc${i}"><path d="${d}"/></clipPath>`);
  let s = `<path d="${d}" fill="${C.card}" stroke="${C.line2}" pathLength="100" style="stroke-dasharray:100;${A('draw', 1.2, d0, 'cubic-bezier(.6,0,.2,1)')}"/>`;
  s += `<rect class="gx" x="${x + 11}" y="${y}" width="60" height="3" fill="${C.yel}" style="${A('growx', 0.5, d0 + 0.3, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += text(`OP-0${i + 1}`, x + 14, y + 24, { size: 9, ls: 1.6, fill: C.dim });
  check(14 + tw(code, 20, 2) + 12 + tw(status, 10, 1.5) + 32 + 14 <= w, `mobile codename + status collide: ${code}`);
  s += `<g style="${A('bootin', 0.7, d0 + 0.2)}">` + glitch(ctx, (col) => text(code, x + 14, y + 48, { size: 20, ls: 2, weight: 700, fill: col || C.yel }), { seed: 40 + i, period: 7, delay: 2 + i * 1.15, dx: 8 }) + '</g>';
  s += pill(x + w - 14, y + 12, status, C[sc], d0);
  check(tw(cls, 9.5, 1.1) <= w - 28, `mobile class line too long: ${cls}`);
  s += text(cls, x + 14, y + 68, { size: 9.5, ls: 1.1, fill: C.cyn, style: typeA(cls, 0.35, d0 + 0.45) });
  s += `<line x1="${x + 14}" y1="${y + 79}" x2="${x + w - 14}" y2="${y + 79}" stroke="${C.line2}"/>`;
  L.lines.forEach((ln, j) => {
    s += text(ln, x + 14, y + 101 + j * 19, { size: 13, fill: C.txt, style: typeA(ln, 0.22, d0 + 0.7 + j * 0.12) });
  });
  s += chipsFlow(tags, x + 14, y + L.chipsY, w - 28, d0 + 1.2).s;
  const my = y + L.meterY, mls = 1.1, mx = x + 14 + tw(mlabel, 10, mls) + 12, mw = x + w - 14 - mx, n = 16, segW = mw / n;
  check(mw > 80, `mobile meter has no room: ${mlabel}`);
  const on = Math.max(1, Math.round(mfrac * n));
  s += text(mlabel, x + 14, my, { size: 10, ls: mls, fill: C.yel, weight: 700 });
  for (let k = 0; k < n; k++) {
    const lit = k < on;
    s += `<rect x="${f1(mx + k * segW)}" y="${my - 8}" width="${f1(segW - 2)}" height="8" fill="${lit ? C.yel : C.line2}"${lit ? ` style="${A('fade', 0.05, d0 + 1.4 + k * 0.04, 'steps(1,end)')}"` : ''}/>`;
  }
  ctx.def(`<clipPath id="mc${i}"><rect x="${f1(mx)}" y="${my - 8}" width="${f1(on * segW - 2)}" height="8"/></clipPath>`);
  const mk = ctx.kf(`mt${i}`, `from{transform:translateX(0px)}to{transform:translateX(${f1(Math.max(segW, on * segW - segW * 2))}px)}`);
  s += `<g clip-path="url(#mc${i})"><rect x="${f1(mx)}" y="${my - 8}" width="${f1(segW * 2)}" height="8" fill="#fff" fill-opacity=".55" style="${A(mk, 1.6, d0 + 2.4, 'ease-in-out', 'infinite')};animation-direction:alternate"/></g>`;
  const ck = ctx.kf(`cs${h}`, `0%{transform:translateY(0px);opacity:0}8%{opacity:1}55%{transform:translateY(${h + 40}px);opacity:1}56%,100%{transform:translateY(${h + 40}px);opacity:0}`);
  s += `<g clip-path="url(#cc${i})"><rect x="${x}" y="${y - 40}" width="${w}" height="40" fill="url(#cs)" style="${A(ck, 9, 1 + i * 1.3, 'linear', 'infinite')}"/></g>`;
  s += `<path d="M${x + w - 26} ${y + h}H${x + w - 11}L${x + w} ${y + h - 11}V${y + h - 26}" fill="none" stroke="${C.yel}" stroke-width="2" style="${A('pulse', 2.2, i * 0.3, 'ease-in-out', 'infinite')}"/>`;
  return s;
}
function mOperations() {
  const Y0 = 62, G = 12, L = DATA.products.map(mCardLayout);
  const ctx = new Ctx(Y0 + L.reduce((a, l) => a + l.h, 0) + G * (L.length - 1) + 22, MW);
  const fr = frame(ctx, { glows: [[MW / 2, ctx.h * 0.3, 240, C.yel, 0.045], [MW / 2, ctx.h * 0.75, 240, C.cyn, 0.05]] });
  let s = fr.back + header(ctx, '02', 'OPERATIONS', null);
  let y = Y0;
  DATA.products.forEach((p, i) => { s += mCard(ctx, p, MX, y, MIN, L[i], i); y += L[i].h + G; });
  s += fr.front;
  return doc(ctx, '02 // Active operations', DATA.products.map(([code, cls, st, desc]) => `${code} (${cls.toLowerCase()}, ${st[0].toLowerCase()}): ${desc.join(' ')}`).join(' '), s);
}

function mDeployments() {
  const rows = DATA.deployments, Y0 = 96, EH = 60;
  const ctx = new Ctx(Y0 + rows.length * EH + 46, MW);
  const fr = frame(ctx, { glows: [[MW / 2, 240, 240, C.cyn, 0.04]] });
  let s = fr.back + header(ctx, '03', 'DEPLOY LOG', null);
  s += text('CLIENT WORK // NAMES WITHHELD', MX, 68, { size: 9, ls: 1.5, fill: C.dim });
  const maxLog = Math.log10(Math.max(...rows.map((r) => r[3])) + 1);
  const rk = ctx.kf('redact', 'from{transform:translateX(0px)}to{transform:translateX(80px)}');
  rows.forEach(([date, sector, build, commits], i) => {
    const y = Y0 + i * EH, d = 0.35 + i * 0.16;
    check(tw(sector, 12) <= MIN && tw(build, 11) <= MIN, `mobile deployment row too long: ${sector} / ${build}`);
    s += `<line x1="${MX}" y1="${y - 17}" x2="${MW - MX}" y2="${y - 17}" stroke="${C.line2}" stroke-opacity=".6"/>`;
    s += text(date, MX, y, { size: 10.5, fill: C.mut, style: typeA(date, 0.15, d) });
    ctx.def(`<clipPath id="rc${i}"><rect x="76" y="${y - 10}" width="56" height="12"/></clipPath>`);
    s += `<rect x="76" y="${y - 10}" width="56" height="12" fill="${C.redact}" stroke="${C.line2}" style="${A('fade', 0.2, d)}"/>`;
    s += `<g clip-path="url(#rc${i})"><rect x="54" y="${y - 10}" width="18" height="12" fill="#fff" fill-opacity=".08" style="${A(rk, 2.6, d + i * 0.2, 'ease-in-out', 'infinite')}"/></g>`;
    const bw = f1((Math.log10(commits + 1) / maxLog) * 120);
    s += `<rect x="142" y="${y - 7}" width="120" height="5" fill="${C.line2}" fill-opacity=".6"/><rect class="gx" x="142" y="${y - 7}" width="${bw}" height="5" fill="${C.cyn}" style="${A('growx', 0.5, d + 0.3, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += text(String(commits), MW - MX, y, { size: 11.5, fill: C.yel, weight: 700, anchor: 'end', style: A('fade', 0.2, d + 0.5) });
    s += text(sector, MX, y + 19, { size: 12, fill: C.txt, style: typeA(sector, 0.3, d + 0.05) });
    s += text(build, MX, y + 36, { size: 11, fill: C.mut, style: typeA(build, 0.3, d + 0.12) });
  });
  const total = rows.reduce((a, r) => a + r[3], 0), fy = Y0 + rows.length * EH - 4;
  const l1 = `> ${rows.length} deployments logged · ${total} commits`, l2 = 'client names withheld';
  check(tw(l1, 11) <= MIN, 'mobile deployment footer too long');
  const fd = 0.35 + rows.length * 0.16 + 0.4;
  s += textParts([['> ', C.yel], [l1.slice(2), C.cyn]], MX, fy, { size: 11, style: typeA(l1, 0.5, fd) });
  s += text(l2, MX + 13, fy + 17, { size: 11, fill: C.cyn, style: typeA(l2, 0.3, fd + 0.5) });
  s += `<rect x="${f1(MX + 13 + tw(l2, 11) + 5)}" y="${fy + 7}" width="7" height="12" fill="${C.cyn}" style="${A('blink', 1, 0, 'linear', 'infinite')}"/>`;
  s += fr.front;
  return doc(ctx, '03 // Deployment log', `Client work, names withheld. ${rows.map(([dt, sec, b, c]) => `${dt}: ${sec.toLowerCase()} — ${b} (${c} commits)`).join('. ')}.`, s);
}

function mTelemetry() {
  const ctx = new Ctx(436, MW);
  const T = DATA.telemetry, fr = frame(ctx, { glows: [[MW / 2, 300, 220, C.yel, 0.05]] });
  let s = fr.back + header(ctx, '04', 'TELEMETRY', null);
  T.counters.forEach(([num, label], i) => {
    const x = MX + (i % 2) * 152, y = 62 + Math.floor(i / 2) * 80;
    check(tw(label, 8.5, 1.1) <= 140, `mobile counter label too long: ${label}`);
    s += `<path d="M${x} ${y + 11}V${y}H${x + 11}" fill="none" stroke="${C.yel}" stroke-width="2"/>`;
    s += odometer(ctx, num, x + 9, y + 40, 30, 0.4 + i * 0.2, i);
    s += text(label, x + 9, y + 58, { size: 8.5, ls: 1.1, fill: C.mut, style: A('fade', 0.3, 0.9 + i * 0.2) });
  });
  const max = Math.max(...T.months.map((m) => m[1]));
  const x0 = 34, base = 360, mh = 100, bw = 42, gap = 14, span = T.months.length * (bw + gap) - gap;
  check(x0 + span + 8 <= MW - MX, 'mobile chart too wide');
  [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<line x1="${x0 - 8}" y1="${f1(base - f * mh)}" x2="${x0 + span + 8}" y2="${f1(base - f * mh)}" stroke="${C.line2}" stroke-dasharray="2 4"/>`; });
  s += `<line x1="${x0 - 8}" y1="${base}" x2="${x0 + span + 8}" y2="${base}" stroke="${C.mut}" stroke-opacity=".5"/>`;
  T.months.forEach(([m, v], k) => {
    const bh = f1((v / max) * mh), bx = x0 + k * (bw + gap);
    s += `<rect class="gy" x="${bx}" y="${f1(base - bh)}" width="${bw}" height="${bh}" fill="url(#seg)" style="${A('growy', 0.9, 0.5 + k * 0.12, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += text(String(v), bx + bw / 2, base - bh - 6, { size: 10, fill: C.txt, anchor: 'middle', style: A('fade', 0.3, 1.2 + k * 0.12) });
    s += text(m, bx + bw / 2, base + 15, { size: 8.5, ls: 1.5, fill: C.mut, anchor: 'middle' });
    if (v === max) s += text('PEAK', bx + bw / 2, base - bh - 21, { size: 8.5, ls: 1.5, fill: C.yel, anchor: 'middle', style: A('blink', 1.3, 2, 'linear', 'infinite') });
  });
  const sk = ctx.kf('sample', `from{transform:translateX(0px)}to{transform:translateX(${span + 16}px)}`);
  s += `<line x1="${x0 - 8}" y1="${base - mh - 26}" x2="${x0 - 8}" y2="${base}" stroke="${C.cyn}" stroke-opacity=".55" style="${A(sk, 3.4, 1.6, 'linear', 'infinite')}"/>`;
  const tot = T.own + T.client, ow = f1((T.own / tot) * MIN);
  const lo = `OWN PRODUCTS ${T.own} // ${Math.round((T.own / tot) * 100)}%`, lc = `${Math.round((T.client / tot) * 100)}% // ${T.client} CLIENT WORK`;
  check(tw(lo, 8.5, 1) + tw(lc, 8.5, 1) + 12 <= MIN, 'mobile split labels collide');
  s += text(lo, MX, 404, { size: 8.5, ls: 1, fill: C.yel }) + text(lc, MW - MX, 404, { size: 8.5, ls: 1, fill: C.cyn, anchor: 'end' });
  s += `<rect class="gx" x="${MX}" y="412" width="${ow}" height="7" fill="${C.yel}" style="${A('growx', 1, 1.2, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += `<rect class="gx" x="${f1(MX + ow + 3)}" y="412" width="${f1(MIN - ow - 3)}" height="7" fill="${C.cyn}" style="${A('growx', 0.8, 1.9, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
  s += fr.front;
  return doc(ctx, '04 // Telemetry', `${T.counters.map(([nm, l]) => `${nm} ${l.toLowerCase()}`).join(', ')}. Commits per month: ${T.months.map(([m, v]) => `${m} ${v}`).join(', ')}. Own products ${T.own}, client work ${T.client}.`, s);
}

function mLoadout() {
  const BH = 82, G = 9, Y0 = 62, n = DATA.loadout.length;
  const ctx = new Ctx(Y0 + n * BH + (n - 1) * G + 24, MW);
  const fr = frame(ctx, { glows: [[MW / 2, 300, 260, C.cyn, 0.045]] });
  let s = fr.back + header(ctx, '05', 'LOADOUT', null);
  const pk = ctx.kf('bayp', `from{transform:translateX(0px)}to{transform:translateX(${MIN - 24 - 28}px)}`);
  DATA.loadout.forEach(([name, l1, l2], i) => {
    const x = MX, y = Y0 + i * (BH + G), d0 = 0.25 + i * 0.15;
    check(64 + tw(name, 11.5, 1.5) <= MIN - 28 && tw(l1, 12) <= MIN - 24 && tw(l2, 12) <= MIN - 24, `mobile loadout text too long: ${name}`);
    s += `<g style="${A('bootin', 0.8, d0)}"><path d="${cham(x, y, MIN, BH, 9, 'tr bl')}" fill="${C.card}" stroke="${C.line2}"/>`;
    s += text(`BAY-0${i + 1}`, x + 12, y + 22, { size: 8.5, ls: 1.5, fill: C.dim }) + led(x + MIN - 16, y + 17, C.grn, i * 0.2, 2);
    s += text(name, x + 64, y + 22, { size: 11.5, ls: 1.5, fill: C.yel, weight: 700 }) + '</g>';
    s += text(l1, x + 12, y + 44, { size: 12, fill: C.txt, style: typeA(l1, 0.3, d0 + 0.35) });
    s += text(l2, x + 12, y + 62, { size: 12, fill: C.txt, style: typeA(l2, 0.3, d0 + 0.5) });
    s += `<rect x="${x + 12}" y="${y + 70}" width="${MIN - 24}" height="3" fill="${C.line2}"/>`;
    s += `<rect class="gx" x="${x + 12}" y="${y + 70}" width="${MIN - 24}" height="3" fill="${C.yel}" style="${A('growx', 0.7, d0 + 0.6, 'cubic-bezier(.2,.8,.2,1)')}"/>`;
    s += `<rect x="${x + 12}" y="${y + 69}" width="28" height="5" fill="#fff" fill-opacity=".7" style="${A(pk, 1.8, d0 + 1.4 + i * 0.2, 'ease-in-out', 'infinite')};animation-direction:alternate"/>`;
  });
  s += noise(ctx, 61, 3, [MX, 80, MIN, 480]) + fr.front;
  return doc(ctx, '05 // Loadout', DATA.loadout.map(([nm, a, b]) => `${nm}: ${a} · ${b}`).join('. ') + '.', s);
}

function mEot() {
  const ctx = new Ctx(222, MW);
  const fr = frame(ctx, { glows: [[MW / 2, 100, 190, C.yel, 0.06]] });
  let s = fr.back + stripes(ctx, 'st1', 16, 12, MW - 32, 9);
  s += text('// END OF TRANSMISSION', MW / 2, 44, { size: 9.5, ls: 3, fill: C.yel, anchor: 'middle', style: A('bootin', 1, 0.3) });
  const big = ["LET'S BUILD SOMETHING", 'THAT RUNS WITHOUT YOU.'];
  big.forEach((t) => check(tw(t, 17.5) <= MIN, `mobile sign-off too long: ${t}`));
  s += glitch(ctx, (col) => big.map((t, i) => text(t, MW / 2, 80 + i * 23, { size: 17.5, weight: 700, fill: col || C.txt, anchor: 'middle' })).join(''), { seed: 91, period: 5.8, delay: 0.8, dx: 8 });
  const c1 = '> open_channel --linkedin alaahlb', c2 = '--github alaahlb';
  check(tw(c1, 10.5) <= MIN, 'mobile command too long');
  s += text(c1, MW / 2, 136, { size: 10.5, fill: C.cyn, anchor: 'middle', style: typeA(c1, 0.7, 0.6) });
  s += text(c2, MW / 2, 152, { size: 10.5, fill: C.cyn, anchor: 'middle', style: typeA(c2, 0.4, 1.35) });
  s += `<rect x="${f1(MW / 2 + tw(c2, 10.5) / 2 + 5)}" y="142" width="6" height="12" fill="${C.cyn}" style="${A('blink', 1, 0, 'linear', 'infinite')}"/>`;
  for (let i = 0; i < 5; i++) {
    const bh = 3 + i * 2;
    s += `<rect x="${MX + i * 5}" y="${186 - bh}" width="3" height="${bh}" fill="${C.grn}" style="${A('pulse', 1.4, -i * 0.18, 'steps(2,end)', 'infinite')}"/>`;
  }
  s += text('SIGNAL // STABLE', MX + 32, 186, { size: 8.5, ls: 1.3, fill: C.mut });
  s += text('GMT+4 // UAE', MW - MX, 186, { size: 8.5, ls: 1.3, fill: C.dim, anchor: 'end' });
  s += stripes(ctx, 'st2', 16, 200, MW - 32, 9, 0.3);
  s += noise(ctx, 73, 3, [MX, 30, MIN, 140]) + fr.front;
  return doc(ctx, 'End of transmission', `${big.join(' ')} Reach Alaa on LinkedIn or GitHub: alaahlb.`, s);
}

/* ── build ────────────────────────────────────────────────────────────────── */
const files = {
  'hero.svg': hero(),
  'btn-linkedin.svg': button({ label: 'LINKEDIN', icon: 'in', solid: true, seed: 1, aria: 'Connect on LinkedIn' }),
  'btn-github.svg': button({ label: 'GITHUB', icon: 'gh', col: C.cyn, seed: 2, aria: 'GitHub profile' }),
  'btn-uae.svg': button({ label: 'UAE', icon: 'flag', col: C.red, seed: 3, aria: 'Based in the United Arab Emirates' }),
  'btn-email.svg': button({ label: 'alaahalabibusiness@gmail.com', icon: 'mail', col: C.cyn, seed: 4, aria: 'Email alaahalabibusiness@gmail.com' }),
  'profile.svg': profile(),
  'operations.svg': operations(),
  'deployments.svg': deployments(),
  'telemetry.svg': telemetry(),
  'loadout.svg': loadout(),
  'eot.svg': eot(),
  // mobile set — same names under m/
  'm/hero.svg': mHero(),
  'm/btn-linkedin.svg': button({ label: 'LINKEDIN', icon: 'in', solid: true, seed: 1, aria: 'Connect on LinkedIn', compact: true }),
  'm/btn-github.svg': button({ label: 'GITHUB', icon: 'gh', col: C.cyn, seed: 2, aria: 'GitHub profile', compact: true, iconOnly: true }),
  'm/btn-uae.svg': button({ label: 'UAE', icon: 'flag', col: C.red, seed: 3, aria: 'Based in the United Arab Emirates', compact: true, iconOnly: true }),
  'm/btn-email.svg': button({ label: 'alaahalabibusiness@gmail.com', icon: 'mail', col: C.cyn, seed: 4, aria: 'Email alaahalabibusiness@gmail.com', compact: true }),
  'm/profile.svg': mProfile(),
  'm/operations.svg': mOperations(),
  'm/deployments.svg': mDeployments(),
  'm/telemetry.svg': mTelemetry(),
  'm/loadout.svg': mLoadout(),
  'm/eot.svg': mEot(),
};
if (problems.length) {
  console.error('Layout check failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}
mkdirSync(join(OUT, 'm'), { recursive: true });
let total = 0;
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(OUT, name), svg);
  total += svg.length;
  console.log(`${name.padEnd(18)} ${(svg.length / 1024).toFixed(1).padStart(6)} KB  ${(svg.match(/animation:/g) || []).length} animations`);
}
console.log(`${'total'.padEnd(18)} ${(total / 1024).toFixed(1).padStart(6)} KB`);
