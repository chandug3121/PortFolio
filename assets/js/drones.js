// drones.js — a multicopter that follows the cursor and hovers,
// and a fixed-wing that flies its own waypoint mission around the screen.
// Click a drone to land it; click again to take off.
(function drones() {
  if (window.__dronesStarted) return;
  window.__dronesStarted = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const NS = "http://www.w3.org/2000/svg";
  const script = document.currentScript;
  const spawnX = Number(script?.dataset.spawnX ?? 40);
  const spawnY = Number(script?.dataset.spawnY ?? 28);

  const style = document.createElement("style");
  style.textContent = `
  .cg-drone{position:fixed;left:0;top:0;z-index:2147483646;pointer-events:auto;cursor:pointer;will-change:transform;color:var(--foreground,#111)}
  .cg-drone svg{display:block;overflow:visible}
  .cg-drone .shadow-svg .red,.cg-drone .shadow-svg .green,.cg-drone .shadow-svg .strobe{fill:#000;stroke:none;animation:none}
  .cg-drone .shadow-svg .disc{opacity:.5}
  .cg-drone .body{fill:currentColor}
  .cg-drone .arm{stroke:currentColor;stroke-width:2.6;stroke-linecap:round}
  .cg-drone .disc{fill:currentColor;opacity:.12}
  .cg-drone .blade{stroke:currentColor;stroke-width:1.6;stroke-linecap:round;opacity:.75;transform-box:fill-box;transform-origin:center;animation:cg-spin .12s linear infinite}
  .cg-drone.landed .blade{animation:none}
  .cg-drone.landed .disc{opacity:0}
  .cg-drone .red{fill:#ef4444}.cg-drone .green{fill:#22c55e}
  .cg-drone .strobe{fill:#fff;stroke:currentColor;stroke-width:.6;animation:cg-strobe 1.2s steps(1) infinite}
  .cg-drone.landed .strobe{animation:none;opacity:.25}
  .cg-drone-hint{position:fixed;z-index:2147483647;display:none;pointer-events:none;white-space:nowrap;border-radius:9999px;border:1px solid var(--border,#ddd);background:var(--card,#fff);color:var(--foreground,#111);padding:.25rem .625rem;font:500 12px/1.4 var(--font-geist-sans,system-ui),system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.08)}
  @keyframes cg-spin{to{transform:rotate(360deg)}}
  @keyframes cg-strobe{0%{opacity:1}8%{opacity:.15}16%{opacity:1}24%{opacity:.15}}
  `;
  document.head.appendChild(style);

  function svg(markup, size) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("width", size);
    s.setAttribute("height", size);
    s.setAttribute("viewBox", `${-size / 2} ${-size / 2} ${size} ${size}`);
    s.innerHTML = markup;
    return s;
  }

  // Top-down quad, nose pointing +x. Port (left) = -y.
  const rotor = (x, y) =>
    `<circle class="disc" cx="${x}" cy="${y}" r="8"/>` +
    `<g><line class="blade" x1="${x - 7}" y1="${y}" x2="${x + 7}" y2="${y}"/></g>`;
  const QUAD = `
    <g class="tilt">
      <line class="arm" x1="-11" y1="-11" x2="11" y2="11"/>
      <line class="arm" x1="-11" y1="11" x2="11" y2="-11"/>
      ${rotor(11, -11)}${rotor(11, 11)}${rotor(-11, -11)}${rotor(-11, 11)}
      <rect class="body" x="-6.5" y="-5" width="13" height="10" rx="3"/>
      <circle class="red" cx="11" cy="-11" r="1.8"/>
      <circle class="green" cx="11" cy="11" r="1.8"/>
      <circle class="strobe" cx="-7" cy="0" r="1.6"/>
    </g>`;

  // Top-down fixed-wing, nose pointing +x.
  const PLANE = `
    <g class="tilt">
      <path class="body" d="M-3 -21 L3 -21 L5.5 -1.5 L5.5 1.5 L3 21 L-3 21 L-1.5 1.5 L-1.5 -1.5 Z"/>
      <path class="body" d="M-15 -8 L-11.5 -8 L-10 -1 L-10 1 L-11.5 8 L-15 8 Z"/>
      <rect class="body" x="-16" y="-2" width="31" height="4" rx="2"/>
      <g><line class="blade" x1="16.5" y1="-5" x2="16.5" y2="5"/></g>
      <circle class="red" cx="0" cy="-20" r="1.8"/>
      <circle class="green" cx="0" cy="20" r="1.8"/>
      <circle class="strobe" cx="-15" cy="0" r="1.5"/>
    </g>`;

  const hint = document.createElement("div");
  hint.className = "cg-drone-hint";
  document.body.appendChild(hint);

  let mouseX = spawnX + 120;
  let mouseY = spawnY + 40;
  let pointerSeen = false;
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    pointerSeen = true;
  });

  function makeDrone(kind, x, y) {
    const el = document.createElement("div");
    el.className = "cg-drone";
    const size = kind === "quad" ? 44 : 48;
    const label = kind === "quad" ? "Multicopter" : "Fixed-wing";
    el.title = label;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `${label} drone — click to land`);
    const shadow = svg(kind === "quad" ? QUAD : PLANE, size);
    shadow.classList.add("shadow-svg");
    shadow.style.position = "absolute";
    shadow.style.opacity = ".16";
    shadow.style.filter = "blur(1.5px)";
    shadow.style.color = "#000";
    const main = svg(kind === "quad" ? QUAD : PLANE, size);
    main.style.position = "relative";
    el.appendChild(shadow);
    el.appendChild(main);
    document.body.appendChild(el);
    const d = { kind, el, main, shadow, size, label, x, y, vx: 0, vy: 0, heading: 0, bank: 0, landed: false, alt: 1 };
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      d.landed = !d.landed;
      el.classList.toggle("landed", d.landed);
      el.setAttribute("aria-label", `${label} drone — click to ${d.landed ? "take off" : "land"}`);
      showHint(d);
    });
    el.addEventListener("mouseenter", () => showHint(d));
    el.addEventListener("mouseleave", () => (hint.style.display = "none"));
    return d;
  }

  function showHint(d) {
    hint.textContent = d.landed ? `Click to take off` : `${d.label} · click to land`;
    hint.style.left = `${d.x - 40}px`;
    hint.style.top = `${d.y + d.size / 2 + 6}px`;
    hint.style.display = "block";
  }

  const quad = makeDrone("quad", spawnX, spawnY);
  const plane = makeDrone("plane", spawnX + 140, spawnY + 90);
  plane.heading = Math.PI / 6;

  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function stepQuad(d, t) {
    // hover beside the cursor, a little up and to the left
    const tx = mouseX - 34;
    const ty = mouseY - 30;
    const dx = tx - d.x;
    const dy = ty - d.y;
    const dist = Math.hypot(dx, dy);
    const maxSpeed = 6;
    const desiredVx = dist > 2 ? (dx / dist) * Math.min(maxSpeed, dist * 0.08) : 0;
    const desiredVy = dist > 2 ? (dy / dist) * Math.min(maxSpeed, dist * 0.08) : 0;
    d.vx += (desiredVx - d.vx) * 0.08;
    d.vy += (desiredVy - d.vy) * 0.08;
    d.x += d.vx;
    d.y += d.vy;
    const speed = Math.hypot(d.vx, d.vy);
    if (speed > 0.6) d.heading += wrap(Math.atan2(d.vy, d.vx) - d.heading) * 0.12;
    // hover bob
    d.alt = 1 + Math.sin(t / 380) * 0.04;
    d.bank = Math.min(speed / maxSpeed, 1);
  }

  // Fixed-wing flies its own survey mission: random waypoints across the
  // screen, constant airspeed, limited turn rate. It ignores the mouse.
  function nextWaypoint(d) {
    const m = 70;
    const w = Math.max(window.innerWidth - 2 * m, 1);
    const h = Math.max(window.innerHeight - 2 * m, 1);
    let wx,
      wy,
      tries = 0;
    do {
      wx = m + Math.random() * w;
      wy = m + Math.random() * h;
      tries++;
    } while (Math.hypot(wx - d.x, wy - d.y) < Math.min(w, h) * 0.4 && tries < 12);
    d.wp = { x: wx, y: wy };
  }

  function stepPlane(d) {
    if (!d.wp) nextWaypoint(d);
    const dx = d.wp.x - d.x;
    const dy = d.wp.y - d.y;
    if (Math.hypot(dx, dy) < 45) nextWaypoint(d);
    // if the window shrank and we're off-screen, head back in
    if (d.x < -60 || d.y < -60 || d.x > window.innerWidth + 60 || d.y > window.innerHeight + 60) nextWaypoint(d);
    const desired = Math.atan2(d.wp.y - d.y, d.wp.x - d.x);
    const maxTurn = 0.03;
    const turn = Math.max(-maxTurn, Math.min(maxTurn, wrap(desired - d.heading)));
    d.heading = wrap(d.heading + turn);
    d.bank += (turn / maxTurn - d.bank) * 0.12;
    const speed = 2.4;
    d.x += Math.cos(d.heading) * speed;
    d.y += Math.sin(d.heading) * speed;
  }

  function render(d) {
    const deg = (d.heading * 180) / Math.PI;
    d.el.style.transform = `translate(${d.x - d.size / 2}px, ${d.y - d.size / 2}px)`;
    const scale = d.landed ? 0.92 : d.alt;
    // roll: squash across the wings when banking (fixed-wing) / tilting (quad)
    const roll = d.kind === "plane" ? 1 - Math.abs(d.bank) * 0.28 : 1 - d.bank * 0.12;
    d.main.style.transform = `rotate(${deg}deg) scale(${scale}, ${scale * roll})`;
    const lift = d.landed ? 2 : d.kind === "plane" ? 14 : 10;
    d.shadow.style.transform = `translate(${lift * 0.5}px, ${lift}px) rotate(${deg}deg) scale(${0.85}, ${0.85 * roll})`;
  }

  let last = performance.now();
  function frame(now) {
    const steps = Math.min(4, Math.max(1, Math.round((now - last) / 16.7)));
    last = now;
    for (let i = 0; i < steps; i++) {
      if (!quad.landed) stepQuad(quad, now);
      if (!plane.landed) stepPlane(plane);
    }
    if (!pointerSeen) {
      // no mouse (touch devices): idle near the header
      mouseX = spawnX + 140;
      mouseY = spawnY + 70;
    }
    render(quad);
    render(plane);
    requestAnimationFrame(frame);
  }
  render(quad);
  render(plane);
  requestAnimationFrame(frame);
})();
