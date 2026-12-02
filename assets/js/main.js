(function () {
  var root = document.documentElement,
    SUN =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 256 256" class="size-4"><path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"></path></svg>',
    MOON =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 256 256" class="size-4"><path d="M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z"></path></svg>',
    override = null;
  try {
    override = localStorage.getItem("cg-theme");
  } catch (e) {}
  function want() {
    if (override) return override;
    var a = root.getAttribute("data-theme");
    if (a === "dark" || a === "light") return a;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function apply() {
    var d = want() === "dark";
    root.classList.toggle("dark", d);
    root.style.colorScheme = d ? "dark" : "light";
    var t = document.getElementById("theme-toggle");
    if (t) t.innerHTML = d ? SUN : MOON;
  }
  apply();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", apply);
  new MutationObserver(function () {
    override = null;
    apply();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  var tt = document.getElementById("theme-toggle");
  if (tt)
    tt.addEventListener("click", function () {
      override = root.classList.contains("dark") ? "light" : "dark";
      try {
        localStorage.setItem("cg-theme", override);
      } catch (e) {}
      apply();
    });

  // rotating title
  var rt = document.getElementById("rotating");
  if (rt && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ps = rt.querySelectorAll("p"),
      i = 0;
    setInterval(function () {
      i = (i + 1) % ps.length;
      ps.forEach(function (p, k) {
        var on = k === i;
        p.style.opacity = on ? 1 : 0;
        p.style.transform = on ? "translateY(0)" : "translateY(14px)";
        p.style.filter = on ? "blur(0)" : "blur(6px)";
      });
    }, 3000);
  }

  // timezone
  var tz = document.getElementById("tz");
  function fmt(z) {
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: z,
    }).format(new Date());
  }
  function off(z) {
    var s = new Intl.DateTimeFormat("en", { timeZone: z, timeZoneName: "shortOffset" })
      .formatToParts(new Date())
      .find(function (x) {
        return x.type === "timeZoneName";
      });
    return s ? s.value : "";
  }
  function tick() {
    if (!tz) return;
    var me = "Asia/Kolkata",
      you = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (you === me || off(you) === off(me)) {
      tz.innerHTML =
        '<p class="min-w-0 leading-tight"><span class="font-semibold text-foreground">' +
        fmt(me) +
        '</span><span class="mx-1">·</span>same time</p>';
    } else {
      tz.innerHTML =
        '<p><span class="uppercase tracking-wide">Your</span> <span class="font-semibold text-foreground">' +
        fmt(you) +
        '</span></p><p><span class="uppercase tracking-wide">My</span> <span class="font-semibold text-foreground">' +
        fmt(me) +
        "</span></p>";
    }
  }
  tick();
  setInterval(tick, 1000);

  // command palette
  var items = [
    ["Home", "#top"],
    ["About", "#about"],
    ["Projects", "#projects"],
    ["Work", "#experience"],
    ["Resume", "assets/docs/resume.pdf"],
    ["Achievements", "#achievements"],
    ["GitHub", "https://github.com/chandug3121"],
    ["LinkedIn", "https://www.linkedin.com/in/chandu-gantasala"],
    ["Email", "mailto:chandug3121@gmail.com"],
  ];
  var dlg = document.getElementById("cmdk"),
    inp = document.getElementById("cmdk-input"),
    list = document.getElementById("cmdk-list"),
    sel = 0,
    cur = [];
  function render() {
    var q = inp.value.toLowerCase();
    cur = items.filter(function (x) {
      return x[0].toLowerCase().indexOf(q) > -1;
    });
    if (sel >= cur.length) sel = 0;
    if (!cur.length) {
      list.innerHTML = '<div class="px-4 py-8 text-center text-sm text-muted-foreground">No results found.</div>';
      return;
    }
    list.innerHTML =
      '<div class="px-2 py-1.5 text-xs text-muted-foreground">Navigate</div>' +
      cur
        .map(function (x, k) {
          return (
            '<a href="' +
            x[1] +
            '"' +
            (x[1].indexOf("#") === 0 ? "" : ' target="_blank" rel="noopener noreferrer"') +
            ' data-k="' +
            k +
            '" class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm' +
            (k === sel ? " bg-muted" : "") +
            '">' +
            x[0] +
            "</a>"
          );
        })
        .join("");
  }
  function open() {
    dlg.hidden = false;
    inp.value = "";
    sel = 0;
    render();
    inp.focus();
  }
  function close() {
    dlg.hidden = true;
  }
  document
    .querySelectorAll('button[aria-label="Open command palette"],button[aria-label="Search portfolio"]')
    .forEach(function (b) {
      b.addEventListener("click", open);
    });
  dlg.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]") || e.target.closest("a")) close();
  });
  list.addEventListener("mousemove", function (e) {
    var a = e.target.closest("a");
    if (a && +a.dataset.k !== sel) {
      sel = +a.dataset.k;
      render();
    }
  });
  inp.addEventListener("input", function () {
    sel = 0;
    render();
  });
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dlg.hidden ? open() : close();
      return;
    }
    if (dlg.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowDown") {
      sel = Math.min(sel + 1, cur.length - 1);
      render();
      e.preventDefault();
    }
    if (e.key === "ArrowUp") {
      sel = Math.max(sel - 1, 0);
      render();
      e.preventDefault();
    }
    if (e.key === "Enter" && cur[sel]) {
      var a = list.querySelector('[data-k="' + sel + '"]');
      if (a) a.click();
    }
  });

  // More menu
  var mb = document.getElementById("more-btn"),
    mm = document.getElementById("more-menu");
  if (mb) {
    mm.innerHTML = [
      ["Work", "#experience"],
      ["Resume", "assets/docs/resume.pdf"],
      ["Achievements", "#achievements"],
      ["GitHub", "https://github.com/chandug3121"],
      ["LinkedIn", "https://www.linkedin.com/in/chandu-gantasala"],
    ]
      .map(function (x) {
        return (
          '<a href="' +
          x[1] +
          '"' +
          (x[1].indexOf("#") === 0 ? "" : ' target="_blank" rel="noopener noreferrer"') +
          ' class="block rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-muted hover:text-foreground">' +
          x[0] +
          "</a>"
        );
      })
      .join("");
    mb.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!mm.hidden) {
        mm.hidden = true;
        return;
      }
      var r = mb.getBoundingClientRect();
      mm.style.position = "fixed";
      mm.style.top = r.bottom + 8 + "px";
      mm.style.left = Math.max(8, r.right - 160) + "px";
      mm.hidden = false;
    });
    document.addEventListener("click", function (e) {
      if (!mm.contains(e.target)) mm.hidden = true;
    });
    mm.addEventListener("click", function () {
      mm.hidden = true;
    });
  }

  // "Show all work experiences" toggle
  var et = document.getElementById("exp-toggle"),
    em = document.getElementById("exp-more");
  if (et && em)
    et.addEventListener("click", function () {
      var open = em.hidden;
      em.hidden = !open;
      et.setAttribute("aria-expanded", String(open));
      et.textContent = open ? "Show fewer" : "Show all work experiences";
    });

  // project details modal (content lives in <template id="pd-KEY">)
  var pm = document.getElementById("project-modal"),
    pb = document.getElementById("pd-body"),
    lastFocus = null;
  function openProject(key) {
    var t = document.getElementById("pd-" + key);
    if (!t || !pm) return;
    lastFocus = document.activeElement;
    pb.innerHTML = "";
    pb.appendChild(t.content.cloneNode(true));
    pm.hidden = false;
    pb.scrollTop = 0;
    var x = pm.querySelector("button[data-pclose]");
    if (x) x.focus();
  }
  function closeProject() {
    if (!pm || pm.hidden) return;
    pm.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-project]");
    if (b) openProject(b.getAttribute("data-project"));
  });
  if (pm)
    pm.addEventListener("click", function (e) {
      if (e.target.closest("[data-pclose]")) closeProject();
    });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeProject();
  });

  // visitor counter (shared artifact database; counts once per browser session)
  (async function () {
    var el = document.getElementById("visitor");
    if (!el || !window.claude || !window.claude.use) return;
    var db = null;
    try {
      db = await window.claude.use("db");
    } catch (e) {}
    if (!db) return;
    var ref = db.doc("stats/visitors"),
      mine = null,
      shown = 0;
    function suffix(n) {
      var t = n % 100;
      if (t >= 11 && t <= 13) return "th";
      return ["th", "st", "nd", "rd"][n % 10] || "th";
    }
    function render(n) {
      if (!(n > 0) || n === shown) return;
      shown = n;
      el.textContent = "You are the ";
      var b = document.createElement("strong");
      b.className = "font-semibold text-foreground";
      b.textContent = n.toLocaleString();
      var s = document.createElement("sup");
      s.className = "ml-0.5 text-xs";
      s.textContent = suffix(n);
      el.appendChild(b);
      el.appendChild(s);
      el.appendChild(document.createTextNode(" visitor"));
    }
    ref.onSnapshot(
      function (s) {
        if (mine) return;
        var d = s.exists ? s.data() : null;
        render(d ? Number(d.count) || 0 : 0);
      },
      function () {},
    );
    var counted = false;
    try {
      counted = sessionStorage.getItem("cg-visited") === "1";
    } catch (e) {}
    if (counted) return;
    var holder = "v" + Math.random().toString(36).slice(2);
    for (var i = 0; i < 3; i++) {
      try {
        var r = await ref.acquire({ holder: holder, ttlMs: 4000 });
        if (r && r.acquired) {
          var s = await ref.get();
          var d = s.exists ? s.data() : null;
          var n = (d ? Number(d.count) || 0 : 0) + 1;
          await ref.set({ count: n });
          mine = n;
          render(n);
          try {
            sessionStorage.setItem("cg-visited", "1");
          } catch (e) {}
          return;
        }
      } catch (e) {
        return;
      }
      await new Promise(function (res) {
        setTimeout(res, 500 + Math.random() * 700);
      });
    }
  })();

  // resume viewer (opens inside the page; artifact frames can't open files in a new tab)
  var rm = document.getElementById("resume-modal"),
    rmsg = document.getElementById("resume-msg");
  function openResume() {
    rm.hidden = false;
    rmsg.hidden = true;
    var c = rm.querySelector(".rv");
    if (c) c.scrollTop = 0;
    var x = rm.querySelector("[data-rclose][aria-label]");
    if (x) x.focus();
  }
  function closeResume() {
    rm.hidden = true;
  }
  document.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest && e.target.closest('a[href="assets/docs/resume.pdf"]');
      if (a) {
        e.preventDefault();
        if (typeof close === "function")
          try {
            close();
          } catch (_) {}
        openResume();
      }
    },
    true,
  );
  rm.addEventListener("click", function (e) {
    if (e.target.closest("[data-rclose]")) closeResume();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !rm.hidden) closeResume();
  });
  document.getElementById("resume-dl").addEventListener("click", async function () {
    var btn = this;
    btn.disabled = true;
    function say(t) {
      rmsg.textContent = t;
      rmsg.hidden = false;
    }
    try {
      var dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null;
      var res = await fetch("assets/docs/resume.pdf");
      if (!res.ok) throw new Error("fetch");
      var blob = await res.blob();
      if (!dl) {
        var u = URL.createObjectURL(blob),
          l = document.createElement("a");
        l.href = u;
        l.download = "Chandu_Gantasala_Resume.pdf";
        document.body.appendChild(l);
        l.click();
        l.remove();
        setTimeout(function () {
          URL.revokeObjectURL(u);
        }, 1000);
        say("Resume downloaded.");
        return;
      }
      var r = await dl.save({ filename: "Chandu_Gantasala_Resume.pdf", data: blob });
      if (r && r.status === "saved") say("Resume saved.");
    } catch (err) {
      if ((err && err.code === "declined") || (err && err.code === "cancelled")) return;
      say("Couldn’t download the PDF here. The full resume is shown below.");
    } finally {
      btn.disabled = false;
    }
  });
})();
