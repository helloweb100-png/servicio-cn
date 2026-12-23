/* ==========================================================
   Servicio CN · script.js
   Todo el contenido es visible por defecto; los efectos solo lo mejoran.
   ========================================================== */
(() => {
  "use strict";

  /* ---------- Configuración de WhatsApp (única fuente del número) ---------- */
  const WHATSAPP = "525612208203";
  const WHATSAPP_ALTERNO = "525521513237";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const waUrl = (num, msg) => "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);

  /* ---------- Enlaces de WhatsApp ---------- */
  if (!WHATSAPP) {
    root.classList.add("sin-wa");
  } else {
    $$("a[data-wa]").forEach((a) => {
      const num = a.hasAttribute("data-alt") ? WHATSAPP_ALTERNO : WHATSAPP;
      a.href = waUrl(num, a.dataset.msg || "Hola, quiero agendar un servicio con Servicio CN.");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Cargador ---------- */
  const ld = $("#loader");
  const cnt = $("#ldCount");
  let ldDone = false;
  function finishLoader() {
    if (ldDone) return;
    ldDone = true;
    if (cnt) cnt.textContent = "100%";
    if (ld) {
      ld.classList.add("open");
      setTimeout(() => ld.classList.add("fin"), 750);
    }
    root.classList.add("listo");
  }
  if (ld) {
    const logo = $("#ldLogo");
    if (window.anime && logo && !reduce) {
      logo.classList.add("anime");
      window.anime({ targets: "#ldLogo .draw", strokeDashoffset: [1, 0], duration: 1200, delay: 100, easing: "easeInOutSine" });
      window.anime({ targets: "#ldLogo .spark", opacity: [0, 1], duration: 500, delay: 900, easing: "easeOutQuad" });
    }
    const dur = reduce ? 300 : 1500;
    const t0 = performance.now();
    (function step(now) {
      const k = clamp((now - t0) / dur);
      if (cnt) cnt.textContent = Math.round(k * 100) + "%";
      if (k < 1) requestAnimationFrame(step);
      else finishLoader();
    })(t0);
    setTimeout(finishLoader, 1900);
  } else {
    root.classList.add("listo");
  }
  setTimeout(() => root.classList.add("listo"), 2600);

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger");
  const menu = $("#menu");
  function toggleMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger && menu) {
    burger.addEventListener("click", () => toggleMenu(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") toggleMenu(false); });
  }

  /* ---------- Revelado (IntersectionObserver + respaldo por geometría) ---------- */
  const revs = $$("[data-reveal]");
  $$("#bento > *").forEach((c, i) => c.style.setProperty("--i", i));
  function countUp(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (reduce) { el.textContent = target; return; }
    const t0 = performance.now();
    const d = 1600;
    (function s(now) {
      const k = clamp((now - t0) / d);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(s);
    })(t0);
  }
  function show(el) {
    if (el.classList.contains("in")) return;
    el.classList.add("in");
    $$("[data-count]", el).forEach((c) => { c.textContent = "0"; countUp(c); });
    if (el.id === "bento" || el.id === "muro") setTimeout(() => el.classList.add("done"), 1800);
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    revs.forEach((r) => io.observe(r));
  }
  function geo() {
    const h = innerHeight;
    revs.forEach((el) => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.92 && r.bottom > 0) show(el);
    });
  }
  setTimeout(geo, 2000);
  setTimeout(() => revs.forEach(show), 9000);

  /* ---------- Cursor luminoso (solo mouse) ---------- */
  const glow = $("#glow");
  if (fine && glow && !reduce) {
    addEventListener("pointermove", (e) => {
      glow.style.setProperty("--mx", e.clientX + "px");
      glow.style.setProperty("--my", e.clientY + "px");
      const t = e.target.closest ? e.target.closest("[data-tema]") : null;
      glow.classList.toggle("on", !!t && t.dataset.tema === "oscuro");
    }, { passive: true });
  }

  /* ---------- Escarcha (canvas) ---------- */
  function frost(canvas, mult) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = canvas.parentElement;
    let w = 0, h = 0, parts = [], vis = true, raf = 0, mx = -999, my = -999;
    const rnd = Math.random;
    function build() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w < 700 ? 60 : 110) * mult);
      parts = [];
      for (let i = 0; i < n; i++) {
        const t = rnd();
        const type = t < 0.7 ? 0 : t < 0.9 ? 1 : 2;
        parts.push({
          x: rnd() * w, y: rnd() * h, type,
          r: type === 0 ? 0.6 + rnd() * 1.4 : type === 1 ? 4 + rnd() * 5 : 1 + rnd() * 1.2,
          a: 0.25 + rnd() * 0.55, vy: 0.15 + rnd() * 0.45, ph: rnd() * 6.28, sw: 0.2 + rnd() * 0.5,
          rot: rnd() * 6.28, vr: (rnd() - 0.5) * 0.012, tw: rnd() * 6.28
        });
      }
    }
    function draw(animate) {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        if (animate) {
          p.y += p.vy; p.x += Math.sin(p.ph + p.y * 0.01) * p.sw * 0.4; p.rot += p.vr; p.tw += 0.05;
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 6400 && d2 > 0.1) { const d = Math.sqrt(d2), f = (80 - d) / 80; p.x += (dx / d) * f * 2.2; p.y += (dy / d) * f * 2.2; }
          if (p.y > h + 12) { p.y = -12; p.x = rnd() * w; }
          if (p.x < -12) p.x = w + 12; else if (p.x > w + 12) p.x = -12;
        }
        if (p.type === 0) {
          ctx.fillStyle = "rgba(225,242,255," + p.a + ")";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        } else if (p.type === 1) {
          ctx.strokeStyle = "rgba(143,216,255," + p.a + ")"; ctx.lineWidth = 1;
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            const an = p.rot + (k * Math.PI) / 3;
            ctx.moveTo(p.x - Math.cos(an) * p.r, p.y - Math.sin(an) * p.r);
            ctx.lineTo(p.x + Math.cos(an) * p.r, p.y + Math.sin(an) * p.r);
          }
          ctx.stroke();
        } else {
          const al = p.a * (0.5 + 0.5 * Math.sin(p.tw));
          ctx.fillStyle = "rgba(242,182,50," + al + ")";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
      }
    }
    function loop() {
      if (!vis || document.hidden) { raf = 0; return; }
      draw(true);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
    build();
    draw(false);
    if (!reduce) {
      addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        mx = e.clientX - r.left; my = e.clientY - r.top;
      }, { passive: true });
      document.addEventListener("visibilitychange", start);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) start(); }).observe(host);
      }
      start();
    }
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(false); }, 200); });
  }
  frost($("#frost"), 1);
  frost($("#frost2"), 0.5);

  /* ---------- Inclinación 3D de la órbita (mouse) ---------- */
  const orb = $("#orb");
  if (orb && fine && !reduce) {
    orb.style.animation = "none";
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    const step = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      orb.style.transform = "rotateX(" + cy.toFixed(2) + "deg) rotateY(" + cx.toFixed(2) + "deg)";
      if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) requestAnimationFrame(step); else run = false;
    };
    addEventListener("pointermove", (e) => {
      if (scrollY > innerHeight) return;
      tx = (e.clientX / innerWidth - 0.5) * 16;
      ty = -(e.clientY / innerHeight - 0.5) * 16;
      if (!run) { run = true; requestAnimationFrame(step); }
    }, { passive: true });
  }

  /* ---------- Cinta con velocidad de scroll ---------- */
  const mqRows = $$(".mq__row");
  const mq = $("#cinta");
  if (mqRows.length && !reduce) {
    root.classList.add("js-mq");
    let halves = [], pos = [], vel = 0, lastY = scrollY, sk = 0, paused = false, mqVis = false, mqRaf = 0;
    const measure = () => {
      halves = mqRows.map((r) => r.scrollWidth / 2);
      mqRows.forEach((r, i) => { if (pos[i] === undefined) pos[i] = r.dataset.mq === "1" ? -halves[i] : 0; });
    };
    const loop = () => {
      if (!mqVis) { mqRaf = 0; return; }
      const dy = scrollY - lastY; lastY = scrollY;
      vel += (dy - vel) * 0.1;
      sk += (clamp(vel * 0.25, -6, 6) - sk) * 0.12;
      mqRows.forEach((r, i) => {
        const dir = r.dataset.mq === "1" ? 1 : -1;
        if (!paused) {
          const base = halves[i] / 2400;
          pos[i] += dir * (base + Math.abs(vel) * 0.35);
          if (dir < 0 && pos[i] <= -halves[i]) pos[i] += halves[i];
          if (dir > 0 && pos[i] >= 0) pos[i] -= halves[i];
        }
        r.style.transform = "translate3d(" + pos[i].toFixed(1) + "px,0,0) skewX(" + sk.toFixed(2) + "deg)";
      });
      mqRaf = requestAnimationFrame(loop);
    };
    measure();
    addEventListener("resize", measure);
    addEventListener("load", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    mq.addEventListener("pointerenter", () => { paused = true; });
    mq.addEventListener("pointerleave", () => { paused = false; });
    mq.addEventListener("touchstart", () => { paused = true; }, { passive: true });
    mq.addEventListener("touchend", () => { paused = false; }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => { mqVis = es[0].isIntersecting; if (mqVis && !mqRaf) mqRaf = requestAnimationFrame(loop); }).observe(mq);
    } else {
      root.classList.remove("js-mq");
    }
  }

  /* ---------- Manifiesto: palabras que se iluminan ---------- */
  const mt = $(".mani__t");
  const words = [];
  if (mt) {
    (function wrap(node, gold) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
            const s = document.createElement("span");
            s.className = "mw" + (gold ? " g" : "");
            s.textContent = tok;
            frag.appendChild(s);
            words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          wrap(n, gold || n.tagName === "B");
        }
      });
    })(mt, false);
  }

  /* ---------- Catálogo horizontal fijado ---------- */
  const cat = $("#cat");
  const track = $("#track");
  const eqs = $$(".eq", track);
  const catN = $("#catN");
  const catBar = $("#catBar");
  let catOn = false, catCur = 0, catTarget = 0, catRun = false;
  function setupCat() {
    if (!cat) return;
    catOn = matchMedia("(min-width: 900px)").matches && !reduce;
    cat.classList.toggle("h", catOn);
    if (catOn) {
      cat.style.height = (track.scrollWidth - innerWidth + innerHeight) + "px";
    } else {
      cat.style.height = "";
      track.style.transform = "";
      eqs.forEach((e) => e.classList.remove("act"));
    }
  }
  function catStep() {
    catCur += (catTarget - catCur) * 0.1;
    track.style.transform = "translate3d(" + (-catCur).toFixed(1) + "px,0,0)";
    let best = 0, bd = 1e9;
    eqs.forEach((e, i) => {
      const r = e.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - innerWidth / 2);
      if (d < bd) { bd = d; best = i; }
    });
    eqs.forEach((e, i) => e.classList.toggle("act", i === best));
    if (catN) catN.textContent = String(best + 1).padStart(2, "0");
    if (Math.abs(catTarget - catCur) > 0.4) requestAnimationFrame(catStep); else catRun = false;
  }
  $$(".eq").forEach((e) => {
    e.addEventListener("pointermove", (ev) => {
      const r = e.getBoundingClientRect();
      e.style.setProperty("--mx", ((ev.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      e.style.setProperty("--my", ((ev.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  });
  $$(".tile").forEach((t) => {
    t.addEventListener("pointermove", (ev) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", ((ev.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      t.style.setProperty("--my", ((ev.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  });

  /* ---------- Proceso ---------- */
  const pasos = $$(".paso");
  const pasosBox = $("#pasos");
  const pasoFill = $("#pasoFill");
  const hudN = $("#hudN");
  const hudT = $("#hudT");
  const procFoto = $(".proc__foto");

  /* ---------- Barra, cabecera y progresos (rAF) ---------- */
  const bar = $("#prog");
  const hdr = $("#hdr");
  const hero = $("#inicio");
  const mani = $(".mani");
  const maniCta = $("#maniCta");
  const abre = $("#oficio");
  const letters = $$("[data-l]");
  const wm = $("#wm");
  const temas = $$("[data-tema]");
  const stickyP = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  function update() {
    const H = innerHeight;
    const max = root.scrollHeight - H;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? clamp(scrollY / max) : 0).toFixed(4) + ")";

    if (hero) hero.style.setProperty("--hp", clamp(scrollY / H).toFixed(3));

    if (mani) {
      const p = stickyP(mani);
      mani.style.setProperty("--p", p.toFixed(3));
      const k = Math.floor(clamp(p / 0.85) * words.length);
      for (let i = 0; i < words.length; i++) words[i].classList.toggle("on", i < k);
      if (maniCta) maniCta.classList.toggle("on", p > 0.9);
    }

    let abreP = 0;
    if (abre) {
      abreP = stickyP(abre);
      const q = clamp(abreP / 0.6);
      abre.style.setProperty("--p", abreP.toFixed(3));
      abre.style.setProperty("--o", Math.pow(1 - q, 3).toFixed(3));
      letters.forEach((l) => l.classList.toggle("on", abreP >= parseFloat(l.dataset.l)));
    }

    if (catOn && cat) {
      const p = stickyP(cat);
      catTarget = p * Math.max(0, track.scrollWidth - innerWidth);
      cat.style.setProperty("--cp", p.toFixed(3));
      if (!catRun) { catRun = true; requestAnimationFrame(catStep); }
    }

    if (procFoto) {
      const r = procFoto.getBoundingClientRect();
      procFoto.style.setProperty("--pp", clamp((H - r.top) / (H + r.height)).toFixed(3));
    }
    if (pasosBox && pasos.length) {
      const r = pasosBox.getBoundingClientRect();
      const line = H * 0.62;
      const p = clamp((line - r.top) / r.height);
      if (pasoFill) pasoFill.style.strokeDashoffset = (1 - p).toFixed(3);
      let last = 0;
      pasos.forEach((s, i) => {
        const on = s.getBoundingClientRect().top < line;
        s.classList.toggle("on", on || i === 0);
        if (on) last = i;
      });
      if (hudN) hudN.textContent = String(last + 1).padStart(2, "0");
      if (hudT) hudT.textContent = "· " + pasos[last].dataset.t;
    }

    if (wm) {
      const r = wm.getBoundingClientRect();
      wm.style.setProperty("--p", clamp((H - r.top) / (H * 0.55)).toFixed(3));
    }

    if (hdr) {
      const y = 32;
      let claro = false;
      for (const s of temas) {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) {
          claro = s.dataset.tema === "claro";
          if (s === abre && abreP > 0.5) claro = false;
          break;
        }
      }
      hdr.classList.toggle("claro", claro);
    }
  }
  let tick = false;
  function req() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => { tick = false; update(); geo(); });
  }
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { setupCat(); req(); });
  addEventListener("orientationchange", () => setTimeout(() => { setupCat(); req(); }, 300));
  addEventListener("load", () => { setupCat(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { setupCat(); req(); });
  setupCat();
  update();

  /* ---------- Hogar / Negocio ---------- */
  const seg = $("#seg");
  const panel = $("#panel");
  if (seg && panel) {
    const tabs = $$("[role=tab]", seg);
    const escs = [$("#esc-h"), $("#esc-n")];
    let cur = 0, user = false;
    const setTab = (i, byUser) => {
      if (byUser) user = true;
      if (i === cur) return;
      const prev = cur;
      cur = i;
      escs[prev].classList.remove("on");
      escs[prev].classList.toggle("out", i > prev);
      escs[i].classList.remove("out");
      escs[i].classList.add("on");
      panel.classList.toggle("neg", i === 1);
      seg.dataset.v = String(i);
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => setTab(i, true));
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const n = e.key === "ArrowRight" ? 1 : 0;
          setTab(n, true);
          tabs[n].focus();
        }
      });
    });
    if (!reduce) {
      setInterval(() => {
        if (user) return;
        const r = panel.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) setTab(cur === 0 ? 1 : 0, false);
      }, 7000);
    }
  }

  /* ---------- Cobertura ---------- */
  const mapa = $("#mapa");
  const zonaBtns = $$(".zona");
  const zonaCta = $("#zonaCta");
  if (mapa && zonaBtns.length) {
    const nombres = { cdmx: "CDMX", edomex: "Estado de México", cuer: "Cuernavaca" };
    let sel = null;
    const hl = (z) => {
      $$(".z", mapa).forEach((g) => g.classList.toggle("on", g.dataset.zona === z));
      mapa.classList.toggle("f", !!z);
      zonaBtns.forEach((b) => b.classList.toggle("on", b.dataset.zona === z));
    };
    zonaBtns.forEach((b) => {
      const k = b.dataset.zona;
      b.addEventListener("pointerenter", () => hl(k));
      b.addEventListener("focus", () => hl(k));
      b.addEventListener("pointerleave", () => hl(sel));
      b.addEventListener("blur", () => hl(sel));
      b.addEventListener("click", () => {
        sel = sel === k ? null : k;
        hl(sel);
        if (zonaCta && WHATSAPP) {
          const msg = sel ? "Hola, quiero confirmar si llegan a mi zona: " + nombres[sel] + "." : zonaCta.dataset.msg;
          zonaCta.href = waUrl(WHATSAPP, msg);
        }
      });
    });
  }

  /* ---------- Bento: inclinación 3D y chat ---------- */
  if (fine && !reduce) {
    $$("[data-tilt]").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + "deg");
        c.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }
  const chat = $("#chat");
  if (chat) {
    const b1 = chat.children[0], typ = chat.children[1], b2 = chat.children[2];
    if (reduce) {
      b1.classList.add("show"); b2.classList.add("show");
    } else {
      let timers = [], running = false;
      const at = (fn, ms) => timers.push(setTimeout(fn, ms));
      const cycle = () => {
        [b1, typ, b2].forEach((x) => x.classList.remove("show"));
        at(() => b1.classList.add("show"), 400);
        at(() => typ.classList.add("show"), 1500);
        at(() => { typ.classList.remove("show"); b2.classList.add("show"); }, 3000);
        at(cycle, 6500);
      };
      const stop = () => { timers.forEach(clearTimeout); timers = []; running = false; };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((es) => {
          if (es[0].isIntersecting) { if (!running) { running = true; cycle(); } } else stop();
        }).observe(chat);
      } else {
        b1.classList.add("show"); b2.classList.add("show");
      }
    }
  }

  /* ---------- Preguntas: acordeón con animación de altura ---------- */
  $$(".acc details").forEach((d) => {
    const s = $("summary", d);
    let t;
    s.addEventListener("click", (e) => {
      e.preventDefault();
      clearTimeout(t);
      if (d.open && d.classList.contains("abierto")) {
        d.classList.remove("abierto");
        t = setTimeout(() => { d.open = false; }, 460);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("abierto")));
      }
    });
  });

  /* ---------- Cartel con inclinación 3D ---------- */
  const poster = $("#poster");
  if (poster && fine && !reduce) {
    const pc = $(".poster__c", poster);
    poster.addEventListener("pointermove", (e) => {
      const r = poster.getBoundingClientRect();
      pc.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 20).toFixed(2) + "deg");
      pc.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 20).toFixed(2) + "deg");
    });
    poster.addEventListener("pointerleave", () => { pc.style.setProperty("--rx", "0deg"); pc.style.setProperty("--ry", "0deg"); });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#form");
  if (form) {
    const nombre = $("#f-nombre"), falla = $("#f-falla");
    [nombre, falla].forEach((f) => f.addEventListener("input", () => f.closest(".fld").classList.remove("err")));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP) return;
      let ok = true;
      [nombre, falla].forEach((f) => {
        const bad = !f.value.trim();
        f.closest(".fld").classList.toggle("err", bad);
        if (bad && ok) { ok = false; f.focus(); }
      });
      if (!ok) return;
      const marca = $("#f-marca").value.trim();
      const lines = [
        "Hola, soy " + nombre.value.trim() + ". Quiero agendar un servicio con Servicio CN.",
        "• Equipo: " + $("#f-equipo").value
      ];
      if (marca) lines.push("• Marca: " + marca);
      lines.push("• Zona: " + $("#f-zona").value);
      lines.push("• Falla: " + falla.value.trim());
      const url = waUrl(WHATSAPP, lines.join("\n"));
      const w = window.open(url, "_blank");
      if (w) { w.opener = null; } else { location.href = url; }
    });
  }

  /* ---------- Botón flotante de WhatsApp: etiqueta temporal ---------- */
  const tip = $("#waTip");
  if (tip && WHATSAPP) {
    setTimeout(() => tip.classList.add("on"), 4000);
    setTimeout(() => tip.classList.remove("on"), 10000);
  }
})();
