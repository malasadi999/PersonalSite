(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- theme toggle ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  function syncThemeLabel() {
    var dark = root.classList.contains("dark");
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0b0f19" : "#ffffff");
  }
  if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener("click", function () {
      root.classList.toggle("dark");
      try { localStorage.setItem("theme", root.classList.contains("dark") ? "dark" : "light"); } catch (e) {}
      syncThemeLabel();
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById("menu-toggle");
  var menu = document.getElementById("mobile-menu");
  function closeMenu() {
    menu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.addEventListener("click", function (e) { if (e.target.tagName === "A") closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { closeMenu(); menuBtn.focus(); } });
  }

  /* ---------- navbar, active link pill, progress, back-to-top ---------- */
  var navbar = document.getElementById("navbar");
  var toTop = document.getElementById("to-top");
  var progress = document.getElementById("progress");
  var indicator = document.querySelector(".nav__indicator");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var activeIndex = -2;

  function moveIndicator(i) {
    if (!indicator) return;
    if (i < 0) { indicator.style.opacity = "0"; return; }
    var a = links[i];
    indicator.style.width = a.offsetWidth + "px";
    indicator.style.transform = "translateX(" + a.offsetLeft + "px)";
    indicator.style.opacity = "1";
  }

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle("is-scrolled", y > 10);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";

    var current = -1;
    var line = window.innerHeight * 0.4;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) current = i; });
    if (y >= max - 4) current = sections.length - 1;
    if (current !== activeIndex) {
      activeIndex = current;
      links.forEach(function (a, i) {
        var on = i === current;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      moveIndicator(current);
    }
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { requestAnimationFrame(function () { onScroll(); ticking = false; }); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", function () { moveIndicator(activeIndex); onScroll(); });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });

    var reveal = function (selector, variant) {
      document.querySelectorAll(selector).forEach(function (el) {
        el.classList.add("reveal");
        if (variant) el.classList.add("reveal--" + variant);
        io.observe(el);
      });
    };
    reveal(".section__head");
    reveal(".about__card", "left");
    reveal(".about__text", "right");
    reveal(".timeline__head");
    reveal(".timeline__item", "scale");
    reveal(".contact__info", "left");
    reveal(".contact__form", "right");
    reveal(".footer__grid");

    // stagger children of grids and lists
    document.querySelectorAll("[data-stagger]").forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.transitionDelay = (i * 110) + "ms";
      });
      // once revealed, clear delays so hover effects respond instantly
      group.addEventListener("transitionend", function clear(e) {
        if (e.propertyName !== "opacity") return;
        Array.prototype.forEach.call(group.children, function (child) { child.style.transitionDelay = ""; });
        group.removeEventListener("transitionend", clear);
      });
      io.observe(group);
    });

    // stagger the education items
    document.querySelectorAll(".timeline__item").forEach(function (el, i) { el.style.setProperty("--rd", (i * 140) + "ms"); });
  } else {
    document.querySelectorAll("[data-stagger]").forEach(function (g) { g.classList.add("is-in"); });
  }

  /* ---------- contact form: opens the visitor's email app ---------- */
  var form = document.getElementById("contact-form");
  var errorEl = document.getElementById("cf-error");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var message = form.message.value.trim();
      var problem = "";
      if (!name) problem = "Please enter your name.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = "Please enter a valid email address.";
      else if (!message) problem = "Please write a short message.";
      if (problem) {
        errorEl.textContent = problem;
        errorEl.hidden = false;
        return;
      }
      errorEl.hidden = true;
      var subject = "Website inquiry from " + name;
      var body = message + "\n\n" + name + "\n" + email;
      window.location.href = "mailto:malasadi277@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
