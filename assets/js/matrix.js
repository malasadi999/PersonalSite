/* ==========================================================
   DotBoard: a tiny dot-matrix (LED sign) renderer on <canvas>
   No dependencies. Exposes window.DotBoard.
   ========================================================== */
(function () {
  "use strict";

  // 5x7 glyphs ('#' = lit). Narrow glyphs keep their own width.
  var G = {
    "A": [".###.","#...#","#...#","#####","#...#","#...#","#...#"],
    "B": ["####.","#...#","#...#","####.","#...#","#...#","####."],
    "C": [".###.","#...#","#....","#....","#....","#...#",".###."],
    "D": ["###..","#..#.","#...#","#...#","#...#","#..#.","###.."],
    "E": ["#####","#....","#....","####.","#....","#....","#####"],
    "F": ["#####","#....","#....","####.","#....","#....","#...."],
    "G": [".###.","#...#","#....","#.###","#...#","#...#",".####"],
    "H": ["#...#","#...#","#...#","#####","#...#","#...#","#...#"],
    "I": ["###",".#.",".#.",".#.",".#.",".#.","###"],
    "J": ["..###","...#.","...#.","...#.","...#.","#..#.",".##.."],
    "K": ["#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"],
    "L": ["#....","#....","#....","#....","#....","#....","#####"],
    "M": ["#...#","##.##","#.#.#","#.#.#","#...#","#...#","#...#"],
    "N": ["#...#","#...#","##..#","#.#.#","#..##","#...#","#...#"],
    "O": [".###.","#...#","#...#","#...#","#...#","#...#",".###."],
    "P": ["####.","#...#","#...#","####.","#....","#....","#...."],
    "Q": [".###.","#...#","#...#","#...#","#.#.#","#..#.",".##.#"],
    "R": ["####.","#...#","#...#","####.","#.#..","#..#.","#...#"],
    "S": [".####","#....","#....",".###.","....#","....#","####."],
    "T": ["#####","..#..","..#..","..#..","..#..","..#..","..#.."],
    "U": ["#...#","#...#","#...#","#...#","#...#","#...#",".###."],
    "V": ["#...#","#...#","#...#","#...#","#...#",".#.#.","..#.."],
    "W": ["#...#","#...#","#...#","#.#.#","#.#.#","#.#.#",".#.#."],
    "X": ["#...#","#...#",".#.#.","..#..",".#.#.","#...#","#...#"],
    "Y": ["#...#","#...#","#...#",".#.#.","..#..","..#..","..#.."],
    "Z": ["#####","....#","...#.","..#..",".#...","#....","#####"],
    "0": [".###.","#...#","#..##","#.#.#","##..#","#...#",".###."],
    "1": ["..#..",".##..","..#..","..#..","..#..","..#..",".###."],
    "2": [".###.","#...#","....#","...#.","..#..",".#...","#####"],
    "3": ["#####","...#.","..#..","...#.","....#","#...#",".###."],
    "4": ["...#.","..##.",".#.#.","#..#.","#####","...#.","...#."],
    "5": ["#####","#....","####.","....#","....#","#...#",".###."],
    "6": ["..##.",".#...","#....","####.","#...#","#...#",".###."],
    "7": ["#####","....#","...#.","..#..",".#...",".#...",".#..."],
    "8": [".###.","#...#","#...#",".###.","#...#","#...#",".###."],
    "9": [".###.","#...#","#...#",".####","....#","...#.",".##.."],
    " ": ["...","...","...","...","...","...","..."],
    ".": [".",".",".",".",".",".","#"],
    ",": ["..","..","..","..","..",".#","#."],
    "!": ["#","#","#","#","#",".","#"],
    "?": [".###.","#...#","....#","...#.","..#..",".....","..#.."],
    "-": ["....","....","....","####","....","....","...."],
    "'": ["#","#",".",".",".",".","."],
    ":": [".",".","#",".",".","#","."],
    "&": [".##..","#..#.","#.#..",".#...","#.#.#","#..#.",".##.#"],
    "@": [".###.","#...#","#.###","#.#.#","#.###","#....",".####"],
    "/": ["....#","...#.","...#.","..#..",".#...",".#...","#...."],
    "+": [".....","..#..","..#..","#####","..#..","..#..","....."],
    "#": [".#.#.",".#.#.","#####",".#.#.","#####",".#.#.",".#.#."],
    "*": [".....","#.#.#",".###.","#####",".###.","#.#.#","....."],
    "•": [".....",".....",".###.",".###.",".###.",".....","....."] // bullet
  };

  var GLYPH_H = 7;

  // Text -> array of column bitmasks (bit r = row r lit)
  function textToColumns(text) {
    var cols = [];
    var chars = String(text || "").toUpperCase()
      .replace(/[‘’]/g, "'")
      .replace(/[–—]/g, "-")
      .split("");
    chars.forEach(function (ch, i) {
      var g = G[ch];
      if (!g) return;
      var w = g[0].length;
      for (var x = 0; x < w; x++) {
        var mask = 0;
        for (var y = 0; y < GLYPH_H; y++) if (g[y].charAt(x) === "#") mask |= (1 << y);
        cols.push(mask);
      }
      if (i < chars.length - 1) cols.push(0); // letter spacing
    });
    return cols;
  }

  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function mix(a, b, t) {
    return {
      r: Math.round(a.r + (b.r - a.r) * t),
      g: Math.round(a.g + (b.g - a.g) * t),
      b: Math.round(a.b + (b.b - a.b) * t)
    };
  }
  function rgba(c, a) { return "rgba(" + c.r + "," + c.g + "," + c.b + "," + a + ")"; }

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function DotBoard(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pad = opts.padRows != null ? opts.padRows : 2;
    this.speed = opts.speed || 14;          // columns per second
    this.color = opts.color || "#FFB547";
    this.bg = opts.background || "#08101C";
    this.gap = opts.gap || 12;              // blank columns between repeats
    this.powerOn = opts.powerOn !== false && !reduceMotion;
    this.staticCandidates = opts.staticText || null;
    this.interactive = opts.interactive !== false;
    this.offset = 0;
    this.power = this.powerOn ? 0 : 1;
    this.hover = null;                      // {x, y, a}
    this.running = false;
    this.visible = true;
    this.last = 0;
    this.startedAt = 0;
    this.setText(opts.text || "");
    this._bind();
    this.resize();
  }

  DotBoard.prototype.setText = function (text) {
    this.text = text;
    this.columns = textToColumns(text);
    this.dirty = true;
  };

  DotBoard.prototype.setColor = function (hex) {
    this.color = hex;
    this._sprites();
    this.dirty = true;
  };

  DotBoard.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(1, rect.width), h = Math.max(1, rect.height);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.w = w; this.h = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.rows = GLYPH_H + this.pad * 2;
    this.pitch = h / this.rows;
    this.cols = Math.max(1, Math.floor(w / this.pitch));
    this.ox = (w - this.cols * this.pitch) / 2;   // center the grid
    // stable per-dot jitter for the power-on sweep
    this.delays = new Float32Array(this.cols * this.rows);
    for (var i = 0; i < this.delays.length; i++) {
      var c = i % this.cols;
      this.delays[i] = (c / this.cols) * 900 + Math.random() * 260;
    }
    this._sprites();
    this.dirty = true;
    if (!this.running) this.draw(performance.now());
  };

  // Pre-render lit / unlit dots once per size+color for speed.
  DotBoard.prototype._sprites = function () {
    var p = this.pitch * this.dpr;
    var size = Math.ceil(p * 2);
    var c = hexToRgb(this.color);
    var white = { r: 255, g: 255, b: 255 };

    var on = document.createElement("canvas");
    on.width = on.height = size;
    var o = on.getContext("2d");
    var cx = size / 2;
    var glow = o.createRadialGradient(cx, cx, 0, cx, cx, p * 0.95);
    glow.addColorStop(0, rgba(c, 0.38));
    glow.addColorStop(0.45, rgba(c, 0.12));
    glow.addColorStop(1, rgba(c, 0));
    o.fillStyle = glow;
    o.fillRect(0, 0, size, size);
    var core = o.createRadialGradient(cx - p * 0.08, cx - p * 0.1, 0, cx, cx, p * 0.36);
    core.addColorStop(0, rgba(mix(c, white, 0.65), 1));
    core.addColorStop(0.55, rgba(c, 1));
    core.addColorStop(1, rgba(mix(c, { r: 0, g: 0, b: 0 }, 0.15), 1));
    o.fillStyle = core;
    o.beginPath(); o.arc(cx, cx, p * 0.36, 0, Math.PI * 2); o.fill();
    this.onSprite = on;

    var off = document.createElement("canvas");
    off.width = off.height = size;
    var f = off.getContext("2d");
    f.fillStyle = "rgba(160,180,210,0.075)";
    f.beginPath(); f.arc(cx, cx, p * 0.33, 0, Math.PI * 2); f.fill();
    this.offSprite = off;

    var hov = document.createElement("canvas");
    hov.width = hov.height = size;
    var hv = hov.getContext("2d");
    hv.fillStyle = rgba(c, 0.55);
    hv.beginPath(); hv.arc(cx, cx, p * 0.33, 0, Math.PI * 2); hv.fill();
    this.hoverSprite = hov;
    this.spriteSize = size;
  };

  DotBoard.prototype._litAt = function (c, r) {
    var gr = r - this.pad;
    if (gr < 0 || gr >= GLYPH_H) return false;
    var mask = this._colMask(c);
    return (mask >> gr) & 1;
  };

  DotBoard.prototype._colMask = function (c) {
    var cols = this.columns;
    if (!cols.length) return 0;
    if (this.mode === "static") {
      var start = Math.floor((this.cols - this.staticCols.length) / 2);
      var i = c - start;
      return (i >= 0 && i < this.staticCols.length) ? this.staticCols[i] : 0;
    }
    var gap = Math.max(this.gap, this.cols - cols.length + 6);
    var tape = cols.length + gap;
    var pos = Math.floor(this.offset) + c - this.cols; // text enters from the right
    var idx = ((pos % tape) + tape) % tape;
    return idx < cols.length ? cols[idx] : 0;
  };

  DotBoard.prototype._pickStatic = function () {
    var list = this.staticCandidates || [this.text];
    for (var i = 0; i < list.length; i++) {
      var cols = textToColumns(list[i]);
      if (cols.length <= this.cols - 2) return cols;
    }
    return textToColumns(list[list.length - 1]).slice(0, this.cols);
  };

  DotBoard.prototype.draw = function (now) {
    var ctx = this.ctx, d = this.dpr, p = this.pitch;
    if (reduceMotion) {
      this.mode = "static";
      this.staticCols = this._pickStatic();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.bg;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    var s = this.spriteSize, half = s / 2;
    var elapsed = now - this.startedAt;
    var powering = this.power < 1;
    var hv = this.hover;
    var hr = p * 3.2;

    // pass 1: unlit dots
    for (var c = 0; c < this.cols; c++) {
      var x = (this.ox + (c + 0.5) * p) * d;
      for (var r = 0; r < this.rows; r++) {
        var y = (r + 0.5) * p * d;
        var a = 1;
        if (powering) a = Math.min(1, Math.max(0, (elapsed - this.delays[r * this.cols + c] + 300) / 200));
        ctx.globalAlpha = a;
        ctx.drawImage(this.offSprite, x - half, y - half);
        if (hv && hv.a > 0) {
          var dx = this.ox + (c + 0.5) * p - hv.x, dy = (r + 0.5) * p - hv.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < hr) {
            ctx.globalAlpha = (1 - dist / hr) * 0.55 * hv.a;
            ctx.drawImage(this.hoverSprite, x - half, y - half);
          }
        }
      }
    }
    // pass 2: lit dots (drawn after so glows overlap correctly)
    ctx.globalCompositeOperation = "lighter";
    for (c = 0; c < this.cols; c++) {
      var mask = this._colMask(c);
      if (!mask) continue;
      x = (this.ox + (c + 0.5) * p) * d;
      for (r = this.pad; r < this.pad + GLYPH_H; r++) {
        if (!((mask >> (r - this.pad)) & 1)) continue;
        y = (r + 0.5) * p * d;
        a = 1;
        if (powering) a = Math.min(1, Math.max(0, (elapsed - this.delays[r * this.cols + c]) / 220));
        if (a <= 0) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(this.onSprite, x - half, y - half);
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    this.dirty = false;
  };

  DotBoard.prototype._loop = function (now) {
    if (!this.running) return;
    var dt = Math.min(64, now - (this.last || now));
    this.last = now;
    var prevCol = Math.floor(this.offset);

    if (this.power < 1) {
      this.power = Math.min(1, (now - this.startedAt) / 1500);
      this.dirty = true;
    } else if (!reduceMotion) {
      this.offset += (this.speed * dt) / 1000;
      if (Math.floor(this.offset) !== prevCol) this.dirty = true;
    }
    if (this.hover) {
      var target = this.hover.active ? 1 : 0;
      var na = this.hover.a + (target - this.hover.a) * Math.min(1, dt / 120);
      if (Math.abs(na - this.hover.a) > 0.002) this.dirty = true;
      this.hover.a = na;
      if (!this.hover.active && na < 0.01) { this.hover = null; this.dirty = true; }
    }
    if (this.dirty) this.draw(now);
    this.raf = requestAnimationFrame(this._loop.bind(this));
  };

  DotBoard.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    var now = performance.now();
    if (!this.startedAt) {
      this.startedAt = now;
      // start with the message already partly on the board after power-on
      this.offset = this.powerOn ? 0 : this.cols * 0.15;
    }
    this.last = now;
    this.raf = requestAnimationFrame(this._loop.bind(this));
  };

  DotBoard.prototype.stop = function () {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  };

  DotBoard.prototype._bind = function () {
    var self = this;
    if ("ResizeObserver" in window) {
      var t;
      new ResizeObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { self.resize(); }, 60);
      }).observe(this.canvas);
    } else {
      window.addEventListener("resize", function () { self.resize(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
        if (self.visible && !document.hidden) self.start(); else self.stop();
      }, { threshold: 0 }).observe(this.canvas);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) self.stop(); else if (self.visible) self.start();
    });
    if (this.interactive) {
      var move = function (e) {
        var r = self.canvas.getBoundingClientRect();
        var a = self.hover ? self.hover.a : 0;
        self.hover = { x: e.clientX - r.left, y: e.clientY - r.top, a: a, active: true };
        self.dirty = true;
        if (reduceMotion) { self.hover.a = 1; self.draw(performance.now()); }
      };
      var leave = function () {
        if (!self.hover) return;
        self.hover.active = false;
        if (reduceMotion) { self.hover = null; self.draw(performance.now()); }
      };
      this.canvas.addEventListener("pointermove", move);
      this.canvas.addEventListener("pointerdown", move);
      this.canvas.addEventListener("pointerleave", leave);
      this.canvas.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") leave(); });
      this.canvas.addEventListener("pointercancel", leave);
    }
  };

  DotBoard.textToColumns = textToColumns;
  DotBoard.reduceMotion = reduceMotion;
  window.DotBoard = DotBoard;
})();
