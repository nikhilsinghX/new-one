/* ==========================================================================
   HACKWARTS — INTERACTIVITY, SHARED SHELL, COUNTDOWN, REGISTRATION & MAGIC
   ========================================================================== */
(function () {
  "use strict";

  var C = window.HW_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.dataset.page || "home";
  var motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = motionPreference.matches;

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
    } catch (e) { return null; }
  }

  /* ---------- 1. Global Layered Background Scene ---------- */
  var sceneHtml =
    '<div class="scene-bg" aria-hidden="true">' +
      '<div class="scene-layer scene-vignette"></div>' +
    '</div>' +
    '<canvas id="magic-3d-canvas" aria-hidden="true"></canvas>' +
    '<div id="embers" aria-hidden="true"></div>';
  document.body.insertAdjacentHTML("afterbegin", sceneHtml);

  /* ---------- 2. Sticky Header ---------- */
  var navItems = [
    ["index.html", "home", "Home"],
    ["about.html", "about", "About"],
    ["register.html", "register", "Registration"],
    ["event.html", "event", "Event Details"],
    ["about.html#contact", "contact", "Contact"]
  ];
  var ctaHtml = C.REG_OPEN
    ? '<a class="btn-primary header-cta" href="register.html">' + window.hwIco("quill") + ' Register Now</a>'
    : '<span class="btn-primary header-cta" aria-disabled="true">Registration Closed</span>';

  var headerEl = $("#site-header");
  if (headerEl) {
    headerEl.outerHTML =
      '<a class="skip-link" href="#main">Skip to main content</a>' +
      '<header class="site-header">' +
        '<div class="header-inner">' +
          '<a class="brand" href="index.html">' +
            '<img class="brand-crest" width="62" height="50" src="assets/img/masthead-crest.webp" alt="">' +
            '<span>' + (C.EVENT_NAME || "Hackwarts") + '</span>' +
          '</a>' +
          '<nav class="main-nav" aria-label="Main navigation">' +
            navItems.map(function (n) {
              return '<a href="' + n[0] + '"' + (n[1] === page ? ' aria-current="page"' : '') + '>' + n[2] + '</a>';
            }).join("") +
          '</nav>' +
          ctaHtml +
        '</div>' +
      '</header>';
  }

  /* ---------- 3. Footer "Owl Post" ---------- */
  var discordHref = C.DISCORD || "about.html#contact";
  var discordLabel = C.DISCORD ? "Join our Discord" : "Send a message";
  var instaHref = C.INSTAGRAM || "tel:+91" + C.PHONE;
  var instaLabel = C.INSTAGRAM ? C.INSTAGRAM_HANDLE : "+91 " + C.PHONE;

  var footerEl = $("#site-footer");
  if (footerEl) {
    footerEl.outerHTML =
      '<footer class="site-footer">' +
        '<div class="wrap">' +
          '<div class="owl-post-sheet">' +
            '<div class="owl-brand">' +
              '<img class="post-owl" src="assets/img/messenger.webp" width="191" height="214" alt="Owl carrying a sealed letter">' +
              '<div><h3>Owl Post</h3><p>Get in touch with the Hackwarts team.</p></div>' +
            '</div>' +
            '<div class="owl-links">' +
              '<a class="owl-link" href="mailto:' + C.EMAIL + '">' + window.hwIco("mail") + '<span>' + C.EMAIL + '</span></a>' +
              '<a class="owl-link" href="' + discordHref + '">' + window.hwIco("chat") + '<span>' + discordLabel + '</span></a>' +
              '<a class="owl-link" href="' + instaHref + '">' + window.hwIco(C.INSTAGRAM ? "insta" : "phone") + '<span>' + instaLabel + '</span></a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-meta">' +
            '<span>© 2026–2027 ' + (C.ORGANIZER || "HackSphere") + ' • ' + (C.COLLEGE || "IPEC Ghaziabad") + '</span>' +
            '<div class="footer-meta-links">' +
              '<a href="event.html#rules">Rules</a>' +
              '<a href="event.html#faq">FAQ</a>' +
              '<a href="privacy.html">Privacy</a>' +
              '<button id="fx-toggle" class="fx-btn" type="button" aria-pressed="true">Magic effects: on</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<div id="wand-light" class="is-idle" aria-hidden="true"></div>' +
      '<div id="wand-cursor" class="is-idle" aria-hidden="true">' +
        '<img class="cursor-img wand-img" src="assets/img/wand-cursor.svg" width="48" height="48" alt="" draggable="false">' +
        '<img class="cursor-img quill-img" src="assets/img/quill-cursor.svg" width="48" height="48" alt="" draggable="false">' +
      '</div>';
  }

  // The About page already includes the expanded Owl Post directory.
  if (page === "about") $(".owl-post-sheet").remove();

  /* ---------- 4. Floating Embers ---------- */
  var embersBox = $("#embers");
  if (embersBox && !reduced) {
    var isPhone = window.innerWidth <= 640;
    var count = isPhone ? 8 : 22;
    for (var i = 0; i < count; i++) {
      var e = document.createElement("span");
      e.className = "ember " + (i % 2 === 0 ? "blue" : "gold");
      var sz = 2.5 + (i % 4);
      e.style.width = sz + "px";
      e.style.height = sz + "px";
      e.style.left = ((i * 37) % 98) + "%";
      e.style.animationDuration = (9 + (i % 7) * 2) + "s";
      e.style.animationDelay = "-" + (i * 1.3) + "s";
      embersBox.appendChild(e);
    }
  }

  /* ---------- 5. Magic effects ---------- */
  // Start the canvas scenes unless the visitor opted out. Cursor and parallax
  // effects continue to follow the device's reduced-motion preference.
  function scenesEnabled() {
    return ls("hw_fx") !== "off";
  }
  var fxOn = scenesEnabled();
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var fxCallbacks = [];
  function applyFx() {
    document.body.classList.toggle("scene-motion", fxOn);
    document.body.classList.toggle("magic", fxOn && !reduced);
    document.body.classList.toggle("fine", !!fine);
    var btn = $("#fx-toggle");
    if (btn) {
      btn.textContent = fxOn ? "Animations on" : "Animations off";
      btn.setAttribute("aria-pressed", String(fxOn));
    }
    document.dispatchEvent(new CustomEvent("hackwarts:effects"));
    fxCallbacks.forEach(function (fn) { fn(fxOn && !reduced); });
  }
  function setEffects(on) {
    fxOn = on;
    ls("hw_fx", on ? "on" : "off");
    applyFx();
  }
  $("#fx-toggle").addEventListener("click", function () { setEffects(!fxOn); });
  function syncEffects() {
    fxOn = scenesEnabled();
    applyFx();
  }
  window.addEventListener("storage", function (ev) {
    if (ev.key === "hw_fx" || ev.key === null) syncEffects();
  });
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted) syncEffects();
  });
  motionPreference.addEventListener("change", function () {
    reduced = motionPreference.matches;
    syncEffects();
  });
  applyFx();

  var wand = $("#wand-cursor");
  var wandLight = $("#wand-light");
  var wandImg = wand ? wand.querySelector(".wand-img") : null;
  var quillImg = wand ? wand.querySelector(".quill-img") : null;
  var wandAssetReady = false;
  var quillAssetReady = false;
  var wandX = null, wandY = null;
  var suppressNextClickSpark = false;
  var clickFlashTimer = null;

  function syncCursorClasses() {
    var active = fxOn && !reduced;
    document.body.classList.toggle("wand-ready", wandAssetReady && active);
    document.body.classList.toggle("quill-ready", quillAssetReady && active);
  }
  function bindCursorAsset(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      onReady(true);
    } else {
      imgEl.addEventListener("load", function () { onReady(imgEl.naturalWidth > 0); });
      imgEl.addEventListener("error", function () { onReady(false); });
    }
  }
  bindCursorAsset(wandImg, function (ok) { wandAssetReady = ok; syncCursorClasses(); });
  bindCursorAsset(quillImg, function (ok) { quillAssetReady = ok; syncCursorClasses(); });
  fxCallbacks.push(function (enabled) {
    syncCursorClasses();
    if (!enabled && wand) wand.classList.add("is-idle");
    if (!enabled && wand) wand.classList.remove("is-quill", "is-writing", "is-native", "hot");
    if (!enabled && wandLight) wandLight.classList.add("is-idle");
    if (!enabled && wandLight) wandLight.classList.remove("is-quill", "is-hot", "is-casting");
    document.body.classList.remove("quill-active");
  });

  if (fine) {
    var lx = null, ly = null, acc = 0, leftFoot = true, marks = [], busy = false, pending = null;
    var lastSparkAt = 0, lastPointerDownAt = 0;
    var footSvg = '<svg viewBox="0 0 10 18"><ellipse cx="5" cy="6" rx="4" ry="5.8"/><ellipse cx="5" cy="15" rx="2.8" ry="2.5"/></svg>';
    var HOT_SEL = "a,button,summary,[role='button'],[role='link'],label,.seal-trigger,.faq-btn,input[type='radio'],input[type='checkbox'],input[type='submit'],input[type='button']";
    var NATIVE_SEL = "input:not([type='radio']):not([type='checkbox']):not([type='submit']):not([type='button']),textarea,select,[contenteditable='true']";
    var WRITING_SEL = "input:not([type='radio']):not([type='checkbox']):not([type='submit']):not([type='button']),textarea,[contenteditable='true']";
    var QUILL_ZONE_SEL = "[data-cursor-zone='quill']";

    function resetCursorState() {
      lx = null;
      document.body.classList.remove("quill-active");
      if (wand) wand.classList.add("is-idle");
      if (wand) wand.classList.remove("is-quill", "is-writing", "is-native", "hot");
      if (wandLight) wandLight.classList.add("is-idle");
      if (wandLight) wandLight.classList.remove("is-quill", "is-hot");
    }

    function moveWandTo(x, y) {
      wandX = x;
      wandY = y;
      if (!wand || !wandAssetReady || !document.body.classList.contains("magic")) return;
      var pos = "translate3d(" + x + "px," + y + "px,0)";
      wand.style.transform = pos;
      wand.classList.remove("is-idle");
      if (wandLight) {
        wandLight.style.transform = pos;
        wandLight.classList.remove("is-idle");
      }
    }

    function emitCursorSparkles(cx, cy, golden) {
      if (!document.body.classList.contains("magic") || !wandAssetReady) return;
      var now = performance.now();
      if (now - lastSparkAt < 250) return;
      lastSparkAt = now;
      if (wand) {
        wand.classList.add("is-clicking");
        if (clickFlashTimer) clearTimeout(clickFlashTimer);
        clickFlashTimer = setTimeout(function () {
          clickFlashTimer = null;
          if (wand) wand.classList.remove("is-clicking");
        }, 160);
      }
      var count = golden ? 6 : 8;
      for (var k = 0; k < count; k++) {
        var sp = document.createElement("span");
        var isStar = k % 2 === 0;
        sp.className = "spark-burst" + (golden ? " is-gold" : "") + (isStar ? " is-star" : "");
        sp.style.left = cx + "px";
        sp.style.top = cy + "px";
        var ang = (k * Math.PI * 2) / count + (Math.random() - 0.5) * 0.35;
        var dist = (golden ? 11 : 14) + Math.random() * (golden ? 11 : 14);
        sp.style.setProperty("--bx", (Math.cos(ang) * dist).toFixed(1) + "px");
        sp.style.setProperty("--by", (Math.sin(ang) * dist).toFixed(1) + "px");
        sp.style.setProperty("--rot", Math.round((Math.random() < 0.5 ? -1 : 1) * (45 + Math.random() * 90)) + "deg");
        if (isStar) {
          var starColor = golden
            ? (k % 4 === 0 ? "#FFF8DC" : "#F8E3A6")
            : (k % 4 === 0 ? "#E8FBFF" : "#76D9F5");
          sp.innerHTML = '<svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><path d="M8 1L9.7 6.3L15 8L9.7 9.7L8 15L6.3 9.7L1 8L6.3 6.3Z" fill="' + starColor + '"/></svg>';
        }
        document.body.appendChild(sp);
        setTimeout(function (node) { node.remove(); }, 480, sp);
      }
    }

    window.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType !== "touch") lastPointerDownAt = performance.now();
    }, { passive: true });
    window.addEventListener("pointermove", function (ev) {
      if (ev.pointerType === "touch") return;
      moveWandTo(ev.clientX, ev.clientY);
      pending = ev;
      if (!busy) { busy = true; requestAnimationFrame(renderPointer); }
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetCursorState);
    window.addEventListener("blur", resetCursorState);
    window.addEventListener("pageshow", resetCursorState);
    document.addEventListener("visibilitychange", function () {
      marks.splice(0).forEach(function (m) { m.remove(); });
      if (document.hidden) resetCursorState();
      else lx = null;
    });
    window.addEventListener("click", function (ev) {
      if (suppressNextClickSpark) {
        suppressNextClickSpark = false;
        return;
      }
      if (ev.detail === 0 && ev.clientX === 0 && ev.clientY === 0) return;
      var t = ev.target && ev.target.nodeType === 3 ? ev.target.parentElement : ev.target;
      var inQuill = !!(quillAssetReady && t && t.closest && t.closest(QUILL_ZONE_SEL));
      emitCursorSparkles(ev.clientX, ev.clientY, inQuill);
    });
    document.addEventListener("focusin", function (ev) {
      var t = ev.target;
      if (!quillAssetReady || !t || !t.closest) return;
      if (!t.closest(QUILL_ZONE_SEL) || !t.closest(WRITING_SEL)) return;
      if (wand) wand.classList.add("is-writing");
      var fromPointer = (performance.now() - lastPointerDownAt < 180) && wandX !== null && wandY !== null;
      if (fromPointer) {
        emitCursorSparkles(wandX, wandY, true);
      } else if (t.getBoundingClientRect) {
        var r = t.getBoundingClientRect();
        emitCursorSparkles(r.left + 14, r.top + r.height * 0.5, true);
      }
    });
    document.addEventListener("focusout", function (ev) {
      if (!wand) return;
      var next = ev.relatedTarget;
      var nextWriting = !!(next && next.closest && next.closest(QUILL_ZONE_SEL) && next.closest(WRITING_SEL));
      var pt = pending && pending.target && pending.target.nodeType === 3 ? pending.target.parentElement : (pending && pending.target);
      var hoverWriting = !!(pt && pt.closest && pt.closest(QUILL_ZONE_SEL) && pt.closest(WRITING_SEL));
      if (!nextWriting && !hoverWriting) wand.classList.remove("is-writing");
    });

    function renderPointer() {
      busy = false;
      var ev = pending;
      if (!ev || !wand) return;
      var t = ev.target && ev.target.nodeType === 3 ? ev.target.parentElement : ev.target;
      var inQuill = !!(quillAssetReady && t && t.closest && t.closest(QUILL_ZONE_SEL));
      var overField = !!(t && t.closest && t.closest(NATIVE_SEL));
      var overHot = !!(t && t.closest && t.closest(HOT_SEL));

      document.body.classList.toggle("quill-active", inQuill);
      wand.classList.toggle("is-quill", inQuill);
      if (wandLight) wandLight.classList.toggle("is-quill", inQuill);
      if (inQuill) {
        wand.classList.remove("is-native");
        wand.classList.toggle("is-writing", !!(t && t.closest && t.closest(WRITING_SEL)));
        wand.classList.toggle("hot", overHot);
        if (wandLight) wandLight.classList.toggle("is-hot", overHot);
      } else {
        wand.classList.remove("is-writing");
        wand.classList.toggle("is-native", overField);
        wand.classList.toggle("hot", !overField && overHot);
        if (wandLight) wandLight.classList.toggle("is-hot", !overField && overHot);
      }

      if (!document.body.classList.contains("magic") || !wandAssetReady) { lx = null; return; }
      if (lx === null) { lx = ev.clientX; ly = ev.clientY; return; }
      var dx = ev.clientX - lx, dy = ev.clientY - ly, d = Math.hypot(dx, dy);
      lx = ev.clientX; ly = ev.clientY; acc += d;
      if (acc < 24 || overField) return;
      acc = 0;
      var a = Math.atan2(dy, dx), off = (leftFoot ? -1 : 1) * 7;
      leftFoot = !leftFoot;
      var wrap = document.createElement("div");
      wrap.innerHTML = footSvg;
      var m = wrap.firstChild;
      m.setAttribute("class", "fp-mark");
      m.setAttribute("aria-hidden", "true");
      m.style.left = (ev.clientX - 5 + Math.cos(a + 1.57) * off) + "px";
      m.style.top = (ev.clientY - 9 + Math.sin(a + 1.57) * off) + "px";
      m.style.transform = "rotate(" + (a * 57.3 + 90) + "deg)";
      document.body.appendChild(m);
      marks.push(m);
      requestAnimationFrame(function () { m.classList.add("fade"); });
      setTimeout(function () {
        m.remove();
        var idx = marks.indexOf(m);
        if (idx > -1) marks.splice(idx, 1);
      }, 1200);
      if (marks.length > 26) marks.shift().remove();
    }
  }

  /* ---------- 5b. Long-Press Magical Spell Casting ---------- */
  (function initSpellCasting() {
    var SVG_NS = "http://www.w3.org/2000/svg";
    var HOLD_MS = 500;
    var CHARGE_CUE_MS = 160;
    var MOVE_CANCEL_PX = 9;
    var TOUCH_DRAG_CANCEL_PX = 36;
    var EMIT_INTERVAL_MS = 120;
    var MAX_PARTICLES = 76;
    var INTERACTIVE_SEL =
      "a,button,input,textarea,select,option,optgroup,label,summary," +
      "[role='button'],[role='link'],[role='menuitem'],[role='tab']," +
      "[contenteditable],.seal-trigger,.faq-btn,.magic-film,.modal-backdrop";
    var TOUCH_TEXT_SEL = ".faq-ans,.rules-list,.chronicle-spread p,article p,.reg-step p,.review-dl";

    var spellLayer = document.createElement("div");
    spellLayer.id = "spell-layer";
    spellLayer.setAttribute("aria-hidden", "true");
    document.body.appendChild(spellLayer);

    var activeParticles = [];
    var spellRafId = null;
    var holdTimer = null;
    var chargeTimer = null;
    var holding = false;
    var casting = false;
    var activePointerId = null;
    var holdPointerType = "mouse";
    var startX = 0, startY = 0;
    var lastEmitAt = 0;
    var streamTick = 0;
    var lastTouchSpellAt = 0;

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function hasActiveSelection() {
      var sel = window.getSelection && window.getSelection();
      return !!(sel && !sel.isCollapsed && String(sel).trim().length > 0);
    }

    function isDecorativeArea(target, pointerType) {
      var el = target && target.nodeType === 3 ? target.parentElement : target;
      if (!el || !el.closest) return false;
      if (el.closest(INTERACTIVE_SEL)) return false;
      if (hasActiveSelection()) return false;
      if (pointerType === "touch" && el.closest(TOUCH_TEXT_SEL)) return false;
      return true;
    }

    function getSpellOrigin() {
      if (wandX !== null && wandY !== null) return { x: wandX, y: wandY };
      return { x: startX, y: startY };
    }

    function svgEl(tag, attrs) {
      var node = document.createElementNS(SVG_NS, tag);
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
      return node;
    }

    function addParticle(el, life, updateFn) {
      spellLayer.appendChild(el);
      activeParticles.push({ el: el, born: performance.now(), life: life, update: updateFn });
      ensureSpellLoop();
    }

    function spawnRing(x, y, variant) {
      var size = Math.round(rand(105, 152));
      var half = size / 2;
      var svg = svgEl("svg", {
        class: "spell-particle spell-ring",
        width: size,
        height: size,
        viewBox: "-50 -50 100 100"
      });
      var goldStroke = variant % 2 === 0 ? "#F8E3A6" : "#C9A45C";
      var blueStroke = "#76D9F5";
      svg.appendChild(svgEl("circle", {
        cx: 0, cy: 0, r: 44, fill: "none",
        stroke: goldStroke, "stroke-width": 1.35, "stroke-opacity": 0.72
      }));
      svg.appendChild(svgEl("circle", {
        cx: 0, cy: 0, r: 35, fill: "none",
        stroke: blueStroke, "stroke-width": 1.05, "stroke-dasharray": "4 6", "stroke-opacity": 0.62
      }));
      if (variant === 0) {
        svg.appendChild(svgEl("circle", {
          cx: 0, cy: 0, r: 24, fill: "none",
          stroke: "#F5C26B", "stroke-width": 0.9, "stroke-dasharray": "2 5", "stroke-opacity": 0.5
        }));
      }
      var spin = (Math.random() < 0.5 ? -1 : 1) * rand(28, 64);
      var life = rand(1650, 2250);
      addParticle(svg, life, function (p) {
        var ease = easeOutCubic(p);
        var sc = 0.14 + 0.96 * ease;
        var alpha = p < 0.16 ? (p / 0.16) * 0.72 : 0.72 * Math.pow(1 - (p - 0.16) / 0.84, 1.45);
        svg.style.transform = "translate3d(" + (x - half).toFixed(1) + "px," + (y - half).toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ") rotate(" + (spin * p).toFixed(1) + "deg)";
        svg.style.opacity = alpha.toFixed(3);
      });
    }

    function spawnStar(x, y, angle, curved) {
      var size = Math.round(rand(9, 19));
      var half = size / 2;
      var svg = svgEl("svg", {
        class: "spell-particle spell-star",
        width: size,
        height: size,
        viewBox: "0 0 24 24"
      });
      var fill = pick(["#F8E3A6", "#F5C26B", "#FFE9AC"]);
      svg.appendChild(svgEl("path", {
        d: "M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z",
        fill: fill
      }));
      svg.appendChild(svgEl("circle", {
        cx: 12, cy: 12, r: 2.1, fill: "#FFF9E4", opacity: 0.85
      }));
      var dist = rand(56, 182);
      var rot0 = rand(0, 360);
      var rotSpeed = (Math.random() < 0.5 ? -1 : 1) * rand(160, 380);
      var curve = curved ? (Math.random() < 0.5 ? -1 : 1) * rand(0.95, 2.2) : rand(-0.25, 0.25);
      var driftY = rand(8, 28);
      var twinkleFreq = rand(8, 14);
      var life = rand(1950, 2800);
      addParticle(svg, life, function (p) {
        var ease = easeOutCubic(p);
        var curAng = angle + curve * p;
        var r = dist * ease;
        var px = x + Math.cos(curAng) * r - half;
        var py = y + Math.sin(curAng) * r + driftY * p * p - half;
        var sc = (p < 0.14 ? 0.35 + (p / 0.14) * 0.75 : 1.1 - 0.55 * p) * (0.86 + 0.14 * Math.sin(p * twinkleFreq));
        var fade = p < 0.12 ? p / 0.12 : Math.pow(1 - (p - 0.12) / 0.88, 1.35);
        svg.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) rotate(" + (rot0 + rotSpeed * p).toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
        svg.style.opacity = (fade * 0.88).toFixed(3);
      });
    }

    function spawnBlueOrb(x, y, angle, curved) {
      var size = rand(5, 11);
      var half = size / 2;
      var el = document.createElement("span");
      el.className = "spell-particle spell-orb";
      el.style.width = size.toFixed(1) + "px";
      el.style.height = size.toFixed(1) + "px";
      var dist = rand(44, 160);
      var curve = curved ? (Math.random() < 0.5 ? -1 : 1) * rand(1.1, 2.6) : rand(-0.35, 0.35);
      var life = rand(1650, 2500);
      addParticle(el, life, function (p) {
        var ease = easeOutCubic(p);
        var curAng = angle + curve * p;
        var r = dist * ease;
        var px = x + Math.cos(curAng) * r - half;
        var py = y + Math.sin(curAng) * r - half;
        var sc = p < 0.15 ? 0.4 + (p / 0.15) * 0.7 : 1.1 - 0.7 * p;
        var fade = p < 0.12 ? p / 0.12 : Math.pow(1 - (p - 0.12) / 0.88, 1.4);
        el.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
        el.style.opacity = (fade * 0.84).toFixed(3);
      });
    }

    function spawnSparkle(x, y, angle) {
      var size = rand(2.5, 5.2);
      var half = size / 2;
      var el = document.createElement("span");
      el.className = "spell-particle spell-sparkle" + (Math.random() < 0.45 ? " is-blue" : "");
      el.style.width = size.toFixed(1) + "px";
      el.style.height = size.toFixed(1) + "px";
      var dist = rand(36, 148);
      var curve = rand(-0.6, 0.6);
      var phase = rand(0, Math.PI * 2);
      var freq = rand(16, 28);
      var life = rand(1800, 2900);
      addParticle(el, life, function (p) {
        var ease = easeOutCubic(p);
        var curAng = angle + curve * p;
        var r = dist * ease;
        var px = x + Math.cos(curAng) * r - half;
        var py = y + Math.sin(curAng) * r - half;
        var twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p * freq + phase));
        var fade = p < 0.1 ? p / 0.1 : Math.pow(1 - (p - 0.1) / 0.9, 1.3);
        el.style.transform = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) scale(" + (1 - 0.45 * p).toFixed(3) + ")";
        el.style.opacity = (fade * twinkle * 0.9).toFixed(3);
      });
    }

    function spawnSpiralTrail(x, y, angle) {
      var box = 220;
      var half = box / 2;
      var svg = svgEl("svg", {
        class: "spell-particle spell-spiral",
        width: box,
        height: box,
        viewBox: "-110 -110 220 220"
      });
      var spinDir = Math.random() < 0.5 ? 1 : -1;
      var turns = rand(1.15, 1.55);
      var maxR = rand(58, 92);
      var pts = [];
      var prevX = 0, prevY = 0, pathLen = 0;
      for (var i = 0; i <= 20; i++) {
        var u = i / 20;
        var r = 5 + maxR * u;
        var th = angle + spinDir * u * turns * Math.PI * 2;
        var px = Math.cos(th) * r;
        var py = Math.sin(th) * r;
        if (i > 0) pathLen += Math.hypot(px - prevX, py - prevY);
        prevX = px;
        prevY = py;
        pts.push((i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1));
      }
      pathLen = Math.ceil(pathLen) + 2;
      var strokeCol = Math.random() < 0.55 ? "#F8E3A6" : "#76D9F5";
      var trailPath = svgEl("path", {
        d: pts.join(" "),
        fill: "none",
        stroke: strokeCol,
        "stroke-width": rand(1.1, 1.65).toFixed(2),
        "stroke-linecap": "round",
        "stroke-opacity": 0.72
      });
      svg.appendChild(trailPath);
      trailPath.setAttribute("stroke-dasharray", String(pathLen));
      trailPath.setAttribute("stroke-dashoffset", String(pathLen));
      var rotTotal = spinDir * rand(32, 65);
      var life = rand(1850, 2500);
      addParticle(svg, life, function (p) {
        var draw = Math.min(1, p / 0.38);
        var sc = 0.42 + 0.68 * easeOutCubic(p);
        var fade = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.4);
        trailPath.setAttribute("stroke-dashoffset", (pathLen * (1 - draw)).toFixed(1));
        svg.style.transform = "translate3d(" + (x - half).toFixed(1) + "px," + (y - half).toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ") rotate(" + (rotTotal * p).toFixed(1) + "deg)";
        svg.style.opacity = (fade * 0.75).toFixed(3);
      });
    }

    function spawnLightning(x, y, angle) {
      var box = 240;
      var half = box / 2;
      var svg = svgEl("svg", {
        class: "spell-particle spell-lightning",
        width: box,
        height: box,
        viewBox: "-120 -120 240 240"
      });
      var len = rand(52, 102);
      var segs = 6;
      var cosA = Math.cos(angle), sinA = Math.sin(angle);
      var perpX = -sinA, perpY = cosA;
      var mainPts = ["M0 0"];
      var forkPts = null;
      var prevX = 0, prevY = 0, dashLen = 0;
      for (var i = 1; i <= segs; i++) {
        var u = i / segs;
        var jitter = i === segs ? 0 : rand(-8.5, 8.5);
        var px = cosA * len * u + perpX * jitter;
        var py = sinA * len * u + perpY * jitter;
        dashLen += Math.hypot(px - prevX, py - prevY);
        prevX = px;
        prevY = py;
        mainPts.push("L" + px.toFixed(1) + " " + py.toFixed(1));
        if (i === 3 && Math.random() < 0.75) {
          var branchAng = angle + (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 0.7);
          var bx1 = px + Math.cos(branchAng) * rand(14, 24);
          var by1 = py + Math.sin(branchAng) * rand(14, 24);
          var bx2 = bx1 + Math.cos(branchAng + rand(-0.3, 0.3)) * rand(10, 18);
          var by2 = by1 + Math.sin(branchAng + rand(-0.3, 0.3)) * rand(10, 18);
          forkPts = "M" + px.toFixed(1) + " " + py.toFixed(1) + " L" + bx1.toFixed(1) + " " + by1.toFixed(1) + " L" + bx2.toFixed(1) + " " + by2.toFixed(1);
        }
      }
      dashLen = Math.ceil(dashLen) + 2;
      var dMain = mainPts.join(" ");
      var aura = svgEl("path", {
        d: dMain, fill: "none", stroke: "#2798F8",
        "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-opacity": 0.34
      });
      var core = svgEl("path", {
        d: dMain, fill: "none", stroke: Math.random() < 0.25 ? "#FFE8A8" : "#9CE6FF",
        "stroke-width": 1.45, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-opacity": 0.9
      });
      svg.appendChild(aura);
      svg.appendChild(core);
      if (forkPts) {
        svg.appendChild(svgEl("path", {
          d: forkPts, fill: "none", stroke: "#76D9F5",
          "stroke-width": 1.05, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-opacity": 0.75
        }));
      }
      core.setAttribute("stroke-dasharray", String(dashLen));
      aura.setAttribute("stroke-dasharray", String(dashLen));
      var life = rand(650, 1050);
      addParticle(svg, life, function (p) {
        var draw = Math.min(1, p / 0.22);
        var offset = (dashLen * (1 - draw)).toFixed(1);
        core.setAttribute("stroke-dashoffset", offset);
        aura.setAttribute("stroke-dashoffset", offset);
        var flicker = p < 0.55 ? (0.72 + 0.28 * Math.sin(p * 42)) : 1;
        var fade = p < 0.1 ? p / 0.1 : Math.pow(1 - (p - 0.1) / 0.9, 1.5);
        svg.style.transform = "translate3d(" + (x - half).toFixed(1) + "px," + (y - half).toFixed(1) + "px,0)";
        svg.style.opacity = (fade * flicker * 0.86).toFixed(3);
      });
    }

    function emitBurst(x, y) {
      spawnRing(x, y, 0);
      spawnRing(x, y, 1);
      for (var l = 0; l < 3; l++) {
        spawnLightning(x, y, (l * Math.PI * 2) / 3 + rand(-0.4, 0.4));
      }
      for (var sp = 0; sp < 3; sp++) {
        spawnSpiralTrail(x, y, (sp * Math.PI * 2) / 3 + rand(-0.35, 0.35));
      }
      for (var s = 0; s < 10; s++) {
        spawnStar(x, y, (s * Math.PI * 2) / 10 + rand(-0.28, 0.28), s % 2 === 0);
      }
      for (var b = 0; b < 12; b++) {
        spawnBlueOrb(x, y, rand(0, Math.PI * 2), b % 2 === 0);
      }
      for (var k = 0; k < 14; k++) {
        spawnSparkle(x, y, rand(0, Math.PI * 2));
      }
    }

    function emitStream(x, y, tick) {
      if (activeParticles.length >= MAX_PARTICLES) return;
      spawnStar(x, y, rand(0, Math.PI * 2), true);
      spawnBlueOrb(x, y, rand(0, Math.PI * 2), Math.random() < 0.6);
      if (activeParticles.length < MAX_PARTICLES - 2) {
        spawnSparkle(x, y, rand(0, Math.PI * 2));
        spawnSparkle(x, y, rand(0, Math.PI * 2));
      }
      if (tick % 3 === 0 && activeParticles.length < MAX_PARTICLES - 1) {
        spawnSpiralTrail(x, y, rand(0, Math.PI * 2));
      }
      if (tick % 4 === 0 && activeParticles.length < MAX_PARTICLES - 1) {
        if ((tick / 4) % 2 === 0) spawnLightning(x, y, rand(0, Math.PI * 2));
        else spawnRing(x, y, tick % 2);
      }
    }

    function stepSpellLoop(now) {
      spellRafId = null;
      if (casting && fxOn && !reduced && !document.hidden) {
        if (now - lastEmitAt >= EMIT_INTERVAL_MS) {
          lastEmitAt = now;
          streamTick++;
          var pos = getSpellOrigin();
          emitStream(pos.x, pos.y, streamTick);
        }
      }
      for (var i = activeParticles.length - 1; i >= 0; i--) {
        var pt = activeParticles[i];
        var p = (now - pt.born) / pt.life;
        if (p >= 1) {
          pt.el.remove();
          activeParticles.splice(i, 1);
        } else {
          pt.update(p);
        }
      }
      if (activeParticles.length > 0 || casting) {
        spellRafId = requestAnimationFrame(stepSpellLoop);
      }
    }

    function ensureSpellLoop() {
      if (!spellRafId && !document.hidden) {
        spellRafId = requestAnimationFrame(stepSpellLoop);
      }
    }

    function clearTimers() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (chargeTimer) { clearTimeout(chargeTimer); chargeTimer = null; }
    }

    function setWandState(chargingState, castingState) {
      if (wand) {
        wand.classList.toggle("is-charging", !!chargingState);
        wand.classList.toggle("is-casting", !!castingState);
      }
      if (wandLight) {
        wandLight.classList.toggle("is-casting", !!castingState);
      }
    }

    function stopHoldAndCasting() {
      clearTimers();
      holding = false;
      casting = false;
      activePointerId = null;
      setWandState(false, false);
    }

    function clearAllParticles() {
      if (spellRafId) { cancelAnimationFrame(spellRafId); spellRafId = null; }
      for (var i = 0; i < activeParticles.length; i++) {
        activeParticles[i].el.remove();
      }
      activeParticles.length = 0;
    }

    function activateSpell() {
      holdTimer = null;
      if (!holding || !fxOn || reduced || hasActiveSelection()) {
        stopHoldAndCasting();
        return;
      }
      casting = true;
      streamTick = 0;
      lastEmitAt = performance.now();
      suppressNextClickSpark = true;
      if (holdPointerType === "touch") lastTouchSpellAt = Date.now();
      setWandState(false, true);
      var origin = getSpellOrigin();
      emitBurst(origin.x, origin.y);
      ensureSpellLoop();
    }

    window.addEventListener("pointerdown", function (ev) {
      suppressNextClickSpark = false;
      if (!fxOn || reduced) return;
      if (ev.isPrimary === false) {
        stopHoldAndCasting();
        return;
      }
      if (ev.pointerType === "mouse" && ev.button !== 0) return;
      if (holding || casting) stopHoldAndCasting();
      if (!isDecorativeArea(ev.target, ev.pointerType || "mouse")) return;

      activePointerId = ev.pointerId;
      holdPointerType = ev.pointerType || "mouse";
      startX = ev.clientX;
      startY = ev.clientY;
      wandX = ev.clientX;
      wandY = ev.clientY;
      if (fine && wand && wandAssetReady && holdPointerType !== "touch") {
        wand.style.transform = "translate3d(" + ev.clientX + "px," + ev.clientY + "px,0)";
        wand.classList.remove("is-idle");
      }

      holding = true;
      casting = false;
      chargeTimer = setTimeout(function () {
        chargeTimer = null;
        if (holding && !casting && fxOn && !reduced) setWandState(true, false);
      }, CHARGE_CUE_MS);
      holdTimer = setTimeout(activateSpell, HOLD_MS);
    }, { passive: true });

    window.addEventListener("pointermove", function (ev) {
      if (ev.pointerId !== activePointerId) return;
      wandX = ev.clientX;
      wandY = ev.clientY;
      var dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (holding && !casting && dist > MOVE_CANCEL_PX) {
        stopHoldAndCasting();
      } else if (casting && holdPointerType === "touch" && dist > TOUCH_DRAG_CANCEL_PX) {
        stopHoldAndCasting();
      }
    }, { passive: true });

    window.addEventListener("pointerup", function (ev) {
      if (ev.pointerId === activePointerId) {
        if (casting) {
          if (holdPointerType === "touch") lastTouchSpellAt = Date.now();
          setTimeout(function () { suppressNextClickSpark = false; }, 120);
        }
        stopHoldAndCasting();
      }
    }, { passive: true });

    window.addEventListener("pointercancel", function (ev) {
      if (ev.pointerId === activePointerId) stopHoldAndCasting();
    }, { passive: true });

    window.addEventListener("scroll", function () {
      if (holding && !casting) stopHoldAndCasting();
      else if (casting && holdPointerType === "touch") stopHoldAndCasting();
    }, { passive: true });

    window.addEventListener("blur", stopHoldAndCasting);

    document.addEventListener("selectionchange", function () {
      if (holding && !casting && hasActiveSelection()) stopHoldAndCasting();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopHoldAndCasting();
        clearAllParticles();
      }
    });

    window.addEventListener("contextmenu", function (ev) {
      if (!fxOn || reduced) return;
      var recentTouchSpell = holdPointerType === "touch" && (Date.now() - lastTouchSpellAt < 800);
      if ((holding || casting || recentTouchSpell) && isDecorativeArea(ev.target, holdPointerType)) {
        ev.preventDefault();
      }
    });

    fxCallbacks.push(function (enabled) {
      if (!enabled) {
        stopHoldAndCasting();
        clearAllParticles();
      }
    });
  })();

  /* ---------- 6. Live Countdown (Home & Event Details) ---------- */
  var cdContainers = $$("[data-countdown]");
  if (cdContainers.length) {
    var startMs = C.EVENT_START ? new Date(C.EVENT_START).getTime() : null;
    var endMs = C.EVENT_END ? new Date(C.EVENT_END).getTime() : null;

    function updateCountdowns() {
      var now = Date.now();
      cdContainers.forEach(function (box) {
        if (!startMs || isNaN(startMs)) {
          box.innerHTML = '<p class="cd-meta" style="font-size:14px;color:var(--ivory);">Date to be announced</p>';
          box._cdReady = false;
          return;
        }
        var diff = startMs - now;
        if (diff <= 0) {
          var msg = (endMs && now > endMs) ? "Event concluded" : "Hackwarts is live!";
          box.innerHTML = '<p style="font-family:var(--font-head);font-size:20px;color:var(--gold-highlight);margin:8px 0;">' + msg + '</p>';
          box._cdReady = false;
          return;
        }
        var sec = Math.floor(diff / 1000);
        var vals = [
          Math.floor(sec / 86400),
          Math.floor((sec % 86400) / 3600),
          Math.floor((sec % 3600) / 60),
          sec % 60
        ];
        var pad = function (n) { return (n < 10 ? "0" : "") + n; };
        if (!box._cdReady) {
          var units = ["Days", "Hours", "Minutes", "Seconds"];
          box.innerHTML =
            '<div class="cd-grid" role="timer" aria-label="Time remaining until Hackwarts">' +
            units.map(function (u) {
              return '<div class="cd-box"><span class="cd-num">--</span><span class="cd-unit">' + u + '</span></div>';
            }).join('<span class="cd-sep" aria-hidden="true">:</span>') +
            '</div>';
          box._cdBoxes = $$(".cd-box", box);
          box._cdNums = $$(".cd-num", box);
          box._cdPrev = [];
          box._cdReady = true;
        }
        vals.forEach(function (v, idx) {
          var str = pad(v);
          if (box._cdPrev[idx] !== str && box._cdNums[idx]) {
            box._cdNums[idx].textContent = str;
            if (box._cdPrev[idx] !== undefined && box._cdBoxes[idx] && !reduced) {
              var b = box._cdBoxes[idx];
              b.classList.remove("cd-tick");
              void b.offsetWidth;
              b.classList.add("cd-tick");
            }
            box._cdPrev[idx] = str;
          }
        });
      });
    }
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) updateCountdowns(); });
  }

  /* ---------- 7. FAQ Accordion (Keyboard Operable) ---------- */
  $$(".faq-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      var tog = btn.querySelector(".faq-toggle");
      if (tog) tog.textContent = expanded ? "+" : "−";
      if (panel) panel.hidden = expanded;
    });
  });

  /* ---------- 8. Rules Modal ---------- */
  var openRules = $("#open-rules-modal");
  var rulesModal = $("#rules-modal");
  var closeRules = $("#close-rules-modal");
  if (openRules && rulesModal) {
    openRules.addEventListener("click", function () {
      rulesModal.hidden = false;
      if (closeRules) closeRules.focus();
    });
    if (closeRules) {
      closeRules.addEventListener("click", function () {
        rulesModal.hidden = true;
        openRules.focus();
      });
    }
    rulesModal.addEventListener("click", function (ev) {
      if (ev.target === rulesModal) { rulesModal.hidden = true; openRules.focus(); }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !rulesModal.hidden) { rulesModal.hidden = true; openRules.focus(); }
    });
  }

  /* ---------- 9. Event Details: Post-Registration Receipt & Goblet Entry ---------- */
  if (page === "event") {
    var rc = null;
    try { rc = JSON.parse(sessionStorage.getItem("hw_receipt")); } catch (e) {}
    if (rc) {
      var rPanel = $("#receipt-panel");
      if (rPanel) {
        rPanel.hidden = false;
        var refEl = $("#receipt-ref");
        if (refEl) refEl.textContent = rc.reference;
        var demoEl = $("#receipt-demo");
        if (demoEl && rc.demo) {
          demoEl.hidden = false;
          $("h3", rPanel).textContent = "Demo entry saved";
          var message = refEl.parentNode;
          message.replaceChildren("Demo reference ID: ", refEl);
        }
      }
      try {
        if (sessionStorage.getItem("hw_anim") === "1") {
          sessionStorage.removeItem("hw_anim");
          if (rPanel) rPanel.dataset.autoplay = "true";
        }
      } catch (e) { /* The receipt remains accessible without autoplay. */ }
    }
  }

  /* ---------- 10. About Contact Form (mailto fallback, honest delivery) ---------- */
  var cForm = $("#contact-form");
  if (cForm) {
    cForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fd = new FormData(cForm);
      var subj = encodeURIComponent("[Hackwarts] " + fd.get("topic") + " — " + fd.get("name"));
      var body = encodeURIComponent(fd.get("message") + "\n\nFrom: " + fd.get("name") + " (" + fd.get("email") + ")");
      window.location.href = "mailto:" + C.EMAIL + "?subject=" + subj + "&body=" + body;
      var st = $("#contact-status");
      if (st) st.textContent = "Your email client should open. If it doesn't, write directly to " + C.EMAIL + ".";
    });
  }

  /* ---------- 11. Registration: Sealed Envelope + 3-Step Form ---------- */
  var regForm = $("#reg-form");
  if (regForm) {
    var formWrap = $("#reg-form-wrap");
    var steps = $$(".reg-step", regForm);
    var chips = $$(".progress-chips li");
    var errBox = $("#reg-errors");
    var subBtn = $("#reg-submit");
    var cur = 0;

    if (!C.REG_OPEN) {
      var progress = $(".progress-chips");
      if (progress) progress.hidden = true;
      if (formWrap) {
        formWrap.hidden = false;
        formWrap.innerHTML = '<h3>Registration Closed</h3><p>Entries are currently closed. Visit <a href="event.html" style="color:var(--burgundy);text-decoration:underline;">Event Details</a> or email ' + C.EMAIL + '.</p>';
      }
    } else {
      if (fxOn && !reduced) formWrap.classList.add("invitation-opening");

      // Populate Team Size (3-5 from config) & Tracks
      var sizeSel = $("#team-size");
      if (sizeSel) {
        sizeSel.innerHTML = "";
        for (var s = (C.MIN_TEAM || 3); s <= (C.MAX_TEAM || 5); s++) {
          var opt = document.createElement("option");
          opt.value = String(s);
          opt.textContent = s + " Members";
          sizeSel.appendChild(opt);
        }
      }
      var trackOptions = $("#track-options");
      if (trackOptions && C.TRACKS) {
        C.TRACKS.forEach(function (track, index) {
          var label = document.createElement("label");
          var radio = document.createElement("input");
          radio.type = "radio";
          radio.name = "track";
          radio.value = track.name;
          radio.required = true;
          radio.checked = index === 0;
          var banner = document.createElement("img");
          banner.src = "assets/img/banner-" + track.id + ".webp";
          banner.alt = "";
          var title = document.createElement("strong");
          title.textContent = track.name;
          var description = document.createElement("span");
          description.textContent = track.desc;
          label.append(radio, banner, title, description);
          trackOptions.appendChild(label);
        });
      }

      var memBox = $("#team-members-box");
      function renderMembers() {
        if (!memBox || !sizeSel) return;
        var count = parseInt(sizeSel.value, 10) || 3;
        var members = new FormData(regForm);
        memBox.replaceChildren();
        for (var m = 2; m <= count; m++) {
          memBox.insertAdjacentHTML("beforeend",
            '<div class="form-grid" style="margin-top:10px;">' +
              '<div class="field"><label for="m' + m + 'n">Member ' + m + ' Full Name *</label><input id="m' + m + 'n" name="m' + m + 'n" required></div>' +
              '<div class="field"><label for="m' + m + 'e">Member ' + m + ' Email *</label><input id="m' + m + 'e" name="m' + m + 'e" type="email" required></div>' +
            '</div>');
        }
        $$("input", memBox).forEach(function (input) {
          input.value = members.get(input.name) || "";
        });
      }
      if (sizeSel) { sizeSel.addEventListener("change", renderMembers); renderMembers(); }

      function showStep(n, moveFocus) {
        cur = n;
        steps.forEach(function (st, idx) { st.hidden = idx !== n; });
        chips.forEach(function (ch, idx) {
          if (idx === n) ch.setAttribute("aria-current", "step");
          else ch.removeAttribute("aria-current");
        });
        if (errBox) errBox.hidden = true;
        if (n === 2) buildReview();
        if (moveFocus) {
          var legend = $("legend", steps[n]);
          legend.tabIndex = -1;
          legend.focus();
        }
      }

      function validateStep(n) {
        var bad = [];
        $$("input,select,textarea", steps[n]).forEach(function (el) {
          var prev = el.parentNode.querySelector(".field-err");
          if (prev) prev.remove();
          el.removeAttribute("aria-invalid");
          if (!el.checkValidity()) {
            el.setAttribute("aria-invalid", "true");
            var msg = document.createElement("span");
            msg.className = "field-err";
            msg.textContent = el.validationMessage;
            el.parentNode.appendChild(msg);
            bad.push(el);
          }
        });
        if (bad.length && errBox) {
          errBox.hidden = false;
          errBox.innerHTML = "<strong>Please fix " + bad.length + " required field" + (bad.length > 1 ? "s" : "") + " before continuing.</strong>";
          bad[0].focus();
        }
        return bad.length === 0;
      }

      function collectData() {
        var fd = new FormData(regForm), obj = {};
        fd.forEach(function (v, k) { obj[k] = v; });
        return obj;
      }

      function buildReview() {
        var d = collectData();
        var dl = $("#review-list");
        if (!dl) return;
        var rows = [
          ["Leader Name", d.name],
          ["Email", d.email],
          ["College", d.college],
          ["Course & Year", d.course + " — Year " + d.year],
          ["Team Name", d.team + " (" + d.size + " members)"],
          ["Preferred House / Track", d.track]
        ];
        for (var m = 2; m <= parseInt(d.size, 10); m++) {
          rows.push(["Member " + m, (d["m" + m + "n"] || "") + " (" + (d["m" + m + "e"] || "") + ")"]);
        }
        dl.replaceChildren();
        rows.forEach(function (row) {
          var term = document.createElement("dt");
          var value = document.createElement("dd");
          term.textContent = row[0];
          value.textContent = row[1];
          dl.append(term, value);
        });
      }

      $$("[data-next]", regForm).forEach(function (b) {
        b.addEventListener("click", function () { if (validateStep(cur)) showStep(cur + 1, true); });
      });
      $$("[data-back]", regForm).forEach(function (b) {
        b.addEventListener("click", function () { showStep(cur - 1, true); });
      });
      showStep(0);

      var clientToken = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
      var submitted = false;
      regForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (submitted || cur !== 2 || !validateStep(2)) return;
        submitted = true;
        chips[2].removeAttribute("aria-current");
        chips[3].setAttribute("aria-current", "step");
        subBtn.disabled = true;
        subBtn.textContent = "Submitting Entry to the Goblet...";
        var payload = collectData();
        payload.clientToken = clientToken;
        function finish(res) {
          sessionStorage.setItem("hw_receipt", JSON.stringify({ reference: res.reference, demo: res.demo, team: payload.team, track: payload.track }));
          sessionStorage.setItem("hw_anim", "1");
          window.location.href = "event.html";
        }
        function fail(err) {
          submitted = false;
          chips[3].removeAttribute("aria-current");
          chips[2].setAttribute("aria-current", "step");
          subBtn.disabled = false;
          subBtn.textContent = "Submit Entry to the Goblet";
          if (errBox) {
            errBox.hidden = false;
            errBox.textContent = "Submission failed (" + (err && err.message ? err.message : "network error") + "). Please try again or email " + C.EMAIL + ".";
          }
        }
        if (C.API_URL && window.fetch) {
          fetch(C.API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          }).then(function (r) {
            if (!r.ok) throw new Error("Server returned " + r.status);
            return r.json();
          }).then(function (j) {
            finish({ reference: j.reference, demo: false });
          }).catch(fail);
        } else {
          setTimeout(function () {
            var ref = "HW-" + Math.random().toString(36).slice(2, 8).toUpperCase();
            var list = JSON.parse(ls("hw_demo_entries") || "[]");
            list.push({ reference: ref, at: new Date().toISOString(), data: payload });
            ls("hw_demo_entries", JSON.stringify(list));
            finish({ reference: ref, demo: true });
          }, 550);
        }
      });
    }
  }

  /* ---------- 12. 3D Depth Engine: Card Tilt, Parallax & Volumetric Particle Field ---------- */
  (function init3DEngine() {
    if (reduced) return;

    var tiltSelectors = [
      ".feature-card", ".stat-card", ".portrait-card",
      ".countdown-frame", ".col-tracks", ".col-faq", ".col-egg",
      "#stages", "#rules", "#prizes", "#sponsors", ".reg-side .dark-panel"
    ];
    var tiltCards = $$(tiltSelectors.join(","));

    function resetCard(card) {
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--tz", "0px");
    }

    if (fine) {
      tiltCards.forEach(function (card) {
        card.classList.add("tilt-3d");
        if (!card.querySelector(":scope > .hw-glare")) {
          var glare = document.createElement("span");
          glare.className = "hw-glare";
          glare.setAttribute("aria-hidden", "true");
          card.appendChild(glare);
        }

        card.addEventListener("pointermove", function (ev) {
          if (!fxOn || reduced) return;
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var nx = (ev.clientX - rect.left) / rect.width - 0.5;
          var ny = (ev.clientY - rect.top) / rect.height - 0.5;
          var maxDeg = rect.width > 520 ? 3.5 : 7.5;
          card.classList.add("is-tilting");
          card.style.setProperty("--rx", (-ny * maxDeg * 2).toFixed(2) + "deg");
          card.style.setProperty("--ry", (nx * maxDeg * 2).toFixed(2) + "deg");
          card.style.setProperty("--tz", rect.width > 520 ? "6px" : "12px");
          card.style.setProperty("--mx", ((nx + 0.5) * 100).toFixed(1) + "%");
          card.style.setProperty("--my", ((ny + 0.5) * 100).toFixed(1) + "%");
        });

        card.addEventListener("pointerleave", function () {
          resetCard(card);
        });
      });
    }

    /* Multi-plane 3D Background Parallax + Hero Goblet Depth */
    var heroCenter = $(".hero-center");
    var homeHeroInner = $(".home-hero-inner");
    var targetX = 0, targetY = 0, curX = 0, curY = 0;

    if (fine) {
      window.addEventListener("pointermove", function (ev) {
        targetX = (ev.clientX / (window.innerWidth || 1) - 0.5) * 2;
        targetY = (ev.clientY / (window.innerHeight || 1) - 0.5) * 2;
      }, { passive: true });
      window.addEventListener("pointerleave", function () {
        targetX = 0;
        targetY = 0;
      });
    }

    /* 3D Volumetric Particle Starfield & Rotating Arcane Astrolabe Canvas */
    var canvas = $("#magic-3d-canvas");
    var ctx = canvas ? canvas.getContext("2d") : null;
    var cw = 0, ch = 0, dpr = 1;
    var particles = [];
    var pCount = window.innerWidth <= 640 ? 28 : 68;

    function seedParticles() {
      particles = [];
      for (var i = 0; i < pCount; i++) {
        particles.push({
          x: (Math.random() - 0.5) * 2.2,
          y: (Math.random() - 0.5) * 2.2,
          z: 0.2 + Math.random() * 1.4,
          vz: 0.0018 + Math.random() * 0.0024,
          size: 1.2 + Math.random() * 2.1,
          blue: i % 3 === 0
        });
      }
    }

    function resizeCanvas() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth || 1280;
      ch = window.innerHeight || 720;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (canvas && ctx) {
      resizeCanvas();
      seedParticles();
      window.addEventListener("resize", resizeCanvas);
    }

    function draw3DScene(time, active) {
      if (!ctx || !cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);

      var cx = cw * 0.5 + curX * 26;
      var cy = ch * 0.45 + curY * 18;
      var fov = Math.min(cw, ch) * 0.72;
      var scrollShift = (window.scrollY || 0) * 0.00045;

      // Subtle 3D projected arcane astrolabe rings behind the hero
      if (window.scrollY < ch * 1.1) {
        var ringY = ch * 0.34 - (window.scrollY || 0) * 0.28;
        var tiltX = 0.62 + curY * 0.14;
        var yaw = curX * 0.25;
        var radii = [Math.min(cw, ch) * 0.26, Math.min(cw, ch) * 0.34];
        radii.forEach(function (rad, idx) {
          var rot = time * (idx === 0 ? 0.00022 : -0.00016);
          ctx.save();
          ctx.translate(cw * 0.5 + curX * (idx === 0 ? 14 : 22), ringY + curY * 12);
          ctx.rotate(yaw * (idx === 0 ? 0.6 : -0.4));
          ctx.scale(1, tiltX);
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.strokeStyle = idx === 0 ? "rgba(118, 217, 245, 0.11)" : "rgba(201, 164, 92, 0.11)";
          ctx.lineWidth = idx === 0 ? 1.2 : 1;
          if (idx === 1) ctx.setLineDash([6, 12]);
          ctx.stroke();
          ctx.setLineDash([]);
          for (var n = 0; n < 8; n++) {
            var a = rot + (n * Math.PI) / 4;
            var rx = Math.cos(a) * rad;
            var ry = Math.sin(a) * rad;
            ctx.beginPath();
            ctx.arc(rx, ry, idx === 0 ? 2 : 1.6, 0, Math.PI * 2);
            ctx.fillStyle = idx === 0 ? "rgba(118, 217, 245, 0.35)" : "rgba(248, 227, 166, 0.32)";
            ctx.fill();
          }
          ctx.restore();
        });
      }

      // 3D Starfield / Arcane Particles
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (active) {
          p.z -= p.vz;
          if (p.z <= 0.12) {
            p.z = 1.55;
            p.x = (Math.random() - 0.5) * 2.2;
            p.y = (Math.random() - 0.5) * 2.2;
          }
        }
        var py = ((((p.y - scrollShift + 1.1) % 2.2) + 2.2) % 2.2) - 1.1;
        var scale = fov / (p.z * 700 + 220);
        var sx = cx + p.x * fov * scale;
        var sy = cy + py * fov * scale;
        if (sx < -20 || sx > cw + 20 || sy < -20 || sy > ch + 20) continue;

        var alpha = Math.max(0.08, Math.min(0.85, (1.6 - p.z) * 0.6));
        var r = Math.max(0.7, p.size * scale * 1.4);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = p.blue
          ? "rgba(118, 217, 245, " + alpha.toFixed(2) + ")"
          : "rgba(248, 227, 166, " + alpha.toFixed(2) + ")";
        ctx.fill();
      }
    }

    var rafId = null;
    function frame(time) {
      rafId = null;
      if (document.hidden) return;
      var active = fxOn && !reduced;

      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (active && fine) {
        if (heroCenter) {
          heroCenter.style.transform =
            "rotateX(" + (-curY * 4.5).toFixed(2) + "deg) rotateY(" + (curX * 5.5).toFixed(2) + "deg)";
        }
        if (homeHeroInner) {
          homeHeroInner.style.transform =
            "rotateX(" + (-curY * 2.2).toFixed(2) + "deg) rotateY(" + (curX * 2.8).toFixed(2) + "deg)";
        }
      }

      draw3DScene(time || 0, active);

      if (active) {
        rafId = requestAnimationFrame(frame);
      }
    }

    function startLoop() {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(frame);
      }
    }

    fxCallbacks.push(function (enabled) {
      if (!enabled) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        tiltCards.forEach(resetCard);
        if (heroCenter) heroCenter.style.transform = "";
        if (homeHeroInner) homeHeroInner.style.transform = "";
        draw3DScene(0, false);
      } else {
        startLoop();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && fxOn && !reduced) startLoop();
    });

    if (fxOn) startLoop();
    else draw3DScene(0, false);
  })();

  /* ---------- 14. Home Marauder's Map Step-by-Step Footprints Reveal ---------- */
  var mapBand = $("#home-map-band");
  if (page === "home" && mapBand) {
    var revealMap = function () { mapBand.classList.add("is-revealed"); };
    if (reduced || !("IntersectionObserver" in window)) {
      revealMap();
    } else {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0] && entries[0].isIntersecting) {
          revealMap();
          io.disconnect();
        }
      }, { threshold: 0.08 });
      io.observe(mapBand);
    }
  }

  /* ---------- 15. Self-Writing Enchanted Ink ---------- */
  (function initEnchantedInk() {
    var TARGET_SPECS = [
      { sel: '[data-page="home"] .home-hero .eyebrow', delayBase: 40 },
      { sel: '[data-page="home"] .home-hero-tagline', delayBase: 240, flourish: true },
      { sel: '[data-page="register"] .hero-section .eyebrow', delayBase: 40 },
      { sel: '[data-page="register"] .registration-intro', delayBase: 220 },
      { sel: '[data-page="register"] .invitation-sheet .letter-kicker', surface: "parchment", delayBase: 140 },
      { sel: '[data-page="register"] .invitation-sheet .invitation-heading', surface: "parchment", flourish: true, delayBase: 260 },
      { sel: '[data-page="event"] .hero-section .eyebrow', delayBase: 40 },
      { sel: '[data-page="event"] .hero-left .hero-tagline', delayBase: 220 },
      { sel: '[data-page="about"] .hero-section .eyebrow', delayBase: 40 },
      { sel: '[data-page="about"] .hero-section .hero-tagline', delayBase: 220 },
      { sel: '[data-page="about"] #contact-h', surface: "parchment", flourish: true, left: true },
      { sel: '[data-page="privacy"] .hero-section .eyebrow', delayBase: 40 },
      { sel: '[data-page="privacy"] h1.hero-title', flourish: true, delayBase: 180 },
      { sel: '.sec-title', flourish: true }
    ];

    var inkTargets = [];
    var sheenTargets = [];
    var inkTimers = [];
    var observer = null;

    function addSparkle(host, leftPct, topPct, delayMs, surface) {
      var t = setTimeout(function () {
        if (!fxOn || reduced || host.classList.contains("is-written")) return;
        var sp = document.createElement("span");
        sp.className = "ink-sparkle";
        sp.setAttribute("aria-hidden", "true");
        sp.style.left = leftPct + "%";
        sp.style.top = topPct + "%";
        var col = surface === "parchment" ? "#C9923B" : "#F8E3A6";
        sp.innerHTML = '<svg viewBox="0 0 12 12" width="7" height="7" aria-hidden="true"><path d="M6 0.5 L7.4 4.6 L11.5 6 L7.4 7.4 L6 11.5 L4.6 7.4 L0.5 6 L4.6 4.6 Z" fill="' + col + '"/></svg>';
        host.appendChild(sp);
        var rm = setTimeout(function () { sp.remove(); }, 950);
        inkTimers.push(rm);
      }, delayMs);
      inkTimers.push(t);
    }

    function splitInkWords(el, delayBase) {
      var wordIdx = 0;
      var nodes = [].slice.call(el.childNodes);
      var elementsToTag = [];
      nodes.forEach(function (node) {
        if (node.nodeType === 3) {
          var parts = node.nodeValue.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              var w = document.createElement("span");
              w.className = "ink-word";
              w.textContent = part;
              elementsToTag.push({ node: w, idx: wordIdx++ });
              frag.appendChild(w);
            }
          });
          el.replaceChild(frag, node);
        } else if (node.nodeType === 1 && node.classList && node.classList.contains("sec-diamond")) {
          elementsToTag.push({ node: node, idx: wordIdx++ });
        }
      });

      var count = Math.max(1, wordIdx);
      var stepMs = Math.min(125, Math.max(48, Math.round(920 / count)));
      var durMs = 520;
      elementsToTag.forEach(function (item) {
        item.node.style.setProperty("--ink-delay", (delayBase + item.idx * stepMs) + "ms");
        item.node.style.setProperty("--ink-dur", durMs + "ms");
      });
      return delayBase + (count - 1) * stepMs + durMs;
    }

    function createFlourishSvg() {
      var svgNS = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("class", "ink-flourish");
      svg.setAttribute("viewBox", "0 0 220 14");
      svg.setAttribute("aria-hidden", "true");
      var swash = document.createElementNS(svgNS, "path");
      swash.setAttribute("d", "M6 8 Q62 2 110 7 Q158 12 214 5");
      var gem = document.createElementNS(svgNS, "path");
      gem.setAttribute("d", "M106 7 L110 3.6 L114 7 L110 10.4 Z");
      svg.appendChild(swash);
      svg.appendChild(gem);
      return svg;
    }

    function prepareTarget(el, spec) {
      if (el.dataset.inkPrepared === "1") return;
      el.dataset.inkPrepared = "1";
      el.classList.add("ink-target", "ink-with-flourish", "ink-pending");
      if (spec.surface) el.setAttribute("data-ink-surface", spec.surface);
      if (spec.left) el.classList.add("ink-left");

      var delayBase = spec.delayBase || 0;
      var textEndMs = splitInkWords(el, delayBase);

      if (spec.flourish) {
        var flourishDelay = Math.max(delayBase + 160, Math.round(textEndMs * 0.66));
        el.style.setProperty("--ink-flourish-delay", flourishDelay + "ms");
        el.appendChild(createFlourishSvg());
        textEndMs = Math.max(textEndMs, flourishDelay + 760);
      }

      el._inkTotalMs = textEndMs;
      el._inkSurface = spec.surface || "dark";
      el._inkFlourish = !!spec.flourish;
      inkTargets.push(el);
    }

    function finishElement(el) {
      el.classList.remove("ink-pending", "is-writing");
      el.classList.add("is-written");
      el.dataset.inkDone = "1";
      $$(".ink-sparkle", el).forEach(function (sp) { sp.remove(); });
    }

    function startElement(el) {
      if (el.dataset.inkDone === "1") return;
      el.dataset.inkDone = "1";
      if (!fxOn || reduced) {
        finishElement(el);
        return;
      }
      el.classList.remove("ink-pending");
      el.classList.add("is-writing");

      var total = el._inkTotalMs || 900;
      var surf = el._inkSurface || "dark";
      var sparkCount = el._inkFlourish ? 4 : 3;
      for (var i = 0; i < sparkCount; i++) {
        var frac = (i + 0.5) / sparkCount;
        var leftPct = Math.round(14 + frac * 74);
        var topPct = i % 2 === 0 ? 18 : 78;
        addSparkle(el, leftPct, topPct, Math.round(total * frac * 0.78), surf);
      }

      var doneTimer = setTimeout(function () { finishElement(el); }, total + 90);
      inkTimers.push(doneTimer);
    }

    function finishAll() {
      if (observer) { observer.disconnect(); observer = null; }
      while (inkTimers.length) clearTimeout(inkTimers.pop());
      inkTargets.forEach(finishElement);
      sheenTargets.forEach(function (el) { el.classList.remove("is-sheening"); });
    }

    if (!fxOn || reduced) return;

    TARGET_SPECS.forEach(function (spec) {
      $$(spec.sel).forEach(function (el) { prepareTarget(el, spec); });
    });

    $$(".home-wordmark, .illustrated-title").forEach(function (el) {
      el.classList.add("ink-sheen-title");
      sheenTargets.push(el);
    });

    if (!("IntersectionObserver" in window)) {
      inkTargets.forEach(startElement);
      sheenTargets.forEach(function (el) { el.classList.add("is-sheening"); });
    } else {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          observer.unobserve(target);
          if (target.classList.contains("ink-sheen-title")) {
            if (target.dataset.inkSheenDone !== "1") {
              target.dataset.inkSheenDone = "1";
              target.classList.add("is-sheening");
            }
          } else {
            startElement(target);
          }
        });
      }, { threshold: 0.08 });

      inkTargets.forEach(function (el) { observer.observe(el); });
      sheenTargets.forEach(function (el) { observer.observe(el); });
    }

    fxCallbacks.push(function (enabled) {
      if (!enabled) finishAll();
    });
  })();

  /* ---------- 16. Event Page Animated Map Timeline ---------- */
  (function initEventJourneyTimeline() {
    if (page !== "event") return;
    var wrap = $(".journey-wrap");
    var nodesBox = $(".journey-nodes", wrap);
    var nodes = $$(".j-node", nodesBox);
    if (!wrap || !nodesBox || nodes.length < 2) return;

    var SVG_NS = "http://www.w3.org/2000/svg";
    var svg = null, trackPath = null, glowPath = null, inkPath = null, headDot = null, gradEl = null;
    var totalLen = 0;
    var inView = false;
    var targetProgress = 0;
    var displayProgress = 0;
    var focusedIdx = -1;
    var rafId = null;
    var resizeRafId = null;
    var io = null;

    function clamp01(v) {
      return v < 0 ? 0 : (v > 1 ? 1 : v);
    }

    function svgNode(tag, attrs) {
      var el = document.createElementNS(SVG_NS, tag);
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, String(attrs[k]));
      }
      return el;
    }

    function ensureSvg() {
      if (svg) return;
      svg = svgNode("svg", { class: "journey-route-svg", "aria-hidden": "true" });
      var defs = svgNode("defs", {});
      gradEl = svgNode("linearGradient", { id: "journeyRouteGrad", x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
      [
        { o: "0%", c: "#7C4D1B" },
        { o: "48%", c: "#C9A45C" },
        { o: "62%", c: "#4BA9E8" },
        { o: "76%", c: "#C9A45C" },
        { o: "100%", c: "#8B5A24" }
      ].forEach(function (st) {
        gradEl.appendChild(svgNode("stop", { offset: st.o, "stop-color": st.c }));
      });
      defs.appendChild(gradEl);
      trackPath = svgNode("path", { class: "journey-route-track" });
      glowPath = svgNode("path", { class: "journey-route-glow" });
      inkPath = svgNode("path", { class: "journey-route-ink", stroke: "url(#journeyRouteGrad)" });
      headDot = svgNode("circle", { class: "journey-route-head", r: "3.6", cx: "-20", cy: "-20" });
      svg.appendChild(defs);
      svg.appendChild(trackPath);
      svg.appendChild(glowPath);
      svg.appendChild(inkPath);
      svg.appendChild(headDot);
      nodesBox.insertBefore(svg, nodesBox.firstChild);
    }

    function buildRoutePath() {
      if (!svg) return;
      var boxRect = nodesBox.getBoundingClientRect();
      if (!boxRect.width || !boxRect.height) return;
      var pts = [];
      for (var i = 0; i < nodes.length; i++) {
        var ico = nodes[i].querySelector(".j-icon") || nodes[i];
        var r = ico.getBoundingClientRect();
        pts.push({
          x: (r.left - boxRect.left) + r.width * 0.5,
          y: (r.top - boxRect.top) + r.height * 0.5
        });
      }
      var horizontal = Math.abs(pts[pts.length - 1].x - pts[0].x) >= Math.abs(pts[pts.length - 1].y - pts[0].y);
      if (gradEl) {
        gradEl.setAttribute("x2", horizontal ? "100%" : "0%");
        gradEl.setAttribute("y2", horizontal ? "0%" : "100%");
      }
      svg.setAttribute("viewBox", "0 0 " + Math.round(boxRect.width) + " " + Math.round(boxRect.height));

      var d = ["M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1)];
      var approxLen = 0;
      for (var j = 1; j < pts.length; j++) {
        var a = pts[j - 1], b = pts[j];
        var dx = b.x - a.x, dy = b.y - a.y;
        approxLen += Math.hypot(dx, dy);
        var sign = j % 2 === 1 ? -1 : 1;
        if (horizontal) {
          var arc = sign * Math.min(9, Math.max(5, Math.abs(dx) * 0.08));
          d.push(
            "C" + (a.x + dx * 0.34).toFixed(1) + " " + (a.y + arc).toFixed(1) +
            " " + (a.x + dx * 0.66).toFixed(1) + " " + (b.y + arc).toFixed(1) +
            " " + b.x.toFixed(1) + " " + b.y.toFixed(1)
          );
        } else {
          var wave = sign * 5;
          d.push(
            "C" + (a.x + wave).toFixed(1) + " " + (a.y + dy * 0.34).toFixed(1) +
            " " + (b.x + wave).toFixed(1) + " " + (a.y + dy * 0.66).toFixed(1) +
            " " + b.x.toFixed(1) + " " + b.y.toFixed(1)
          );
        }
      }
      var dStr = d.join(" ");
      trackPath.setAttribute("d", dStr);
      glowPath.setAttribute("d", dStr);
      inkPath.setAttribute("d", dStr);

      totalLen = typeof inkPath.getTotalLength === "function" ? inkPath.getTotalLength() : approxLen;
      if (!totalLen || isNaN(totalLen)) totalLen = approxLen || 1;
      inkPath.setAttribute("stroke-dasharray", totalLen.toFixed(1));
      glowPath.setAttribute("stroke-dasharray", totalLen.toFixed(1));
      renderProgress(displayProgress);
    }

    function computeScrollProgress() {
      var rect = nodesBox.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var startTop = vh * 0.86;
      var endTop = vh * 0.56 - rect.height;
      var denom = Math.max(80, startTop - endTop);
      var p = clamp01((startTop - rect.top) / denom);
      if (focusedIdx >= 0) {
        p = Math.max(p, focusedIdx / (nodes.length - 1));
      }
      return p;
    }

    function renderProgress(p) {
      if (!inkPath || !glowPath) return;
      var clamped = clamp01(p);
      var offset = (totalLen * (1 - clamped)).toFixed(1);
      inkPath.setAttribute("stroke-dashoffset", offset);
      glowPath.setAttribute("stroke-dashoffset", offset);

      if (headDot && typeof inkPath.getPointAtLength === "function") {
        var showHead = clamped > 0.015 && clamped < 0.995;
        headDot.classList.toggle("is-visible", showHead);
        if (showHead) {
          var pt = inkPath.getPointAtLength(totalLen * clamped);
          headDot.setAttribute("cx", pt.x.toFixed(1));
          headDot.setAttribute("cy", pt.y.toFixed(1));
        }
      }

      var n = nodes.length;
      var activeIdx = -1;
      if (focusedIdx >= 0) {
        activeIdx = focusedIdx;
      } else if (clamped > 0.02) {
        var bestDist = Infinity;
        for (var i = 0; i < n; i++) {
          var nf = i / (n - 1);
          if (clamped >= nf - 0.04) {
            var d = Math.abs(clamped - nf);
            if (d <= bestDist) { bestDist = d; activeIdx = i; }
          }
        }
      }
      for (var k = 0; k < n; k++) {
        var reached = clamped >= (k / (n - 1)) - 0.04 || (focusedIdx >= 0 && k <= focusedIdx);
        nodes[k].classList.toggle("is-reached", reached);
        nodes[k].classList.toggle("is-active", k === activeIdx);
      }
    }

    function tick() {
      rafId = null;
      if (!fxOn || reduced || document.hidden || !inView) return;
      var diff = targetProgress - displayProgress;
      if (Math.abs(diff) <= 0.0025) {
        displayProgress = targetProgress;
        renderProgress(displayProgress);
        return;
      }
      displayProgress += diff * 0.16;
      renderProgress(displayProgress);
      rafId = requestAnimationFrame(tick);
    }

    function syncProgress(immediate) {
      if (!fxOn || reduced || !inView) return;
      targetProgress = computeScrollProgress();
      if (immediate) {
        displayProgress = targetProgress;
        renderProgress(displayProgress);
      } else if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function disableAnimatedRoute() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (resizeRafId) { cancelAnimationFrame(resizeRafId); resizeRafId = null; }
      wrap.classList.remove("has-animated-route");
      if (svg) { svg.remove(); svg = null; }
      nodes.forEach(function (n) { n.classList.remove("is-reached", "is-active"); });
    }

    function enableAnimatedRoute() {
      if (!fxOn || reduced) return;
      ensureSvg();
      wrap.classList.add("has-animated-route");
      buildRoutePath();
      if (inView) syncProgress(true);
    }

    nodes.forEach(function (node, idx) {
      node.addEventListener("focusin", function () {
        focusedIdx = idx;
        if (fxOn && !reduced) {
          inView = true;
          syncProgress(false);
        } else {
          nodes.forEach(function (n, k) { n.classList.toggle("is-active", k === idx); });
        }
      });
      node.addEventListener("focusout", function (ev) {
        if (ev.relatedTarget && nodesBox.contains(ev.relatedTarget)) return;
        focusedIdx = -1;
        if (fxOn && !reduced) syncProgress(false);
        else nodes.forEach(function (n) { n.classList.remove("is-active"); });
      });
    });

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entries) {
        inView = !!(entries[0] && entries[0].isIntersecting);
        if (inView && fxOn && !reduced) {
          buildRoutePath();
          syncProgress(false);
        } else if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }, { rootMargin: "120px 0px", threshold: 0.01 });
      io.observe(wrap);
    } else {
      inView = true;
    }

    window.addEventListener("scroll", function () {
      if (inView && fxOn && !reduced) syncProgress(false);
    }, { passive: true });

    window.addEventListener("resize", function () {
      if (!fxOn || reduced || !svg) return;
      if (!resizeRafId) {
        resizeRafId = requestAnimationFrame(function () {
          resizeRafId = null;
          buildRoutePath();
          if (inView) syncProgress(true);
        });
      }
    }, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (fxOn && !reduced && svg) buildRoutePath();
      });
    }

    fxCallbacks.push(function (enabled) {
      if (!enabled) disableAnimatedRoute();
      else enableAnimatedRoute();
    });

    if (fxOn && !reduced) enableAnimatedRoute();
  })();
})();
