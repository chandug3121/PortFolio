// effects.js — page animations for the portfolio.
// Mission-path header, name intro, avatar ping, staggered scroll reveals,
// hover micro-interactions, project card tilt, visitor count-up.
// Everything is visible without JavaScript; motion is skipped for
// visitors who prefer reduced motion.
(function effects() {
  if (window.__fxStarted) return;
  window.__fxStarted = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const NS = "http://www.w3.org/2000/svg";

  // ---------- styles ----------
  const css = `
  .fx-mission{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
  .fx-mission .route{fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:5;stroke-dasharray:26 22;animation:fx-dash 1.6s linear infinite}
  .fx-mission .route-glow{fill:none;stroke:#fff;stroke-opacity:.12;stroke-width:16;stroke-linecap:round}
  .fx-mission .wp{fill:rgba(255,255,255,.12);stroke:#fff;stroke-width:5}
  .fx-mission .ping{fill:none;stroke:#fff;stroke-width:4}
  .fx-mission .label{fill:#fff;fill-opacity:.85;font:600 30px var(--font-geist-sans,system-ui),system-ui,sans-serif;letter-spacing:1px}
  .fx-mission .star{fill:#fff}
  .fx-mission .craft{fill:#fff}
  .fx-mission .craft-glow{fill:#fff;opacity:.35;filter:blur(6px)}
  .fx-mission .nav-r{fill:#f87171}.fx-mission .nav-g{fill:#4ade80}
  @keyframes fx-dash{to{stroke-dashoffset:-48}}

  .fx-letter{display:inline-block;animation:fx-rise .6s cubic-bezier(.2,.8,.2,1) both}
  @keyframes fx-rise{from{opacity:0;transform:translateY(.45em) rotate(4deg);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
  .fx-pop{animation:fx-pop .5s cubic-bezier(.3,1.6,.5,1) both}
  @keyframes fx-pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}

  .fx-avatar{position:relative}
  .fx-avatar::before,.fx-avatar::after{content:"";position:absolute;inset:0;border-radius:9999px;border:2px solid color-mix(in srgb,var(--foreground) 35%,transparent);animation:fx-ping 3.2s cubic-bezier(.2,.6,.3,1) infinite;pointer-events:none}
  .fx-avatar::after{animation-delay:1.6s}
  @keyframes fx-ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.55);opacity:0}}
  .fx-avatar img{transition:transform .5s cubic-bezier(.2,.8,.2,1)}
  .fx-avatar:hover img{transform:scale(1.08) rotate(-3deg)}

  .fx-pending{opacity:0;transform:translateY(18px)}
  .fx-in{animation:fx-up .6s cubic-bezier(.2,.8,.2,1) both}
  @keyframes fx-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
  .fx-pending.fx-tech{transform:scale(.6)}
  .fx-in.fx-tech{animation:fx-pop .5s cubic-bezier(.3,1.6,.5,1) both}
  .fx-pending.fx-li{transform:translateX(-12px)}
  .fx-in.fx-li{animation:fx-slide .5s cubic-bezier(.2,.8,.2,1) both}
  @keyframes fx-slide{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}

  .fx-tech{transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
  .fx-tech:hover{transform:translateY(-6px) rotate(-6deg) scale(1.08)}
  .fx-tech:hover img{animation:fx-wiggle .5s ease}
  @keyframes fx-wiggle{25%{transform:rotate(12deg)}75%{transform:rotate(-12deg)}}
  .fx-lift{transition:transform .2s ease,box-shadow .2s ease}
  .fx-lift:hover{transform:translateY(-2px);box-shadow:0 6px 16px color-mix(in srgb,var(--foreground) 10%,transparent)}
  .fx-logo{transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
  .fx-logo:hover{transform:rotate(-8deg) scale(1.08)}
  .fx-icon{transition:transform .2s ease}
  .fx-icon:hover{transform:translateY(-3px) scale(1.15)}

  .fx-tilt{transform-style:preserve-3d;transition:transform .35s cubic-bezier(.2,.8,.2,1);will-change:transform}
  .fx-tilt.fx-tilting{transition:transform .08s linear}
  .fx-shine{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;border-radius:inherit;z-index:5;
    background:radial-gradient(600px circle at var(--fx-x,50%) var(--fx-y,50%),rgba(255,255,255,.18),transparent 40%)}
  .fx-tilt:hover .fx-shine{opacity:1}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // ---------- header: animated mission ----------
  const W = 2880,
    H = 640;
  const WPS = [
    [0.08 * W, 0.7 * H, "HOME"],
    [0.27 * W, 0.38 * H, "WP1"],
    [0.48 * W, 0.52 * H, "WP2"],
    [0.66 * W, 0.3 * H, "WP3"],
    [0.9 * W, 0.46 * H, "RTL"],
  ];
  const DUR = 10; // seconds per sortie

  function buildMission(container) {
    if (container.querySelector(".fx-mission")) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "fx-mission");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("aria-hidden", "true");

    const d = "M" + WPS.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
    const lens = [0];
    for (let i = 1; i < WPS.length; i++) {
      lens.push(lens[i - 1] + Math.hypot(WPS[i][0] - WPS[i - 1][0], WPS[i][1] - WPS[i - 1][1]));
    }
    const total = lens[lens.length - 1];

    let stars = "";
    let seed = 11;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W,
        y = rnd() * H * 0.42,
        r = 2 + rnd() * 3;
      const dur = (1.8 + rnd() * 3).toFixed(2),
        begin = (rnd() * 3).toFixed(2);
      stars += `<circle class="star" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" opacity=".2">
        <animate attributeName="opacity" values=".15;.95;.15" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
    }

    let wps = "";
    WPS.forEach(([x, y, name], i) => {
      const f = Math.min(Math.max(lens[i] / total, 0.002), 0.86);
      const kt = `0;${(f - 0.001).toFixed(3)};${f.toFixed(3)};${(f + 0.12).toFixed(3)};1`;
      wps += `<circle class="ping" cx="${x}" cy="${y}" r="18" opacity="0">
          <animate attributeName="r" values="18;18;18;62;62" keyTimes="${kt}" dur="${DUR}s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;0;.95;0;0" keyTimes="${kt}" dur="${DUR}s" repeatCount="indefinite"/>
        </circle>
        <circle class="wp" cx="${x}" cy="${y}" r="16"/>
        <text class="label" x="${x + 28}" y="${y - 26}">${name}</text>`;
    });

    svg.innerHTML = `
      ${stars}
      <path class="route-glow" d="${d}"/>
      <path class="route" d="${d}"/>
      ${wps}
      <g>
        <ellipse class="craft-glow" rx="34" ry="22"/>
        <path class="craft" d="M30 0 L-6 -7 L-10 -34 L-18 -34 L-16 -6 L-30 -4 L-36 -16 L-42 -16 L-40 0 L-42 16 L-36 16 L-30 4 L-16 6 L-18 34 L-10 34 L-6 7 Z"/>
        <circle class="nav-r" cx="-14" cy="-32" r="4"/>
        <circle class="nav-g" cx="-14" cy="32" r="4"/>
        <animateMotion dur="${DUR}s" repeatCount="indefinite" rotate="auto" path="${d}"/>
      </g>`;
    container.appendChild(svg);
  }

  // ---------- name intro ----------
  function splitName(h1) {
    if (h1.dataset.fxSplit) return;
    h1.dataset.fxSplit = "1";
    const node = [...h1.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    // one wrapper span, so a flex heading treats the name as a single item
    const frag = document.createElement("span");
    frag.setAttribute("aria-label", node.textContent.trim());
    [...node.textContent].forEach((ch, i) => {
      if (ch === " ") {
        frag.appendChild(document.createTextNode(" "));
        return;
      }
      const s = document.createElement("span");
      s.className = "fx-letter";
      s.style.animationDelay = `${0.15 + i * 0.035}s`;
      s.textContent = ch;
      frag.appendChild(s);
    });
    h1.replaceChild(frag, node);
    const badge = h1.querySelector("svg");
    if (badge) {
      badge.classList.add("fx-pop");
      badge.style.animationDelay = `${0.2 + node.textContent.length * 0.035}s`;
    }
  }

  // ---------- reveals ----------
  const io =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => {
              if (!e.isIntersecting) return;
              const el = e.target;
              io.unobserve(el);
              el.classList.remove("fx-pending");
              el.classList.add("fx-in");
              el.addEventListener(
                "animationend",
                () => {
                  el.classList.remove("fx-in");
                  el.style.animationDelay = "";
                },
                { once: true },
              );
            });
          },
          { rootMargin: "0px 0px -40px 0px", threshold: 0.05 },
        )
      : null;

  function reveal(el, delay, extra) {
    if (!io || el.dataset.fx) return;
    el.dataset.fx = "1";
    if (extra) el.classList.add(extra);
    if (el.getBoundingClientRect().top < window.innerHeight - 20) return; // above the fold: already visible
    el.classList.add("fx-pending");
    el.style.animationDelay = `${delay}s`;
    io.observe(el);
  }

  // ---------- tilt ----------
  function tilt(card) {
    if (card.dataset.fxTilt) return;
    card.dataset.fxTilt = "1";
    card.classList.add("fx-tilt");
    if (getComputedStyle(card).position === "static") card.style.position = "relative";
    const shine = document.createElement("div");
    shine.className = "fx-shine";
    card.appendChild(shine);
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.classList.add("fx-tilting");
      card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-4px)`;
      card.style.setProperty("--fx-x", `${px * 100}%`);
      card.style.setProperty("--fx-y", `${py * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("fx-tilting");
      card.style.transform = "";
    });
  }

  // ---------- visitor count-up ----------
  function countUp(strong) {
    if (strong.dataset.fxCount) return;
    const target = parseInt(strong.textContent.replace(/[^0-9]/g, ""), 10);
    if (!(target > 0)) return;
    strong.dataset.fxCount = "1";
    const from = Math.max(0, target - 40);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 1100);
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      strong.textContent = v.toLocaleString();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- wire up ----------
  function scan() {
    const main = document.querySelector("main") || document.body;

    const headerImg = [...main.querySelectorAll("img")].find((i) => / header$/.test(i.alt || ""));
    if (headerImg && headerImg.parentElement) buildMission(headerImg.parentElement);

    const h1 = main.querySelector("h1");
    if (h1 && headerImg) splitName(h1);

    const avatarImg = [...main.querySelectorAll("img")].find((i) => / profile$/.test(i.alt || ""));
    const avatarWrap = avatarImg && avatarImg.closest(".rounded-full.bg-background");
    if (avatarWrap) avatarWrap.classList.add("fx-avatar");

    main
      .querySelectorAll("a.rounded-full, a.rounded-lg.border, button.rounded-lg.border")
      .forEach((a) => a.classList.add("fx-lift"));
    main.querySelectorAll("a[aria-label].p-1, a.size-9, a.size-10").forEach((a) => a.classList.add("fx-icon"));
    main.querySelectorAll("article .size-16").forEach((a) => a.classList.add("fx-logo"));

    main.querySelectorAll("h2").forEach((h) => reveal(h, 0));
    main.querySelectorAll(".tech-chip").forEach((b, i) => reveal(b, Math.min(i, 24) * 0.03, "fx-tech"));
    main.querySelectorAll("article").forEach((a) => {
      reveal(a, 0);
      a.querySelectorAll("ul > li").forEach((li, i) => reveal(li, 0.15 + Math.min(i, 8) * 0.07, "fx-li"));
      a.querySelectorAll(".flex-wrap > span").forEach((s, i) => reveal(s, 0.1 + Math.min(i, 10) * 0.04, "fx-tech"));
    });

    [...main.querySelectorAll("a, button")]
      .filter((a) => a.textContent.trim().startsWith("View Details"))
      .forEach((a, i) => {
        const card = a.closest(".group");
        if (!card) return;
        reveal(card, (i % 2) * 0.12);
        tilt(card);
      });

    const visitorP = [...main.querySelectorAll("p")].find((p) =>
      /visitor|Thanks for visiting|Counting visitors/.test(p.textContent),
    );
    if (visitorP) {
      const card = visitorP.closest(".grid")?.parentElement;
      if (card) reveal(card, 0);
      const strong = visitorP.querySelector("strong");
      if (strong) countUp(strong);
    }
  }

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      scan();
    });
  };
  scan();
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
})();
