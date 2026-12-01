/* ==========================================================
   Page behavior: hero sign, app previews, small details
   ========================================================== */
(function () {
  "use strict";

  var LAMP = "#FFB547";

  /* ---------- hero sign ---------- */
  var heroCanvas = document.getElementById("hero-board");
  if (heroCanvas && window.DotBoard) {
    var hero = new DotBoard(heroCanvas, {
      text: "Mustafa Al Asadi  •  Software engineer  •  Dallas, Texas  •  ",
      staticText: ["Mustafa Al Asadi", "Mustafa", "Mu"],
      speed: 15,
      gap: 2,
      color: LAMP
    });
    hero.start();
  }

  /* ---------- LED Banner preview ---------- */
  var ledCanvas = document.getElementById("led-board");
  var ledForm = document.getElementById("led-form");
  if (ledCanvas && window.DotBoard) {
    var ledInput = document.getElementById("led-text");
    var led = new DotBoard(ledCanvas, {
      text: ledInput.value,
      staticText: null,
      padRows: 2,
      speed: 13,
      gap: 10,
      powerOn: false,
      color: LAMP,
      background: "#070D18"
    });
    led.start();

    var update = function () {
      var v = ledInput.value.trim();
      led.setText(v || "Hello");
    };
    ledInput.addEventListener("input", update);
    ledForm.addEventListener("submit", function (e) { e.preventDefault(); ledInput.blur(); });
    ledForm.addEventListener("change", function (e) {
      if (e.target && e.target.name === "color") led.setColor(e.target.value);
    });
  }

  /* ---------- One Life Calendar preview ---------- */
  var lifeCanvas = document.getElementById("life-canvas");
  var lifeStats = document.getElementById("life-stats");
  var birthField = document.getElementById("birth-field");
  var birthInput = document.getElementById("birth-year");
  var modeBtns = document.querySelectorAll(".segmented__btn");
  var calMode = "year";

  function dayOfYear(d) {
    var start = new Date(d.getFullYear(), 0, 1);
    return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 864e5) + 1;
  }
  function daysInYear(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365; }
  function fmt(n) { return n.toLocaleString("en-US"); }

  function drawCalendar() {
    if (!lifeCanvas) return;
    var rect = lifeCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    lifeCanvas.width = Math.round(rect.width * dpr);
    lifeCanvas.height = Math.round(rect.height * dpr);
    var ctx = lifeCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    var now = new Date();
    var total, filled, cols, rows, pitch;

    if (calMode === "year") {
      total = daysInYear(now.getFullYear());
      filled = dayOfYear(now);
      // choose the column count that gives the largest dots
      var best = { pitch: 0, cols: 14 };
      var aw = rect.width * 0.86, ah = rect.height * 0.94;
      for (var c = 12; c <= 30; c++) {
        var r = Math.ceil(total / c);
        var p = Math.min(aw / c, ah / r);
        if (p > best.pitch) best = { pitch: p, cols: c };
      }
      cols = best.cols; pitch = best.pitch; rows = Math.ceil(total / cols);
      var pct = Math.round((filled / total) * 100);
      lifeStats.innerHTML = "<strong>Day " + filled + "</strong> of " + total + "<br>" + pct + "% of " + now.getFullYear() + " complete";
    } else {
      var by = parseInt(birthInput.value, 10);
      var maxY = now.getFullYear();
      if (isNaN(by)) by = 1990;
      by = Math.min(maxY, Math.max(maxY - 100, by));
      cols = 52; rows = 80; total = cols * rows;
      var born = new Date(by, 0, 1);
      filled = Math.min(total, Math.max(0, Math.floor((now - born) / (7 * 864e5))));
      pitch = Math.min(rect.width / cols, rect.height / rows);
      var lp = Math.round((filled / total) * 100);
      lifeStats.innerHTML = "<strong>" + fmt(filled) + " weeks</strong> lived of " + fmt(total) + "<br>" + lp + "% of an 80-year life";
    }

    var gw = cols * pitch, gh = rows * pitch;
    var ox = (rect.width - gw) / 2, oy = (rect.height - gh) / 2;
    var rad = Math.max(0.6, pitch * (calMode === "year" ? 0.27 : 0.34));

    for (var i = 0; i < total; i++) {
      var cx = ox + (i % cols + 0.5) * pitch;
      var cy = oy + (Math.floor(i / cols) + 0.5) * pitch;
      if (i === filled - 1) ctx.fillStyle = LAMP;
      else if (i < filled) ctx.fillStyle = "rgba(233,236,239,0.9)";
      else ctx.fillStyle = "rgba(160,180,210,0.17)";
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    lifeCanvas.setAttribute("aria-label", "Live preview of One Life Calendar Wallpaper. " + lifeStats.textContent.replace(/(\d)%/, "$1 percent"));
  }

  if (lifeCanvas) {
    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        calMode = btn.getAttribute("data-mode");
        modeBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        birthField.hidden = calMode !== "life";
        drawCalendar();
      });
    });
    birthInput.addEventListener("input", drawCalendar);
    if ("ResizeObserver" in window) new ResizeObserver(drawCalendar).observe(lifeCanvas);
    else window.addEventListener("resize", drawCalendar);
    drawCalendar();
  }

  /* lock screen clock on the phone preview */
  var lockTime = document.getElementById("lock-time");
  var lockDate = document.getElementById("lock-date");
  function tick() {
    var now = new Date();
    if (lockTime) {
      var h = now.getHours() % 12 || 12;
      lockTime.textContent = h + ":" + String(now.getMinutes()).padStart(2, "0");
    }
    if (lockDate) lockDate.textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  }
  tick();
  setInterval(tick, 30000);

  /* ---------- dot pictograms ---------- */
  var PICTOS = {
    phone:  ["#####", "#...#", "#...#", "#...#", "#...#", "#.*.#", "#####"],
    window: ["#######", "#*....#", "#######", "#.....#", "#.....#", "#.....#", "#######"],
    talk:   [".#######.", "#.......#", "#.#.#.*.#", "#.......#", ".##.####.", ".#.......", "........."]
  };
  var SVGNS = "http://www.w3.org/2000/svg";
  document.querySelectorAll("[data-glyph]").forEach(function (el) {
    var rows = PICTOS[el.getAttribute("data-glyph")];
    if (!rows) return;
    var cell = 5, size = 9;
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + size * cell + " " + size * cell);
    var top = size - rows.length; // sit on the baseline
    rows.forEach(function (row, y) {
      row.split("").forEach(function (ch, x) {
        if (ch === ".") return;
        var c = document.createElementNS(SVGNS, "circle");
        c.setAttribute("cx", (x + 0.5) * cell);
        c.setAttribute("cy", (y + top + 0.5) * cell);
        c.setAttribute("r", 2.05);
        c.setAttribute("fill", ch === "*" ? LAMP : "currentColor");
        svg.appendChild(c);
      });
    });
    el.appendChild(svg);
  });

  /* ---------- education: 208 weeks ---------- */
  var weeks = document.getElementById("weeks-grid");
  if (weeks) {
    var wsvg = document.createElementNS(SVGNS, "svg");
    var p = 10;
    wsvg.setAttribute("viewBox", "0 0 " + 52 * p + " " + 4 * p);
    for (var y = 0; y < 4; y++) {
      for (var x = 0; x < 52; x++) {
        var dot = document.createElementNS(SVGNS, "circle");
        dot.setAttribute("cx", (x + 0.5) * p);
        dot.setAttribute("cy", (y + 0.5) * p);
        dot.setAttribute("r", 3.1);
        dot.setAttribute("fill", y === 3 && x === 51 ? LAMP : "currentColor");
        wsvg.appendChild(dot);
      }
    }
    weeks.appendChild(wsvg);
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    var label = copyBtn.querySelector(".copy__label");
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      var done = function () {
        label.textContent = "Copied";
        copyBtn.classList.add("is-done");
        setTimeout(function () {
          label.textContent = "Copy email";
          copyBtn.classList.remove("is-done");
        }, 2200);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, fallback);
      } else fallback();
      function fallback() {
        var t = document.createElement("textarea");
        t.value = email; t.setAttribute("readonly", "");
        t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); done(); } catch (e) { window.location.href = "mailto:" + email; }
        document.body.removeChild(t);
      }
    });
  }

  /* ---------- small details ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // If Google Play ever changes an icon URL, hide the broken image quietly.
  document.querySelectorAll(".app__icon").forEach(function (img) {
    var hide = function () { img.style.display = "none"; };
    if (img.complete && img.naturalWidth === 0 && img.src) hide();
    img.addEventListener("error", hide);
  });
})();
