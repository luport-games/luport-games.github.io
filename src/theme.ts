import type { Theme } from '@luport/site-kit/Base.astro';

// Luport hub style (same look as luport.de): deep space, monospace, pale-blue neon.
// Every card brings its own accent colour (--ac / --ac2), set per card in Home.astro.
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const theme = {
  bg: '#05060a',
  fg: '#c7d0d9',
  accent: '#7db8ff',
  muted: '#7e8a97',
  fontHeading: MONO,
  fontBody: MONO,
} satisfies Theme;

/**
 * Styles for the home page only (legal pages keep the kit layout).
 * Overrides the kit defaults (main max-width 46rem, plain header and footer) from here, the kit itself stays untouched.
 * Decorative layers live in `.bg` (aria-hidden, behind the content, no pointer events).
 */
export const siteCss = `
:root{
  --bg-2:#080a11;--ink:#c7d0d9;--ink-dim:#7e8a97;--ink-faint:#4a5562;
  --neon:#7db8ff;--neon-2:#bcdcff;--neon-soft:rgba(125,184,255,.12);
  --line:rgba(120,170,200,.10);--line-strong:rgba(120,170,200,.22);
  --panel:rgba(14,18,26,.66);--grain:.035;--hh:68px;
}
html{scroll-behavior:smooth}
body{font-size:16px;line-height:1.72;-webkit-font-smoothing:antialiased;overflow-x:hidden;position:relative;display:flex;flex-direction:column;min-height:100vh}
.skip:focus{z-index:20;color:var(--ink)}

/* ---------- cosmos backdrop ---------- */
.bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.bg>*{position:absolute;pointer-events:none}
.cosmos{inset:0;background:
  radial-gradient(120% 80% at 50% -10%,rgba(70,110,220,.20),transparent 60%),
  radial-gradient(90% 60% at 12% 8%,rgba(140,80,220,.16),transparent 65%),
  radial-gradient(80% 60% at 88% 22%,rgba(30,180,220,.13),transparent 65%),
  radial-gradient(70% 50% at 70% 95%,rgba(190,70,160,.10),transparent 70%),
  linear-gradient(180deg,#070912 0%,#05060d 45%,#04050a 100%)}
.grid{left:-50%;right:-50%;bottom:-10%;height:70vh;
  --grid-line:color-mix(in srgb,var(--neon) 30%,transparent);
  background-image:linear-gradient(var(--grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--grid-line) 1px,transparent 1px);
  background-size:64px 64px;transform:perspective(340px) rotateX(66deg);transform-origin:50% 100%;
  mask-image:linear-gradient(to top,#000 0%,rgba(0,0,0,.55) 35%,transparent 78%);opacity:.5}
.nebula{inset:-15%;
  background:
    radial-gradient(closest-side at 25% 30%,color-mix(in srgb,var(--neon) 55%,transparent),transparent 100%),
    radial-gradient(closest-side at 78% 18%,rgba(168,85,247,.42),transparent 100%),
    radial-gradient(closest-side at 62% 72%,rgba(56,189,248,.30),transparent 100%),
    radial-gradient(closest-side at 15% 78%,rgba(236,72,153,.24),transparent 100%);
  background-size:60% 55%,52% 48%,58% 52%,46% 44%;background-repeat:no-repeat;
  filter:blur(60px) saturate(130%);opacity:.55;mix-blend-mode:screen;animation:nebulaDrift 48s ease-in-out infinite alternate}
@keyframes nebulaDrift{0%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(2.5%,-2%,0) scale(1.06)}100%{transform:translate3d(-2%,2.5%,0) scale(1.03)}}
.glow{left:50%;top:-300px;transform:translateX(-50%);width:1500px;height:660px;
  background:radial-gradient(50% 50% at 50% 50%,color-mix(in srgb,var(--neon) 55%,transparent),transparent 68%),radial-gradient(30% 38% at 50% 55%,rgba(255,255,255,.18),transparent 75%);
  filter:blur(44px);opacity:.26;animation:corePulse 11s ease-in-out infinite alternate}
@keyframes corePulse{0%{opacity:.2;transform:translateX(-50%) scale(1)}100%{opacity:.32;transform:translateX(-50%) scale(1.05)}}
#synapse{inset:0;width:100%;height:100%}
.grain{inset:0;opacity:var(--grain);mix-blend-mode:screen;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
@media (prefers-reduced-motion:reduce){.nebula,.glow{animation:none}.brand .dot{animation:none}.card,.card .cta svg{transition:none}}

/* ---------- header: sticky bar, brand left (in main, overlaid), language pill right ---------- */
.site-header{position:sticky;top:0;z-index:5;height:var(--hh);align-items:center;justify-content:flex-end;
  padding:0 max(26px,calc((100% - 1280px)/2 + 26px));
  border-bottom:1px solid var(--line-strong);backdrop-filter:blur(8px);background:rgba(5,6,10,.55)}
.brandbar{position:sticky;top:0;z-index:6;height:var(--hh);width:100vw;margin:calc(var(--hh) * -1) 0 0 calc((100% - 100vw) / 2);padding:0 max(26px,calc((100vw - 1280px)/2 + 26px));display:flex;align-items:center;pointer-events:none}
.brand{pointer-events:auto;display:inline-flex;align-items:center;gap:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:13px;color:var(--ink-dim);text-decoration:none;transition:color .25s}
.brand:hover,.brand:focus-visible{color:var(--neon)}
.brand .dot{width:9px;height:9px;border-radius:50%;background:var(--neon);box-shadow:0 0 12px var(--neon),0 0 26px var(--neon);animation:pulse 2.6s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.78)}}
.lang-switch{display:inline-flex;border:1px solid var(--line-strong);border-radius:999px;overflow:hidden;background:rgba(0,0,0,.35)}
.lang-switch a,.lang-switch::before{font-size:12px;font-weight:700;letter-spacing:.12em;padding:8px 14px;text-transform:uppercase;line-height:1.72;text-decoration:none}
.lang-switch::before{color:#021019;background:var(--neon)}
html[lang="en"] .lang-switch::before{content:"EN";order:2}
html[lang="de"] .lang-switch::before{content:"DE";order:0}
.lang-switch a{order:1;font-size:0;color:var(--ink-dim);transition:color .25s}
.lang-switch a::after{font-size:12px}
html[lang="en"] .lang-switch a::after{content:"DE"}
html[lang="de"] .lang-switch a::after{content:"EN"}
.lang-switch a:hover,.lang-switch a:focus-visible{color:var(--neon)}
html[lang="en"] .lang-switch a{order:0}

/* ---------- main frame ---------- */
main{flex:1 0 auto;max-width:1040px;width:100%;margin:0 auto;padding:0 26px 60px}
.lede{padding-top:38px;margin-bottom:30px}
.lede h1{font-weight:700;letter-spacing:-.01em;line-height:1.05;font-size:clamp(1.7rem,1rem + 3.1vw,3.25rem);margin:0 0 14px;color:#eef2f4;text-shadow:0 0 40px rgba(41,173,255,.10);text-align:center}
.lede h1 .accent{color:transparent;background:linear-gradient(110deg,var(--neon),var(--neon-2));-webkit-background-clip:text;background-clip:text}
.lede p{color:var(--ink-dim);margin:0;text-align:center}

/* ---------- cards ---------- */
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px;margin:0;padding:0;list-style:none}
.card{position:relative;color:inherit;
  --ac:var(--neon);--ac2:var(--neon-2);--ac-soft:var(--neon-soft);--ac-line:rgba(125,184,255,.4);--ac-glow:rgba(125,184,255,.55);
  border:1px solid var(--ac-line);border-radius:16px;overflow:hidden;background:var(--panel);backdrop-filter:blur(7px);padding:0;
  display:flex;flex-direction:column;
  transition:transform .35s cubic-bezier(.2,.7,.2,1),border-color .35s,box-shadow .35s}
.card:hover,.card:focus-within{transform:translateY(-4px);border-color:var(--ac);box-shadow:0 0 34px -10px var(--ac-glow),0 0 70px -30px var(--ac-glow)}
.card .cardtags{display:flex;flex-wrap:wrap;gap:7px;padding:14px 16px 0}
.card .cardtags span{font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:var(--ac);border:1px solid var(--ac-line);background:var(--ac-soft);border-radius:6px;padding:4px 9px}
.card .cardtags span:first-child{color:#04130c;background:var(--ac);border-color:var(--ac)}
.card .thumb{position:relative;aspect-ratio:16/9;background:#020306;overflow:hidden;margin:12px 16px 0;border:1px solid var(--line);border-radius:9px}
.card .thumb img{width:100%;height:100%;object-fit:cover;display:block}
.card .thumb .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:84px;color:var(--ac-ph);background:radial-gradient(circle at 50% 40%,var(--ac-ph2),transparent 70%)}
.card .body{padding:18px 20px 20px;display:flex;flex-direction:column;flex:1}
.card .body h2{font-weight:700;font-size:19px;letter-spacing:-.01em;color:var(--ac);margin:0 0 7px}
.card .body p{margin:0;color:var(--ink-dim);font-size:14px;line-height:1.6}
.card .meta{margin-top:12px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-dim)}
.latest{list-style:none;margin:4px 0 0;padding:0;font-size:13px;line-height:1.5}
.latest li{margin:.35rem 0}
.latest time{color:var(--ink-dim);font-size:12px;margin-right:.4rem}
.latest a{position:relative;z-index:2;color:var(--neon-2);text-decoration:none;border-bottom:1px solid var(--line-strong)}
.latest a:hover,.latest a:focus-visible{color:var(--ac);border-color:var(--ac)}
.card .cta{margin-top:auto;padding-top:14px;display:inline-flex;align-items:center;gap:8px;align-self:flex-start;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;color:var(--ac);text-decoration:none}
.card .cta::after{content:"";position:absolute;inset:0;z-index:1}
.card .cta:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.card .cta svg{width:13px;height:13px;fill:currentColor;transition:transform .3s}
.card:hover .cta svg{transform:translateX(4px)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ---------- footer ---------- */
.site-footer{border-top:0;flex-shrink:0;padding:26px 20px 40px;color:var(--ink-dim);font-size:12px}
.site-footer a{color:var(--ink-dim);text-decoration:none;border-bottom:1px solid var(--line-strong)}
.site-footer a:hover,.site-footer a:focus-visible{color:var(--neon)}

@media (max-width:640px){main{padding:0 18px 48px}.lede{padding-top:28px}.brandbar,.site-header{padding-left:18px;padding-right:18px}}
`;
