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
    ["event.html", "event", "Event Details"],
    ["legends.html", "legends", "Hall of Legends"],
    ["register.html", "register", "Registration"],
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
  function addMediaListener(mq, fn) {
    if (!mq || !fn) return;
    if (typeof mq.addEventListener === "function") mq.addEventListener("change", fn);
    else if (typeof mq.addListener === "function") mq.addListener(fn);
  }
  function matchMq(q) {
    if (!window.matchMedia) return null;
    try { return window.matchMedia(q); } catch (e) { return null; }
  }
  var primaryFineMq = matchMq("(hover: hover) and (pointer: fine)");
  var anyFineMq = matchMq("(any-pointer: fine)");
  var anyHoverMq = matchMq("(any-hover: hover)");
  var finePointerDetected = false;
  function detectFineInput() {
    if (finePointerDetected) return true;
    if (anyFineMq && anyFineMq.matches) return true;
    if (primaryFineMq && primaryFineMq.matches) return true;
    if (anyHoverMq && anyHoverMq.matches) return true;
    return false;
  }

  function scenesEnabled() {
    return ls("hw_fx") !== "off";
  }
  var fxOn = scenesEnabled();
  var fine = detectFineInput();

  var fxCallbacks = [];
  function applyFx() {
    fine = detectFineInput();
    document.body.classList.toggle("scene-motion", fxOn);
    document.body.classList.toggle("magic", fxOn && !reduced);
    document.body.classList.toggle("cursor-on", fxOn && !!fine);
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
  addMediaListener(motionPreference, function () {
    reduced = motionPreference.matches;
    syncEffects();
  });
  function onCapabilityChange() {
    if (!detectFineInput()) finePointerDetected = false;
    applyFx();
  }
  addMediaListener(primaryFineMq, onCapabilityChange);
  addMediaListener(anyFineMq, onCapabilityChange);
  addMediaListener(anyHoverMq, onCapabilityChange);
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
  var cursorControllerInitialized = false;

  function syncCursorClasses() {
    fine = detectFineInput();
    var cursorAllowed = fxOn && !!fine;
    var pointerVisible = cursorAllowed && wandAssetReady && wandX !== null && wandY !== null &&
      !!wand && !wand.classList.contains("is-idle") && !wand.classList.contains("is-native");
    document.body.classList.toggle("cursor-on", cursorAllowed);
    document.body.classList.toggle("fine", !!fine);
    document.body.classList.toggle("wand-ready", wandAssetReady && cursorAllowed);
    document.body.classList.toggle("quill-ready", quillAssetReady && cursorAllowed);
    document.body.classList.toggle("cursor-visible", pointerVisible);
    if (!cursorAllowed || !wandAssetReady) {
      document.body.classList.remove("quill-active", "cursor-visible");
    }
  }
  function bindCursorAsset(imgEl, onReady) {
    if (!imgEl) { onReady(false); return; }
    imgEl.addEventListener("load", function () { onReady(imgEl.naturalWidth > 0); });
    imgEl.addEventListener("error", function () { onReady(false); });
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady(true);
  }
  bindCursorAsset(wandImg, function (ok) { wandAssetReady = ok; syncCursorClasses(); });
  bindCursorAsset(quillImg, function (ok) { quillAssetReady = ok; syncCursorClasses(); });
  fxCallbacks.push(function () {
    if (!fxOn || !detectFineInput()) {
      if (wand) {
        wand.classList.add("is-idle");
        wand.classList.remove("is-quill", "is-writing", "is-native", "hot");
      }
      if (wandLight) {
        wandLight.classList.add("is-idle");
        wandLight.classList.remove("is-quill", "is-hot", "is-casting");
      }
      document.body.classList.remove("quill-active", "cursor-visible");
    } else if (reduced) {
      if (wand) wand.classList.remove("is-writing", "is-clicking", "is-charging", "is-casting");
      if (wandLight) wandLight.classList.add("is-idle");
    }
    syncCursorClasses();
  });

  if (!cursorControllerInitialized) {
    cursorControllerInitialized = true;
    var lx = null, ly = null, acc = 0, leftFoot = true, marks = [], busy = false, pending = null;
    var lastSparkAt = 0, lastPointerDownAt = 0, lastPointerMoveAt = 0, lastTouchInputAt = 0;
    var footSvg = '<svg viewBox="0 0 10 18"><ellipse cx="5" cy="6" rx="4" ry="5.8"/><ellipse cx="5" cy="15" rx="2.8" ry="2.5"/></svg>';
    var HOT_SEL = "a,button,summary,[role='button'],[role='link'],label,.seal-trigger,.faq-btn,input[type='radio'],input[type='checkbox'],input[type='submit'],input[type='button'],.legend-trigger";
    var NATIVE_SEL = "input:not([type='radio']):not([type='checkbox']):not([type='submit']):not([type='button']),textarea,select,[contenteditable='true']";
    var WRITING_SEL = "input:not([type='radio']):not([type='checkbox']):not([type='submit']):not([type='button']),textarea,[contenteditable='true']";
    var QUILL_ZONE_SEL = "[data-cursor-zone='quill']";

    function resetCursorState() {
      lx = null;
      wandX = null;
      wandY = null;
      document.body.classList.remove("quill-active", "cursor-visible");
      if (wand) wand.classList.add("is-idle");
      if (wand) wand.classList.remove("is-quill", "is-writing", "is-native", "hot");
      if (wandLight) wandLight.classList.add("is-idle");
      if (wandLight) wandLight.classList.remove("is-quill", "is-hot");
    }

    function moveWandTo(x, y) {
      wandX = x;
      wandY = y;
      if (!wand || !wandAssetReady || !fxOn || !detectFineInput()) return;
      var pos = "translate3d(" + x + "px," + y + "px,0)";
      wand.style.transform = pos;
      wand.classList.remove("is-idle");
      if (wandLight && !reduced) {
        wandLight.style.transform = pos;
        wandLight.classList.remove("is-idle");
      } else if (wandLight) {
        wandLight.classList.add("is-idle");
      }
      syncCursorClasses();
    }

    function emitCursorSparkles(cx, cy, golden) {
      if (!document.body.classList.contains("magic") || !wandAssetReady || !detectFineInput()) return;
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

    function handleMouseInput(ev) {
      if (!finePointerDetected) {
        finePointerDetected = true;
        applyFx();
      }
      moveWandTo(ev.clientX, ev.clientY);
      pending = ev;
      if (!busy) { busy = true; requestAnimationFrame(renderPointer); }
    }

    window.addEventListener("touchstart", function () {
      lastTouchInputAt = performance.now();
      resetCursorState();
    }, { passive: true });
    window.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType === "touch") {
        lastTouchInputAt = performance.now();
        resetCursorState();
        return;
      }
      lastPointerDownAt = performance.now();
      if (!finePointerDetected) {
        finePointerDetected = true;
        applyFx();
      }
    }, { passive: true });
    window.addEventListener("pointermove", function (ev) {
      if (ev.pointerType === "touch") {
        lastTouchInputAt = performance.now();
        resetCursorState();
        return;
      }
      lastPointerMoveAt = performance.now();
      handleMouseInput(ev);
    }, { passive: true });
    window.addEventListener("mousemove", function (ev) {
      var now = performance.now();
      if (now - lastPointerMoveAt < 80 || now - lastTouchInputAt < 750) return;
      handleMouseInput(ev);
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetCursorState);
    window.addEventListener("blur", resetCursorState);
    window.addEventListener("pageshow", function (ev) {
      if (ev && ev.persisted) resetCursorState();
    });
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
      if (performance.now() - lastTouchInputAt < 750) return;
      if (ev.detail === 0 && ev.clientX === 0 && ev.clientY === 0) return;
      var t = ev.target && ev.target.nodeType === 3 ? ev.target.parentElement : ev.target;
      var inQuill = !!(quillAssetReady && t && t.closest && t.closest(QUILL_ZONE_SEL));
      emitCursorSparkles(ev.clientX, ev.clientY, inQuill);
    });
    document.addEventListener("focusin", function (ev) {
      var t = ev.target;
      if (!quillAssetReady || !t || !t.closest || !detectFineInput()) return;
      if (!t.closest(QUILL_ZONE_SEL) || !t.closest(WRITING_SEL)) return;
      if (wand && !reduced) wand.classList.add("is-writing");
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
      if (!ev || !wand || !fxOn || !detectFineInput() || !wandAssetReady) return;
      var t = ev.target && ev.target.nodeType === 3 ? ev.target.parentElement : ev.target;
      var inQuill = !!(quillAssetReady && t && t.closest && t.closest(QUILL_ZONE_SEL));
      var overField = !!(t && t.closest && t.closest(NATIVE_SEL));
      var overHot = !!(t && t.closest && t.closest(HOT_SEL));

      document.body.classList.toggle("quill-active", inQuill);
      wand.classList.toggle("is-quill", inQuill);
      if (wandLight && !reduced) wandLight.classList.toggle("is-quill", inQuill);
      if (inQuill) {
        wand.classList.remove("is-native");
        wand.classList.toggle("is-writing", !reduced && !!(t && t.closest && t.closest(WRITING_SEL)));
        wand.classList.toggle("hot", !reduced && overHot);
        if (wandLight && !reduced) wandLight.classList.toggle("is-hot", overHot);
      } else {
        wand.classList.remove("is-writing");
        wand.classList.toggle("is-native", overField);
        wand.classList.toggle("hot", !reduced && !overField && overHot);
        if (wandLight && !reduced) wandLight.classList.toggle("is-hot", !overField && overHot);
      }
      syncCursorClasses();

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
    if (rc && rc.reference) {
      var rPanel = $("#receipt-panel");
      var autoplay = false;
      try {
        if (sessionStorage.getItem("hw_anim") === "1") {
          sessionStorage.removeItem("hw_anim");
          autoplay = true;
        }
      } catch (e) { /* The receipt remains accessible without autoplay. */ }

      if (rPanel) {
        rPanel.hidden = false;
        if (autoplay) rPanel.dataset.autoplay = "true";
        var refEl = $("#receipt-ref");
        if (refEl) refEl.textContent = rc.reference;
        var demoEl = $("#receipt-demo");
        var headTitle = $("h3", rPanel);

        if (rc.demo) {
          if (demoEl) demoEl.hidden = false;
          if (headTitle) headTitle.textContent = "Demo entry saved";
          if (refEl && refEl.parentNode) {
            refEl.parentNode.replaceChildren(
              "Demo reference ID: ",
              refEl,
              ". Keep this ID for previewing; no registration was sent to a server."
            );
          }
        } else {
          rPanel.classList.add("has-owl-confirm");
          if (fxOn && !reduced && autoplay) rPanel.classList.add("owl-arriving");
          if (!rPanel.querySelector(".receipt-body")) {
            var bodyWrap = document.createElement("div");
            bodyWrap.className = "receipt-body";
            while (rPanel.firstChild) bodyWrap.appendChild(rPanel.firstChild);
            var owlBadge = document.createElement("div");
            owlBadge.className = "receipt-owl-badge";
            owlBadge.innerHTML = '<img src="assets/img/messenger.webp" width="92" height="103" alt="Owl carrying your sealed confirmation">';
            rPanel.appendChild(owlBadge);
            rPanel.appendChild(bodyWrap);
          }
          if (headTitle) headTitle.textContent = "Owl Post Confirmation — Entry Received";
          if (refEl && refEl.parentNode) {
            refEl.parentNode.replaceChildren(
              "Your registration has been confirmed by the Hackwarts backend. Reference ID: ",
              refEl,
              ". Save this ID for campus check-in and watch official updates for Round 1 shortlisting (7 Feb 2027, tentative)."
            );
          }
        }
      }
    }
  }

  /* ---------- 10. About Contact Form (Backend or Honest mailto Handoff) ---------- */
  var cForm = $("#contact-form");
  if (cForm) {
    var cBtn = $('button[type="submit"]', cForm);
    var cOwl = $("#contact .post-owl");
    var cStatus = $("#contact-status");
    var copyTimer = null;

    function renderContactStatus(kind, msgText, mailHref) {
      if (!cStatus) return;
      cStatus.className = kind ? "is-" + kind : "";
      cStatus.replaceChildren(document.createTextNode(msgText));
      if (mailHref) {
        cStatus.appendChild(document.createTextNode(" "));
        var link = document.createElement("a");
        link.className = "contact-fallback-link";
        link.href = mailHref;
        link.textContent = "Open email draft";
        cStatus.appendChild(link);
      }
      if (kind === "handoff" || kind === "error") {
        cStatus.appendChild(document.createTextNode(" "));
        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "contact-copy-btn";
        copyBtn.textContent = "Copy " + C.EMAIL;
        copyBtn.addEventListener("click", function () {
          function markCopied() {
            copyBtn.textContent = "Copied!";
            if (copyTimer) clearTimeout(copyTimer);
            copyTimer = setTimeout(function () { copyBtn.textContent = "Copy " + C.EMAIL; }, 1800);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(C.EMAIL).then(markCopied).catch(function () {
              copyBtn.textContent = C.EMAIL;
            });
          } else {
            copyBtn.textContent = C.EMAIL;
          }
        });
        cStatus.appendChild(copyBtn);
      }
    }

    function triggerOwlState(cls) {
      if (!cOwl || !fxOn || reduced) return;
      cOwl.classList.remove("is-delivering", "is-handoff");
      void cOwl.offsetWidth;
      cOwl.classList.add(cls);
    }

    var cSubmitting = false;
    cForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (cSubmitting) return;
      if (cForm.checkValidity && !cForm.checkValidity()) {
        if (cForm.reportValidity) cForm.reportValidity();
        return;
      }

      var fd = new FormData(cForm);
      var payload = {
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        topic: String(fd.get("topic") || "").trim(),
        message: String(fd.get("message") || "").trim()
      };
      var subj = encodeURIComponent("[Hackwarts] " + payload.topic + " — " + payload.name);
      var body = encodeURIComponent(payload.message + "\n\nFrom: " + payload.name + " (" + payload.email + ")");
      var mailtoUrl = "mailto:" + C.EMAIL + "?subject=" + subj + "&body=" + body;

      if (C.CONTACT_API_URL && window.fetch) {
        cSubmitting = true;
        cForm.setAttribute("aria-busy", "true");
        if (cBtn) { cBtn.disabled = true; cBtn.textContent = "Sending Owl Post..."; }
        renderContactStatus("pending", "Dispatching your message via Owl Post...");
        fetch(C.CONTACT_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }).then(function (r) {
          if (!r.ok) throw new Error("Server returned " + r.status);
          return r.json().catch(function () { return {}; });
        }).then(function () {
          cSubmitting = false;
          cForm.removeAttribute("aria-busy");
          if (cBtn) { cBtn.disabled = false; cBtn.textContent = "Send Owl Post"; }
          triggerOwlState("is-delivering");
          renderContactStatus("success", "Owl Post received! The Hackwarts team will reply to " + payload.email + ".");
          if (cForm.reset) cForm.reset();
        }).catch(function (err) {
          cSubmitting = false;
          cForm.removeAttribute("aria-busy");
          if (cBtn) { cBtn.disabled = false; cBtn.textContent = "Send Owl Post"; }
          renderContactStatus(
            "error",
            "Could not send directly (" + (err && err.message ? err.message : "network error") + "). Your email app can still send it:",
            mailtoUrl
          );
        });
      } else {
        cForm.setAttribute("aria-busy", "true");
        if (cBtn) { cBtn.disabled = true; cBtn.textContent = "Opening Email App..."; }
        renderContactStatus("pending", "Preparing your message for your email application...");
        var handoffFailed = false;
        try {
          window.location.href = mailtoUrl;
        } catch (err) {
          handoffFailed = true;
        }
        setTimeout(function () {
          cForm.removeAttribute("aria-busy");
          if (cBtn) { cBtn.disabled = false; cBtn.textContent = "Send Owl Post"; }
          if (handoffFailed) {
            renderContactStatus(
              "error",
              "Your browser could not open an email client automatically. Please email " + C.EMAIL + " directly:",
              mailtoUrl
            );
          } else {
            triggerOwlState("is-handoff");
            renderContactStatus(
              "handoff",
              "Your email application will handle sending this message to " + C.EMAIL + " (the website cannot confirm delivery automatically).",
              mailtoUrl
            );
          }
        }, 160);
      }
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
      var trackReveal = $("#track-reveal");
      var trackRevealImg = $("#track-reveal-img");
      var trackRevealName = $("#track-reveal-name");
      var trackRevealDesc = $("#track-reveal-desc");
      var trackRevealMeta = $("#track-reveal-meta");
      function updateTrackReveal(animate) {
        if (!trackOptions || !trackReveal || !C.TRACKS || !C.TRACKS.length) return;
        var checked = $('input[name="track"]:checked', trackOptions);
        var activeTrack = C.TRACKS[0];
        if (checked) {
          for (var ti = 0; ti < C.TRACKS.length; ti++) {
            if (C.TRACKS[ti].name === checked.value) { activeTrack = C.TRACKS[ti]; break; }
          }
        }
        trackReveal.hidden = false;
        trackReveal.setAttribute("data-house", activeTrack.house || "");
        if (trackRevealImg) {
          trackRevealImg.src = "assets/img/banner-" + activeTrack.id + ".webp";
          trackRevealImg.alt = activeTrack.name + " track banner";
        }
        if (trackRevealName) trackRevealName.textContent = activeTrack.name;
        if (trackRevealDesc) trackRevealDesc.textContent = activeTrack.desc;
        if (trackRevealMeta) {
          var metaParts = [];
          if (C.CORE_THEME) metaParts.push("Theme: " + C.CORE_THEME + (C.PREFERRED_DOMAIN ? " (" + C.PREFERRED_DOMAIN + " preferred)" : ""));
          if (C.TEAM_LABEL) metaParts.push(C.TEAM_LABEL);
          if (C.ELIGIBILITY) metaParts.push(C.ELIGIBILITY);
          if (C.ELIGIBILITY_SUB) metaParts.push(C.ELIGIBILITY_SUB);
          trackRevealMeta.textContent = metaParts.join(" • ");
        }
        trackReveal.classList.remove("is-unfurling");
        if (animate && fxOn && !reduced) {
          void trackReveal.offsetWidth;
          trackReveal.classList.add("is-unfurling");
        }
      }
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
        updateTrackReveal(false);
        trackOptions.addEventListener("change", function () {
          updateTrackReveal(true);
        });
        fxCallbacks.push(function () {
          if (trackReveal && (!fxOn || reduced)) trackReveal.classList.remove("is-unfurling");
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
        regForm.setAttribute("aria-busy", "true");
        chips[2].removeAttribute("aria-current");
        chips[3].setAttribute("aria-current", "step");
        subBtn.disabled = true;
        subBtn.textContent = "Submitting Entry to the Goblet...";
        var payload = collectData();
        payload.clientToken = clientToken;
        function finish(res) {
          regForm.removeAttribute("aria-busy");
          sessionStorage.setItem("hw_receipt", JSON.stringify({ reference: res.reference, demo: res.demo, team: payload.team, track: payload.track }));
          sessionStorage.setItem("hw_anim", "1");
          window.location.href = "event.html";
        }
        function fail(err) {
          submitted = false;
          regForm.removeAttribute("aria-busy");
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
            if (!j || !j.reference) throw new Error("Missing reference ID from server");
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
      { sel: '[data-page="legends"] .hero-section .eyebrow', delayBase: 40 },
      { sel: '[data-page="legends"] h1.hero-title', flourish: true, delayBase: 140 },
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

  /* ---------- 19. Gringotts Vault Prize Reveal (Event Page) ---------- */
  (function initPrizeVault() {
    if (page !== "event") return;
    var prizesCard = $("#prizes");
    var vaultBtn = $("#vault-toggle");
    var vaultContents = $("#vault-contents");
    if (!prizesCard || !vaultBtn || !vaultContents) return;

    var chest = $(".vault-chest", prizesCard);
    var isOpen = false;

    function setVaultState(open, animate) {
      isOpen = !!open;
      vaultBtn.setAttribute("aria-expanded", String(isOpen));
      vaultBtn.textContent = isOpen ? "Close Prize Vault" : "Open Prize Vault";
      vaultContents.hidden = !isOpen;
      prizesCard.classList.toggle("is-vault-open", isOpen);
      prizesCard.classList.toggle("vault-sealed", !isOpen);
      prizesCard.classList.remove("vault-opening");
      if (isOpen && animate && fxOn && !reduced) {
        void prizesCard.offsetWidth;
        prizesCard.classList.add("vault-opening");
      }
    }

    vaultBtn.hidden = false;
    setVaultState(false, false);

    vaultBtn.addEventListener("click", function () {
      setVaultState(!isOpen, true);
    });

    if (chest) {
      chest.addEventListener("click", function () {
        setVaultState(!isOpen, true);
      });
    }

    prizesCard.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && isOpen) {
        ev.stopPropagation();
        setVaultState(false, false);
        vaultBtn.focus();
      }
    });

    fxCallbacks.push(function () {
      if (!fxOn || reduced) prizesCard.classList.remove("vault-opening");
    });
  })();

  /* ---------- 20. Golden Egg Challenge Reveal (Event Page) ---------- */
  (function initGoldenEgg() {
    if (page !== "event") return;
    var eggCard = $("#golden-egg");
    var eggBtn = $("#egg-toggle");
    var eggClue = $("#egg-clue");
    var eggClueText = $("#egg-clue-text");
    if (!eggCard || !eggBtn || !eggClue) return;

    var eggSlot = $(".egg-slot", eggCard);
    var approved = C.GOLDEN_EGG_CHALLENGE;
    if (approved && eggClueText) {
      if (typeof approved === "string" && approved.trim()) {
        eggClueText.textContent = approved.trim();
      } else if (typeof approved === "object" && approved.brief) {
        eggClue.replaceChildren();
        if (approved.title) {
          var titleEl = document.createElement("strong");
          titleEl.className = "egg-clue-title";
          titleEl.textContent = String(approved.title);
          eggClue.appendChild(titleEl);
        }
        var briefEl = document.createElement("p");
        briefEl.id = "egg-clue-text";
        briefEl.textContent = String(approved.brief);
        eggClue.appendChild(briefEl);
      }
    }

    var isOpen = false;
    function setEggState(open, animate) {
      isOpen = !!open;
      eggBtn.setAttribute("aria-expanded", String(isOpen));
      eggBtn.textContent = isOpen ? "Close Golden Egg" : "Open Golden Egg";
      eggClue.hidden = !isOpen;
      eggCard.classList.toggle("is-egg-open", isOpen);
      eggCard.classList.toggle("egg-sealed", !isOpen);
      eggCard.classList.remove("egg-opening");
      if (isOpen && animate && fxOn && !reduced) {
        void eggCard.offsetWidth;
        eggCard.classList.add("egg-opening");
      }
    }

    eggBtn.hidden = false;
    setEggState(false, false);

    eggBtn.addEventListener("click", function () {
      setEggState(!isOpen, true);
    });

    if (eggSlot) {
      eggSlot.addEventListener("click", function () {
        setEggState(!isOpen, true);
      });
    }

    eggCard.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && isOpen) {
        ev.stopPropagation();
        setEggState(false, false);
        eggBtn.focus();
      }
    });

    fxCallbacks.push(function () {
      if (!fxOn || reduced) eggCard.classList.remove("egg-opening");
    });
  })();

  /* ---------- 21. Continuous Background Music ---------- */
  (function initBackgroundMusic() {
    if (window.__hwBgAudio) return;
    if (typeof window.Audio !== "function" && typeof document.createElement !== "function") return;

    var AUDIO_SRC = "assets/audio/hackwarts-theme.mp3";
    var STORE_KEY = "hw_bgm";
    var DEFAULT_VOLUME = 0.35;
    var UNLOCK_EVENTS = ["pointerdown", "touchstart", "keydown", "click"];

    var audio = typeof window.Audio === "function"
      ? new window.Audio(AUDIO_SRC)
      : document.createElement("audio");
    if (!audio) return;
    if (!audio.src) audio.src = AUDIO_SRC;

    window.__hwBgAudio = audio;
    audio.loop = true;
    audio.preload = "auto";
    if ("playsInline" in audio) audio.playsInline = true;
    try { audio.volume = DEFAULT_VOLUME; } catch (e) {}

    var pendingSeek = null;
    var playPending = false;
    var loadFailed = false;
    var unlockBound = false;
    var lastSavedAt = 0;

    function readSavedState() {
      try {
        var raw = sessionStorage.getItem(STORE_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed.time !== "number" || !isFinite(parsed.time) || parsed.time < 0) {
          return null;
        }
        return parsed;
      } catch (e) { return null; }
    }

    function saveState(force) {
      if (loadFailed) return;
      var now = Date.now();
      if (!force && now - lastSavedAt < 800) return;
      var cur = Number(audio.currentTime);
      if (!isFinite(cur) || cur < 0) return;
      if (pendingSeek !== null && cur < 0.2) return;
      lastSavedAt = now;
      try {
        sessionStorage.setItem(STORE_KEY, JSON.stringify({
          time: Number(cur.toFixed(2)),
          playing: !audio.paused
        }));
      } catch (e) {}
    }

    function applyPendingSeek() {
      if (pendingSeek === null) return false;
      var ready = typeof audio.readyState !== "number" || audio.readyState >= 1;
      if (!ready) return false;
      var target = pendingSeek;
      var dur = Number(audio.duration);
      if (isFinite(dur) && dur > 0.25) {
        target = target % dur;
        if (target >= dur - 0.15) target = 0;
      }
      try {
        audio.currentTime = target;
        pendingSeek = null;
        return true;
      } catch (e) {
        return false;
      }
    }

    function onUnlockEvent() {
      tryPlay();
    }

    function bindUnlockListeners() {
      if (unlockBound || loadFailed) return;
      unlockBound = true;
      UNLOCK_EVENTS.forEach(function (evName) {
        document.addEventListener(evName, onUnlockEvent, { capture: true, passive: true });
      });
    }

    function removeUnlockListeners() {
      if (!unlockBound) return;
      unlockBound = false;
      UNLOCK_EVENTS.forEach(function (evName) {
        document.removeEventListener(evName, onUnlockEvent, { capture: true });
      });
    }

    function tryPlay() {
      if (loadFailed || playPending) return;
      if (!audio.paused) {
        removeUnlockListeners();
        return;
      }
      applyPendingSeek();
      try {
        var res = audio.play();
        if (res && typeof res.then === "function") {
          playPending = true;
          res.then(function () {
            playPending = false;
            applyPendingSeek();
            removeUnlockListeners();
            saveState(true);
          }).catch(function () {
            playPending = false;
            if (!loadFailed) bindUnlockListeners();
          });
        } else {
          applyPendingSeek();
          if (!audio.paused) {
            removeUnlockListeners();
            saveState(true);
          } else {
            bindUnlockListeners();
          }
        }
      } catch (e) {
        playPending = false;
        if (!loadFailed) bindUnlockListeners();
      }
    }

    var saved = readSavedState();
    if (saved && saved.time > 0) {
      pendingSeek = saved.time;
      applyPendingSeek();
    }

    audio.addEventListener("loadedmetadata", applyPendingSeek);
    audio.addEventListener("canplay", applyPendingSeek);
    audio.addEventListener("timeupdate", function () {
      if (!audio.paused) saveState(false);
    });
    audio.addEventListener("ended", function () {
      if (loadFailed) return;
      if (!audio.loop) audio.loop = true;
      try { audio.currentTime = 0; } catch (e) {}
      tryPlay();
    });
    audio.addEventListener("error", function () {
      loadFailed = true;
      playPending = false;
      removeUnlockListeners();
    });

    window.addEventListener("pagehide", function () { saveState(true); });
    window.addEventListener("beforeunload", function () { saveState(true); });
    window.addEventListener("pageshow", function (ev) {
      if (ev.persisted && !loadFailed) {
        var fresh = readSavedState();
        if (fresh && fresh.time > 0) {
          pendingSeek = fresh.time;
          applyPendingSeek();
        }
        tryPlay();
      }
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) saveState(true);
    });

    tryPlay();
  })();

  /* ---------- 22. Cinematic 3D Volumetric Ground Fog (Homepage WebGL) ---------- */
  (function initVolumetricFog() {
    if (page !== "home" || window.__hwVolumetricFog) return;

    var DEFAULT_FOG_CFG = {
      density: 99,
      height: 0.34,
      speed: 28,
      goldenLight: 0,
      turbulence: 78,
      cloudSize: 58,
      noiseScale: 64,
      depth: 88,
      ambientLight: 66,
      absorption: 76,
      opacity: 90,
      quality: "auto"
    };
    var cfg = {};
    function mergeFogConfig(patch) {
      var src = C.VOLUMETRIC_FOG || {};
      Object.keys(DEFAULT_FOG_CFG).forEach(function (k) {
        if (patch && patch[k] !== undefined) cfg[k] = patch[k];
        else if (cfg[k] === undefined) cfg[k] = src[k] !== undefined ? src[k] : DEFAULT_FOG_CFG[k];
      });
    }
    mergeFogConfig(null);

    var fogCanvas = document.createElement("canvas");
    fogCanvas.id = "volumetric-fog-canvas";
    fogCanvas.setAttribute("aria-hidden", "true");

    var anchor = $("#magic-3d-canvas");
    if (anchor && anchor.parentNode && anchor.parentNode.insertBefore) {
      anchor.parentNode.insertBefore(fogCanvas, anchor.nextSibling);
    } else if (document.body.insertBefore) {
      document.body.insertBefore(fogCanvas, document.body.firstChild || null);
    } else {
      document.body.appendChild(fogCanvas);
    }

    function renderStaticFallback() {
      var cw = window.innerWidth || 1280;
      var ch = window.innerHeight || 720;
      var fw = Math.max(320, Math.min(960, Math.round(cw * 0.5)));
      var fh = Math.max(200, Math.min(540, Math.round(ch * 0.5)));
      fogCanvas.width = fw;
      fogCanvas.height = fh;
      var ctx2d = null;
      try { ctx2d = fogCanvas.getContext("2d"); } catch (e) { ctx2d = null; }
      if (!ctx2d) { if (fogCanvas.remove) fogCanvas.remove(); return; }
      ctx2d.clearRect(0, 0, fw, fh);
      var hFrac = Math.max(0.18, Math.min(0.65, Number(cfg.height) || 0.34));
      var baseOp = Math.max(0.25, Math.min(0.95, (Number(cfg.opacity) || 90) / 100));
      var topY = fh * (1 - hFrac * 1.35);
      var gBase = ctx2d.createLinearGradient(0, topY, 0, fh);
      gBase.addColorStop(0, "rgba(20, 36, 59, 0)");
      gBase.addColorStop(0.45, "rgba(67, 93, 120, " + (0.32 * baseOp).toFixed(2) + ")");
      gBase.addColorStop(1, "rgba(12, 23, 44, " + (0.78 * baseOp).toFixed(2) + ")");
      ctx2d.fillStyle = gBase;
      ctx2d.fillRect(0, topY, fw, fh - topY);
      [
        [0.2, 0.88, 0.36, 0.24, 0.36],
        [0.52, 0.82, 0.42, 0.26, 0.42],
        [0.84, 0.89, 0.38, 0.22, 0.34]
      ].forEach(function (plume) {
        var cx = fw * plume[0], cy = fh * plume[1], rx = fw * plume[2], ry = fh * plume[3];
        ctx2d.save();
        ctx2d.translate(cx, cy);
        ctx2d.scale(1, ry / Math.max(1, rx));
        var rg = ctx2d.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        rg.addColorStop(0, "rgba(163, 182, 202, " + (plume[4] * baseOp).toFixed(2) + ")");
        rg.addColorStop(0.55, "rgba(67, 93, 120, " + (plume[4] * 0.55 * baseOp).toFixed(2) + ")");
        rg.addColorStop(1, "rgba(8, 15, 32, 0)");
        ctx2d.fillStyle = rg;
        ctx2d.beginPath();
        ctx2d.arc(0, 0, rx, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      });
    }

    var gl = null;
    try {
      var glOpts = {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: "low-power"
      };
      gl = fogCanvas.getContext("webgl2", glOpts) ||
           fogCanvas.getContext("webgl", glOpts) ||
           fogCanvas.getContext("experimental-webgl", glOpts);
    } catch (e) { gl = null; }

    if (!gl) {
      window.__hwVolumetricFog = { mode: "static-2d-fallback" };
      renderStaticFallback();
      window.addEventListener("resize", renderStaticFallback, { passive: true });
      window.hwFog = {
        getConfig: function () { return Object.assign({}, cfg); },
        setConfig: function (patch) { mergeFogConfig(patch); renderStaticFallback(); },
        getStats: function () { return { webglMode: "static-2d-fallback", fps: 0, avgFrameMs: 0, qualityTier: "fallback", steps: 0, resolutionScale: 0.5 }; }
      };
      return;
    }

    var TIERS = {
      high:   { steps: 16, scale: 0.56, maxW: 920,  maxH: 580 },
      medium: { steps: 12, scale: 0.48, maxW: 720,  maxH: 460 },
      low:    { steps: 11, scale: 0.54, maxW: 480,  maxH: 460 }
    };

    function pickInitialTier() {
      if (cfg.quality === "high" || cfg.quality === "medium" || cfg.quality === "low") return cfg.quality;
      var w = window.innerWidth || 1280;
      if (w <= 640) return "low";
      if (w <= 1024) return "medium";
      return "high";
    }
    var currentTier = pickInitialTier();

    var vertSrc =
      "attribute vec2 a_pos;" +
      "void main(){" +
      "  gl_Position = vec4(a_pos, 0.0, 1.0);" +
      "}";

    function buildFragSrc(stepsCount) {
      return (
        "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" +
        "uniform vec2 u_res;" +
        "uniform float u_time;" +
        "uniform float u_scroll;" +
        "uniform vec2 u_pointer;" +
        "uniform vec4 u_p0;" + // density(0..1), height(0..1), speed(0..1), turbulence(0..1)
        "uniform vec4 u_p1;" + // cloudSize(0..1), noiseScale(0..1), depth(0..1), goldenLight(0..1)
        "uniform vec4 u_p2;" + // ambientLight(0..1), absorption(0..1), opacity(0..1), pointerOn(0..1)
        "float hash31(vec3 p){" +
        "  p = fract(p * vec3(0.1031, 0.1030, 0.0973));" +
        "  p += dot(p, p.yxz + 33.33);" +
        "  return fract((p.x + p.y) * p.z);" +
        "}" +
        "float noise3(vec3 p){" +
        "  vec3 i = floor(p);" +
        "  vec3 f = fract(p);" +
        "  vec3 u = f * f * (3.0 - 2.0 * f);" +
        "  float n000 = hash31(i);" +
        "  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));" +
        "  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));" +
        "  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));" +
        "  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));" +
        "  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));" +
        "  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));" +
        "  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));" +
        "  float nx00 = mix(n000, n100, u.x);" +
        "  float nx10 = mix(n010, n110, u.x);" +
        "  float nx01 = mix(n001, n101, u.x);" +
        "  float nx11 = mix(n011, n111, u.x);" +
        "  return mix(mix(nx00, nx10, u.y), mix(nx01, nx11, u.y), u.z);" +
        "}" +
        "float fbm3(vec3 p){" +
        "  float v = 0.0;" +
        "  float a = 0.54;" +
        "  mat2 r = mat2(0.80, -0.60, 0.60, 0.80);" +
        "  for(int i = 0; i < 3; i++){" +
        "    v += a * noise3(p);" +
        "    p.xz = r * p.xz;" +
        "    p = p * 2.08 + vec3(13.1, 7.7, 5.3);" +
        "    a *= 0.46;" +
        "  }" +
        "  return v;" +
        "}" +
        "void main(){" +
        "  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));" +
        "  float maxBand = clamp(u_p0.y + 0.22, 0.28, 0.76);" +
        "  if(uv.y > maxBand){ gl_FragColor = vec4(0.0); return; }" +
        "  float aspect = u_res.x / max(u_res.y, 1.0);" +
        "  float effAspect = max(aspect, 0.82);" +
        "  float flowT = u_time * (0.26 + u_p0.z * 1.45);" +
        "  float macroFreq = mix(3.4, 1.65, u_p1.x);" +
        "  float detailFreq = mix(0.95, 2.25, u_p1.y);" +
        "  float turbAmt = 0.78 + u_p0.w * 1.35;" +
        "  float wispNoise = fbm3(vec3(uv.x * effAspect * 3.1 + flowT * 0.06, 0.8, flowT * 0.035));" +
        "  float wispDetail = noise3(vec3(uv.x * effAspect * 6.5 - flowT * 0.08, 1.9, flowT * 0.04));" +
        "  float dynHeight = clamp(u_p0.y + (wispNoise - 0.48) * 0.28 + (wispDetail - 0.5) * 0.12, 0.14, maxBand - 0.01);" +
        "  float heightMask = smoothstep(dynHeight + 0.06, 0.015, uv.y);" +
        "  if(heightMask < 0.002){ gl_FragColor = vec4(0.0); return; }" +
        "  float groundCore = smoothstep(u_p0.y * 0.78, 0.0, uv.y);" +
        "  vec2 p = vec2((uv.x - 0.5) * effAspect, uv.y - 0.10);" +
        "  vec3 ro = vec3(u_pointer.x * 0.10, 0.28, u_scroll * 0.58);" +
        "  vec3 rd = normalize(vec3(p.x * 1.12, (uv.y - 0.18) * 0.96 - 0.10, 1.0));" +
        "  vec3 colMidnight = vec3(0.031, 0.059, 0.125);" +
        "  vec3 colDeepBlue = vec3(0.078, 0.141, 0.231);" +
        "  vec3 colMistBlue = vec3(0.263, 0.365, 0.471);" +
        "  vec3 colSilver   = vec3(0.67, 0.75, 0.83);" +
        "  vec3 colGold     = vec3(0.831, 0.651, 0.353);" +
        "  vec3 lightDir = normalize(vec3(-0.34, 0.86, 0.38));" +
        "  float tMin = 0.38;" +
        "  float tMax = mix(2.7, 4.9, u_p1.z);" +
        "  float stepSize = (tMax - tMin) / float(" + stepsCount + ");" +
        "  float t = tMin + 0.35 * stepSize;" +
        "  float trans = 1.0;" +
        "  vec3 accum = vec3(0.0);" +
        "  float phaseBoost = pow(max(dot(rd, -lightDir), 0.0), 2.5) * 0.18;" +
        "  float goldMixAmt = 0.0;" +
        "  if(u_p1.w > 0.001){" +
        "    vec2 dL = (uv - vec2(0.14, 0.34)) * vec2(1.4, 2.1);" +
        "    vec2 dR = (uv - vec2(0.86, 0.34)) * vec2(1.4, 2.1);" +
        "    vec2 dW = (uv - vec2(u_pointer.x * 0.5 + 0.5, 1.0 - (u_pointer.y * 0.5 + 0.5))) * vec2(effAspect, 1.0);" +
        "    float torchL = exp(-dot(dL, dL) * 4.8);" +
        "    float torchR = exp(-dot(dR, dR) * 4.8);" +
        "    float wandG = u_p2.w * exp(-dot(dW, dW) * 16.0);" +
        "    goldMixAmt = u_p1.w * clamp(torchL * 0.42 + torchR * 0.42 + wandG * 0.45 + 0.10, 0.0, 0.72);" +
        "  }" +
        "  float densGain = mix(0.25, 1.55, u_p0.x);" +
        "  float absorbGain = mix(0.45, 1.55, u_p2.y);" +
        "  float ambBoost = 0.68 + u_p2.x * 0.72;" +
        "  for(int i = 0; i < " + stepsCount + "; i++){" +
        "    if(trans < 0.04) break;" +
        "    vec3 pos = ro + rd * t;" +
        "    float fgWeight = 1.0 - smoothstep(0.60, 1.95, t);" +
        "    float bgWeight = smoothstep(2.15, tMax * 0.88, t);" +
        "    float layerFlow = mix(0.12, 0.042, bgWeight) + fgWeight * 0.065;" +
        "    vec3 wind = vec3(flowT * layerFlow, -flowT * 0.028, flowT * (layerFlow * 0.52));" +
        "    vec3 q = pos * vec3(macroFreq, 1.65, macroFreq * 0.85) + wind;" +
        "    float wA = fbm3(q * 0.68 + vec3(1.7, 0.4, 2.9));" +
        "    float wB = noise3(q * 1.15 + vec3(5.3, -flowT * 0.04, 1.1));" +
        "    vec3 qWarped = q + vec3(wA - 0.48, (wB - 0.5) * 0.72, (wA - 0.48) * 0.55) * turbAmt;" +
        "    float macroCloud = fbm3(qWarped);" +
        "    float microEddy = noise3(qWarped * (2.1 * detailFreq) + vec3(-flowT * 0.09, flowT * 0.035, 0.0));" +
        "    float rawShape = clamp((macroCloud * 0.72 + microEddy * 0.28 - 0.31) * 2.35, 0.0, 1.0);" +
        "    float shapeGate = smoothstep(0.28 - groundCore * 0.16, 0.80, rawShape);" +
        "    float sculpted = pow(shapeGate, mix(2.25, 1.18, groundCore));" +
        "    float heightDecay = exp(-max(0.0, pos.y + 0.14) * mix(1.65, 0.95, bgWeight));" +
        "    float depthEnvelope = mix(1.32, 0.42, bgWeight) * (0.72 + 0.56 * fgWeight);" +
        "    float density = sculpted * heightDecay * heightMask * depthEnvelope * densGain;" +
        "    if(density > 0.004){" +
        "      float sh1 = fbm3(qWarped + lightDir * 0.36);" +
        "      float ridgeRelief = clamp((macroCloud - sh1) * 4.4 + 0.40, 0.0, 1.0);" +
        "      float skyExpose = clamp(exp(-max(0.0, sh1 - 0.28) * absorbGain) * ridgeRelief * 1.45 + (1.0 - sculpted) * 0.22 + phaseBoost, 0.0, 1.2);" +
        "      float lit = clamp(skyExpose * ambBoost, 0.0, 1.0);" +
        "      vec3 baseTone = mix(colMidnight, colDeepBlue, smoothstep(0.05, 0.25, lit));" +
        "      baseTone = mix(baseTone, colMistBlue, smoothstep(0.18, 0.52, lit));" +
        "      baseTone = mix(baseTone, colSilver, smoothstep(0.36, 0.82, lit) * (0.68 + 0.32 * fgWeight));" +
        "      vec3 litColor = goldMixAmt > 0.001 ? mix(baseTone, colGold, goldMixAmt * (0.18 + 0.42 * lit)) : baseTone;" +
        "      float stepTrans = exp(-density * stepSize * 1.42);" +
        "      accum += trans * litColor * (1.0 - stepTrans);" +
        "      trans *= stepTrans;" +
        "    }" +
        "    t += stepSize;" +
        "  }" +
        "  float maxAlpha = clamp(u_p2.z, 0.15, 0.92);" +
        "  float rawAlpha = clamp(1.0 - trans, 0.0, 1.0);" +
        "  float alphaCap = min(1.0, maxAlpha / max(rawAlpha, 0.0001));" +
        "  gl_FragColor = vec4(accum * alphaCap * heightMask, rawAlpha * alphaCap * heightMask);" +
        "}"
      );
    }

    function compile(type, src) {
      var sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    var prog = null, buf = null;
    var uRes = null, uTime = null, uScroll = null, uPointer = null;
    var uP0 = null, uP1 = null, uP2 = null;

    function initPipeline(tierName) {
      var spec = TIERS[tierName] || TIERS.medium;
      if (prog) { try { gl.deleteProgram(prog); } catch (e) {} prog = null; }
      var vs = compile(gl.VERTEX_SHADER, vertSrc);
      var fs = compile(gl.FRAGMENT_SHADER, buildFragSrc(spec.steps));
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        return false;
      }
      var nextProg = gl.createProgram();
      if (!nextProg) return false;
      gl.attachShader(nextProg, vs);
      gl.attachShader(nextProg, fs);
      gl.linkProgram(nextProg);
      if (!gl.getProgramParameter(nextProg, gl.LINK_STATUS)) {
        gl.deleteProgram(nextProg);
        return false;
      }
      prog = nextProg;
      gl.useProgram(prog);

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      var aPos = gl.getAttribLocation(prog, "a_pos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      uRes = gl.getUniformLocation(prog, "u_res");
      uTime = gl.getUniformLocation(prog, "u_time");
      uScroll = gl.getUniformLocation(prog, "u_scroll");
      uPointer = gl.getUniformLocation(prog, "u_pointer");
      uP0 = gl.getUniformLocation(prog, "u_p0");
      uP1 = gl.getUniformLocation(prog, "u_p1");
      uP2 = gl.getUniformLocation(prog, "u_p2");
      return true;
    }

    if (!initPipeline(currentTier)) {
      window.__hwVolumetricFog = { mode: "static-2d-fallback" };
      renderStaticFallback();
      window.addEventListener("resize", renderStaticFallback, { passive: true });
      return;
    }

    var vw = 1, vh = 1;
    var rafId = null;
    var startTs = performance.now ? performance.now() : Date.now();
    var targetPx = 0, targetPy = 0, curPx = 0, curPy = 0, pointerActive = 0;
    var lastFrameTs = 0;
    var avgFrameMs = 16.7;
    var slowStreak = 0;

    function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

    function resizeFog() {
      var spec = TIERS[currentTier] || TIERS.medium;
      var cw = window.innerWidth || 1280;
      var ch = window.innerHeight || 720;
      vw = Math.max(160, Math.min(spec.maxW, Math.round(cw * spec.scale)));
      vh = Math.max(120, Math.min(spec.maxH, Math.round(ch * spec.scale)));
      fogCanvas.width = vw;
      fogCanvas.height = vh;
      gl.viewport(0, 0, vw, vh);
    }

    function drawFog(nowTs) {
      if (!prog || (gl.isContextLost && gl.isContextLost())) return;
      var ts = nowTs || (performance.now ? performance.now() : Date.now());
      var elapsed = (ts - startTs) * 0.001;
      curPx += (targetPx - curPx) * 0.08;
      curPy += (targetPy - curPy) * 0.08;
      var maxScroll = Math.max(1, (document.documentElement.scrollHeight || 2000) - (window.innerHeight || 800));
      var scrollNorm = clamp01((window.scrollY || 0) / maxScroll);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, vw, vh);
      gl.uniform1f(uTime, reduced ? 4.2 : elapsed);
      gl.uniform1f(uScroll, scrollNorm);
      gl.uniform2f(uPointer, curPx, curPy);
      gl.uniform4f(
        uP0,
        clamp01((Number(cfg.density) || 99) / 100),
        Math.max(0.12, Math.min(0.65, Number(cfg.height) || 0.34)),
        clamp01((Number(cfg.speed) || 28) / 100),
        clamp01((Number(cfg.turbulence) || 78) / 100)
      );
      gl.uniform4f(
        uP1,
        clamp01((Number(cfg.cloudSize) || 58) / 100),
        clamp01((Number(cfg.noiseScale) || 64) / 100),
        clamp01((Number(cfg.depth) || 88) / 100),
        clamp01((Number(cfg.goldenLight) || 0) / 100)
      );
      gl.uniform4f(
        uP2,
        clamp01((Number(cfg.ambientLight) || 66) / 100),
        clamp01((Number(cfg.absorption) || 76) / 100),
        clamp01((Number(cfg.opacity) || 90) / 100),
        pointerActive
      );
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function adaptQuality(ts) {
      if (cfg.quality !== "auto" || !lastFrameTs) { lastFrameTs = ts; return; }
      var dt = ts - lastFrameTs;
      lastFrameTs = ts;
      if (dt > 0 && dt < 200) {
        avgFrameMs = avgFrameMs * 0.9 + dt * 0.1;
        if (avgFrameMs > 29 && currentTier !== "low") {
          slowStreak++;
          if (slowStreak >= 24) {
            slowStreak = 0;
            currentTier = currentTier === "high" ? "medium" : "low";
            if (initPipeline(currentTier)) resizeFog();
          }
        } else {
          slowStreak = 0;
        }
      }
    }

    function loop(nowTs) {
      rafId = null;
      if (!fxOn || reduced || document.hidden) return;
      adaptQuality(nowTs || (performance.now ? performance.now() : Date.now()));
      drawFog(nowTs);
      rafId = requestAnimationFrame(loop);
    }

    function syncFog() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      lastFrameTs = 0;
      drawFog(performance.now ? performance.now() : Date.now());
      if (fxOn && !reduced && !document.hidden) rafId = requestAnimationFrame(loop);
    }

    window.__hwVolumetricFog = { mode: "webgl" };
    window.hwFog = {
      getConfig: function () { return Object.assign({}, cfg); },
      setConfig: function (patch) {
        var prevQ = cfg.quality;
        mergeFogConfig(patch);
        if (cfg.quality !== prevQ) {
          currentTier = pickInitialTier();
          initPipeline(currentTier);
          resizeFog();
        }
        drawFog(performance.now ? performance.now() : Date.now());
      },
      getStats: function () {
        var spec = TIERS[currentTier] || TIERS.medium;
        return {
          webglMode: "webgl",
          fps: avgFrameMs > 0 ? Math.round(1000 / avgFrameMs) : 60,
          avgFrameMs: Number(avgFrameMs.toFixed(1)),
          qualityTier: currentTier,
          steps: spec.steps,
          resolutionScale: spec.scale,
          width: vw,
          height: vh
        };
      }
    };

    if (fine) {
      window.addEventListener("pointermove", function (ev) {
        if (ev.pointerType === "touch") return;
        targetPx = ((ev.clientX / Math.max(1, window.innerWidth)) - 0.5) * 2.0;
        targetPy = ((ev.clientY / Math.max(1, window.innerHeight)) - 0.5) * 2.0;
        pointerActive = 1.0;
      }, { passive: true });
      window.addEventListener("pointerleave", function () {
        pointerActive = 0.0;
      });
    }

    window.addEventListener("resize", function () {
      if (cfg.quality === "auto") {
        var ideal = pickInitialTier();
        if (ideal !== currentTier && TIERS[ideal].steps < TIERS[currentTier].steps) {
          currentTier = ideal;
          initPipeline(currentTier);
        }
      }
      resizeFog();
      drawFog(performance.now ? performance.now() : Date.now());
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) syncFog();
      else if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    });

    fogCanvas.addEventListener("webglcontextlost", function (ev) {
      ev.preventDefault();
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    });
    fogCanvas.addEventListener("webglcontextrestored", function () {
      if (initPipeline(currentTier)) {
        resizeFog();
        syncFog();
      }
    });

    fxCallbacks.push(syncFog);

    resizeFog();
    syncFog();
  })();

  /* ---------- 23. Hall of Legends: Continuous Enchanted Moving Portrait Archive ---------- */
  (function initHallOfLegends() {
    if (page !== "legends") return;
    var gallery = $("#legends-gallery");
    if (!gallery) return;

    var catNav = $("#legends-cat-nav");
    var motionToggle = $("#legends-motion-toggle");
    var data = C.HALL_OF_LEGENDS || {};
    var categories = (data.categories || [])
      .filter(function (cat) { return cat && cat.visible !== false; })
      .slice()
      .sort(function (a, b) { return (Number(a.order) || 999) - (Number(b.order) || 999); });

    var entries = (data.entries || [])
      .filter(function (e) { return e && e.visible !== false; })
      .slice()
      .sort(function (a, b) { return (Number(a.order) || 999) - (Number(b.order) || 999); });

    var cards = [];
    var rails = [];
    var cardCounter = 0;
    var globalPaused = false;
    var rafId = null;
    var lastFrameTs = 0;
    var lastKeyInputAt = 0;
    var lastPointerInputAt = 0;

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Tab" || ev.key === "ArrowLeft" || ev.key === "ArrowRight" || ev.key === "Enter" || ev.key === " ") {
        lastKeyInputAt = Date.now();
      }
    }, true);
    document.addEventListener("pointerdown", function () {
      lastPointerInputAt = Date.now();
    }, { passive: true, capture: true });

    function isSafeUrl(url) {
      if (!url || typeof url !== "string") return false;
      var trimmed = url.trim();
      if (!trimmed) return false;
      if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
      return true;
    }

    function pauseCardVideo(card) {
      if (!card) return;
      card.classList.remove("has-video-playing");
      var vid = card._video;
      if (vid) {
        try { vid.pause(); } catch (e) {}
        try { if (vid.currentTime > 0) vid.currentTime = 0; } catch (e) {}
      }
    }

    function pauseAllExcept(activeCard) {
      cards.forEach(function (c) {
        if (c !== activeCard) {
          pauseCardVideo(c);
          if (c._trigger && c._trigger.getAttribute("aria-expanded") === "true" && c.classList.contains("is-active")) {
            c.classList.remove("is-active");
            c._trigger.setAttribute("aria-expanded", "false");
            c.style.setProperty("--rx", "0deg");
            c.style.setProperty("--ry", "0deg");
          }
        }
      });
    }

    function activateCard(card, playVideo) {
      if (!card) return;
      pauseAllExcept(card);
      card.classList.add("is-active");
      if (card._trigger) card._trigger.setAttribute("aria-expanded", "true");

      var vid = card._video;
      if (vid && playVideo && fxOn && !reduced && !card._videoFailed) {
        if (!vid.getAttribute("src") && vid.dataset.src) {
          vid.setAttribute("src", vid.dataset.src);
          if (typeof vid.load === "function") {
            try { vid.load(); } catch (e) {}
          }
        }
        try {
          var p = vid.play();
          if (p && typeof p.then === "function") {
            p.then(function () {
              if (card.classList.contains("is-active") && fxOn && !reduced && !card._videoFailed) {
                card.classList.add("has-video-playing");
              }
            }).catch(function () {});
          } else {
            card.classList.add("has-video-playing");
          }
        } catch (e) {}
      }
    }

    function deactivateCard(card) {
      if (!card) return;
      card.classList.remove("is-active");
      if (card._trigger) card._trigger.setAttribute("aria-expanded", "false");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      pauseCardVideo(card);
    }

    function buildPortraitCard(entry, slotIndex, opts) {
      var isClone = !!(opts && opts.isClone);
      var mode = entry.mode === "emblem" ? "emblem" : "portrait";
      var bioId = "";
      if (!isClone) {
        cardCounter++;
        bioId = "legend-bio-" + cardCounter;
      }

      var floatWrap = document.createElement("div");
      floatWrap.className = "legend-float-wrap";
      floatWrap.style.setProperty("--float-delay", (-(slotIndex * 0.78) % 6).toFixed(2) + "s");
      floatWrap.style.setProperty("--float-dur", (4.9 + (slotIndex % 3) * 0.7).toFixed(2) + "s");

      var card = document.createElement("article");
      card.className = "legend-card";
      card.setAttribute("data-mode", mode);
      if (entry.id) card.setAttribute("data-entry-id", String(entry.id));
      if (entry.placeholder) card.classList.add("is-placeholder");
      if (entry.video) card.classList.add("has-living-asset");
      if (isClone) {
        card.classList.add("is-loop-clone");
        card.setAttribute("aria-hidden", "true");
      }

      var fig = document.createElement("figure");
      fig.className = "legend-figure";

      var trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "legend-trigger";
      trigger.setAttribute("aria-expanded", "false");
      if (!isClone && bioId) {
        trigger.setAttribute("aria-controls", bioId);
      } else {
        trigger.setAttribute("tabindex", "-1");
      }

      var frame = document.createElement("div");
      frame.className = "legend-frame";

      ["tl", "tr", "bl", "br"].forEach(function (pos) {
        var corner = document.createElement("span");
        corner.className = "legend-corner corner-" + pos;
        corner.setAttribute("aria-hidden", "true");
        frame.appendChild(corner);
      });
      for (var m = 1; m <= 4; m++) {
        var mote = document.createElement("span");
        mote.className = "legend-mote mote-" + m;
        mote.setAttribute("aria-hidden", "true");
        frame.appendChild(mote);
      }

      var aura = document.createElement("span");
      aura.className = "legend-aura";
      aura.setAttribute("aria-hidden", "true");
      frame.appendChild(aura);

      var aperture = document.createElement("div");
      aperture.className = "legend-aperture";

      function showSvgFallback() {
        aperture.querySelectorAll("img").forEach(function (n) { n.remove(); });
        var fallback = document.createElement("div");
        fallback.className = "legend-fallback-art";
        if (window.hwArt && typeof window.hwArt.portraitSilhouette === "function" && mode !== "emblem") {
          fallback.innerHTML = window.hwArt.portraitSilhouette();
        } else {
          fallback.innerHTML = typeof window.hwIco === "function" ? window.hwIco(mode === "emblem" ? "shield" : "cap", "ico-gold") : "";
        }
        aperture.insertBefore(fallback, aperture.firstChild);
      }

      if (entry.image) {
        var img = document.createElement("img");
        img.className = "legend-photo";
        img.src = entry.image;
        img.alt = isClone ? "" : (entry.name ? entry.name + " — " + (entry.designation || "Hall of Legends") : "");
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", showSvgFallback);
        aperture.appendChild(img);
      } else {
        showSvgFallback();
      }

      if (entry.video && typeof entry.video === "string" && entry.video.trim()) {
        var vid = document.createElement("video");
        vid.className = "legend-video";
        vid.dataset.src = entry.video.trim();
        vid.muted = true;
        vid.defaultMuted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.setAttribute("muted", "");
        vid.setAttribute("playsinline", "");
        vid.setAttribute("preload", "none");
        vid.setAttribute("aria-hidden", "true");
        vid.addEventListener("error", function () {
          card._videoFailed = true;
          card.classList.remove("has-video-playing");
        });
        aperture.appendChild(vid);
        card._video = vid;
      }

      var glass = document.createElement("span");
      glass.className = "legend-glass";
      glass.setAttribute("aria-hidden", "true");
      aperture.appendChild(glass);

      frame.appendChild(aperture);

      var plaque = document.createElement("div");
      plaque.className = "legend-plaque";
      var nameEl = document.createElement(isClone ? "div" : "h3");
      nameEl.className = "legend-name";
      if (isClone) nameEl.setAttribute("role", "presentation");
      nameEl.textContent = entry.name || "Name Pending";
      var roleEl = document.createElement("p");
      roleEl.className = "legend-role";
      roleEl.textContent = entry.designation || "Role Pending";
      plaque.append(nameEl, roleEl);

      trigger.append(frame, plaque);

      var bio = document.createElement("figcaption");
      if (bioId) bio.id = bioId;
      bio.className = "legend-bio";

      var metaTags = document.createElement("div");
      metaTags.className = "legend-meta-row";
      if (entry.organization) {
        var orgEl = document.createElement("span");
        orgEl.className = "legend-org";
        orgEl.textContent = entry.organization;
        metaTags.appendChild(orgEl);
      }
      if (entry.video) {
        var liveBadge = document.createElement("span");
        liveBadge.className = "legend-tag is-living";
        liveBadge.textContent = "Living Portrait";
        metaTags.appendChild(liveBadge);
      } else if (mode === "emblem") {
        var embBadge = document.createElement("span");
        embBadge.className = "legend-tag";
        embBadge.textContent = "Patron Emblem";
        metaTags.appendChild(embBadge);
      }
      if (entry.placeholder) {
        var phBadge = document.createElement("span");
        phBadge.className = "legend-tag is-placeholder-tag";
        phBadge.textContent = "Placeholder";
        metaTags.appendChild(phBadge);
      }
      if (metaTags.children.length) bio.appendChild(metaTags);

      if (entry.description) {
        var descEl = document.createElement("p");
        descEl.className = "legend-desc";
        descEl.textContent = entry.description;
        bio.appendChild(descEl);
      }

      if (isSafeUrl(entry.profileUrl)) {
        var linkEl = document.createElement("a");
        linkEl.className = "legend-link";
        linkEl.href = entry.profileUrl.trim();
        linkEl.textContent = mode === "emblem" ? "Partner Details →" : "Official Profile →";
        if (isClone) linkEl.setAttribute("tabindex", "-1");
        if (/^https?:\/\//i.test(linkEl.href)) {
          linkEl.target = "_blank";
          linkEl.rel = "noopener noreferrer";
        }
        bio.appendChild(linkEl);
      }

      fig.append(trigger, bio);
      card.appendChild(fig);
      card._trigger = trigger;

      var lastTouchAt = 0;
      trigger.addEventListener("pointerdown", function (ev) {
        if (ev.pointerType === "touch") lastTouchAt = Date.now();
      }, { passive: true });

      card.addEventListener("pointerenter", function (ev) {
        if (ev.pointerType === "touch") return;
        activateCard(card, true);
      });
      card.addEventListener("pointermove", function (ev) {
        if (ev.pointerType === "touch" || !fxOn || reduced) return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = (ev.clientX - rect.left) / rect.width - 0.5;
        var ny = (ev.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", (-ny * 6.5).toFixed(2) + "deg");
        card.style.setProperty("--ry", (nx * 7.5).toFixed(2) + "deg");
        card.style.setProperty("--lx", ((nx + 0.5) * 100).toFixed(1) + "%");
        card.style.setProperty("--ly", ((ny + 0.5) * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function (ev) {
        if (ev.pointerType === "touch") return;
        deactivateCard(card);
      });

      trigger.addEventListener("click", function (ev) {
        var isTouchOrKey = !detectFineInput() || ev.detail === 0 || (Date.now() - lastTouchAt < 700);
        if (!isTouchOrKey) return;
        if (card.classList.contains("is-active")) deactivateCard(card);
        else activateCard(card, true);
      });

      card.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && card.classList.contains("is-active")) {
          ev.stopPropagation();
          deactivateCard(card);
          trigger.focus();
        }
      });

      cards.push(card);
      floatWrap.appendChild(card);
      return floatWrap;
    }

    function applyRailTransform(rail) {
      if (!rail || !rail.track) return;
      if (reduced || !fxOn || !rail.cycleWidth) {
        rail.track.style.transform = "";
        return;
      }
      var offset = rail.offset % rail.cycleWidth;
      if (offset < 0) offset += rail.cycleWidth;
      rail.offset = offset;
      var tx = rail.direction === "ltr" ? (-rail.cycleWidth + offset) : (-offset);
      rail.track.style.transform = "translate3d(" + tx.toFixed(2) + "px, 0, 0)";
    }

    function layoutRail(rail) {
      if (!rail || !rail.stage || !rail.track || !rail.primaryGroup) return;
      var stageW = rail.stage.clientWidth || window.innerWidth || 1200;
      var gapPx = rail.gap;
      var firstCard = rail.primaryGroup.querySelector(".legend-float-wrap");
      var cardW = (firstCard && firstCard.offsetWidth) || rail.frameWidth;
      var groupW = rail.primaryGroup.offsetWidth;
      var cycleWidth = groupW > 0 ? (groupW + gapPx) : (rail.entries.length * (cardW + gapPx));
      if (cycleWidth <= 0) cycleWidth = rail.entries.length * (rail.frameWidth + gapPx);
      rail.cycleWidth = cycleWidth;

      var isStaticMode = reduced || !fxOn;
      var neededClones = isStaticMode ? 0 : Math.min(12, Math.max(1, Math.ceil((stageW + cycleWidth) / cycleWidth)));

      while (rail.clones.length > neededClones) {
        var dropped = rail.clones.pop();
        if (dropped && dropped.parentNode) dropped.parentNode.removeChild(dropped);
      }
      while (rail.clones.length < neededClones) {
        var cloneGroup = document.createElement("div");
        cloneGroup.className = "legend-loop-group legend-loop-clone";
        cloneGroup.setAttribute("aria-hidden", "true");
        rail.entries.forEach(function (entry, idx) {
          cloneGroup.appendChild(buildPortraitCard(entry, idx, { isClone: true }));
        });
        rail.track.appendChild(cloneGroup);
        rail.clones.push(cloneGroup);
      }

      if (rail.offset >= rail.cycleWidth) rail.offset = rail.offset % rail.cycleWidth;
      applyRailTransform(rail);
    }

    function syncStaticAndMotionState() {
      var isStatic = reduced || !fxOn;
      gallery.classList.toggle("is-static", isStatic);
      gallery.classList.toggle("is-gallery-paused", globalPaused || isStatic);
      if (motionToggle) {
        motionToggle.hidden = isStatic;
        motionToggle.setAttribute("aria-pressed", String(globalPaused));
        motionToggle.textContent = globalPaused ? "Resume Portraits" : "Pause Portraits";
        motionToggle.setAttribute("aria-label", globalPaused ? "Resume moving portrait galleries" : "Pause moving portrait galleries");
      }
      rails.forEach(layoutRail);
      updateLoopRunner();
    }

    function tickRails(ts) {
      rafId = null;
      if (reduced || !fxOn || globalPaused || document.hidden) {
        lastFrameTs = 0;
        return;
      }
      if (!lastFrameTs) lastFrameTs = ts;
      var dt = Math.min(0.05, Math.max(0, (ts - lastFrameTs) / 1000));
      lastFrameTs = ts;

      var anyRunning = false;
      for (var i = 0; i < rails.length; i++) {
        var rail = rails[i];
        if (!rail.inView || rail.focusPaused || !rail.cycleWidth) continue;
        anyRunning = true;
        rail.offset = (rail.offset + rail.speed * dt) % rail.cycleWidth;
        applyRailTransform(rail);
      }

      if (anyRunning) {
        rafId = requestAnimationFrame(tickRails);
      } else {
        lastFrameTs = 0;
      }
    }

    function updateLoopRunner() {
      var shouldRun = !reduced && fxOn && !globalPaused && !document.hidden &&
        rails.some(function (r) { return r.inView && !r.focusPaused; });
      if (shouldRun && !rafId) {
        lastFrameTs = 0;
        rafId = requestAnimationFrame(tickRails);
      } else if (!shouldRun && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
        lastFrameTs = 0;
      }
    }

    categories.forEach(function (cat, catIndex) {
      var catEntries = entries.filter(function (e) { return e && e.category === cat.id; });
      if (!catEntries.length) return;

      var direction = cat.direction === "ltr" ? "ltr" : "rtl";
      var speed = Math.max(8, Math.min(140, Number(cat.speed) || 32));
      var frameWidth = Math.max(168, Math.min(340, Number(cat.frameWidth) || (cat.id === "patrons" ? 238 : 228)));
      var gap = Math.max(12, Math.min(48, Number(cat.gap) || 22));
      var floatAmp = Math.max(0, Math.min(12, cat.floatIntensity === undefined ? 5 : Number(cat.floatIntensity)));
      var hoverGlow = Math.max(0.4, Math.min(1.6, cat.hoverGlow === undefined ? 1 : Number(cat.hoverGlow)));

      if (catNav) {
        var pill = document.createElement("a");
        pill.className = "legends-pill";
        pill.href = "#cat-" + cat.id;
        pill.textContent = cat.title;
        catNav.appendChild(pill);
      }

      var sec = document.createElement("section");
      sec.className = "legends-section";
      sec.id = "cat-" + cat.id;
      sec.setAttribute("aria-labelledby", "cat-h-" + cat.id);

      var head = document.createElement("div");
      head.className = "sec-head";
      var row = document.createElement("div");
      row.className = "sec-head-row";
      var d1 = document.createElement("span");
      d1.className = "sec-diamond";
      d1.setAttribute("aria-hidden", "true");
      d1.textContent = "✦";
      var h2 = document.createElement("h2");
      h2.id = "cat-h-" + cat.id;
      h2.className = "sec-title";
      h2.textContent = cat.title;
      var d2 = document.createElement("span");
      d2.className = "sec-diamond";
      d2.setAttribute("aria-hidden", "true");
      d2.textContent = "✦";
      row.append(d1, h2, d2);
      head.appendChild(row);
      if (cat.subtitle) {
        var sub = document.createElement("p");
        sub.className = "sec-sub";
        sub.textContent = cat.subtitle;
        head.appendChild(sub);
      }

      var stage = document.createElement("div");
      stage.className = "legends-stage";
      stage.setAttribute("data-category", cat.id);
      stage.setAttribute("data-direction", direction);
      stage.style.setProperty("--card-w", frameWidth + "px");
      stage.style.setProperty("--rail-gap", gap + "px");
      stage.style.setProperty("--float-amp", floatAmp + "px");
      stage.style.setProperty("--hover-glow", String(hoverGlow));

      var track = document.createElement("div");
      track.className = "legends-rail-track";

      var primaryGroup = document.createElement("div");
      primaryGroup.className = "legend-loop-group legend-loop-primary";
      catEntries.forEach(function (entry, idx) {
        primaryGroup.appendChild(buildPortraitCard(entry, idx, { isClone: false }));
      });

      track.appendChild(primaryGroup);
      stage.appendChild(track);
      sec.append(head, stage);
      gallery.appendChild(sec);

      var rail = {
        id: cat.id,
        index: catIndex,
        entries: catEntries,
        direction: direction,
        speed: speed,
        frameWidth: frameWidth,
        gap: gap,
        stage: stage,
        track: track,
        primaryGroup: primaryGroup,
        clones: [],
        cycleWidth: 0,
        offset: 0,
        inView: true,
        focusPaused: false
      };

      stage.addEventListener("focusin", function (ev) {
        var target = ev.target;
        var isKeyFocus = false;
        if (target && target.matches) {
          try { isKeyFocus = target.matches(":focus-visible"); } catch (e) {}
        }
        if (!isKeyFocus) {
          isKeyFocus = Date.now() - lastKeyInputAt < 650 && Date.now() - lastPointerInputAt > 250;
        }
        if (isKeyFocus) {
          rail.focusPaused = true;
          stage.classList.add("is-focus-paused");
          updateLoopRunner();
        }
      });

      stage.addEventListener("focusout", function () {
        requestAnimationFrame(function () {
          if (!stage.contains(document.activeElement)) {
            rail.focusPaused = false;
            stage.classList.remove("is-focus-paused");
            updateLoopRunner();
          }
        });
      });

      rails.push(rail);
    });

    if (motionToggle) {
      motionToggle.addEventListener("click", function () {
        globalPaused = !globalPaused;
        syncStaticAndMotionState();
      });
    }

    if ("IntersectionObserver" in window && rails.length) {
      var railObserver = new IntersectionObserver(function (obsEntries) {
        obsEntries.forEach(function (entry) {
          var targetRail = rails.find(function (r) { return r.stage === entry.target; });
          if (!targetRail) return;
          targetRail.inView = entry.isIntersecting;
          targetRail.stage.classList.toggle("is-offscreen", !entry.isIntersecting);
        });
        updateLoopRunner();
      }, { rootMargin: "140px 0px" });
      rails.forEach(function (r) { railObserver.observe(r.stage); });
    }

    var resizeTimer = null;
    function scheduleRelayout() {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        rails.forEach(layoutRail);
        updateLoopRunner();
      }, 120);
    }
    window.addEventListener("resize", scheduleRelayout, { passive: true });
    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(scheduleRelayout);
      ro.observe(gallery);
    }

    syncStaticAndMotionState();

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pauseAllExcept(null);
      updateLoopRunner();
    });
    window.addEventListener("pagehide", function () {
      pauseAllExcept(null);
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    });
    fxCallbacks.push(function (enabled) {
      if (!enabled) {
        cards.forEach(function (c) {
          pauseCardVideo(c);
          c.style.setProperty("--rx", "0deg");
          c.style.setProperty("--ry", "0deg");
        });
      }
      syncStaticAndMotionState();
    });
    if (typeof addMediaListener === "function") {
      addMediaListener(motionPreference, function () {
        syncStaticAndMotionState();
      });
    }
  })();
})();
