/* 動きまわり(ヘッダー、視差、カウントダウン、スクロール表示、メニュー)。内容は index.html に直接書いてあります。 */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".progress");
  var hero = document.querySelector(".hero");
  var kvLines = document.querySelectorAll(".kv span");

  // ── カウントダウン(日本時間の日付で数える) ─────────────
  function daysUntil(y, m, d) {
    var jst = new Date(Date.now() + 9 * 3600e3);
    var today = Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate());
    return Math.round((Date.UTC(y, m - 1, d) - today) / 864e5);
  }
  function setCount(el, prefix, n, todayText) {
    if (!el) return;
    if (n > 0) el.innerHTML = prefix + " あと<b>" + n + "</b>日";
    else if (n === 0) el.innerHTML = "<b>" + todayText + "</b>";
    else return;
    el.hidden = false;
  }
  setCount(document.getElementById("countdown"), "開催まで", daysUntil(2026, 11, 29), "本日開催!");

  // ── テロップ帯:画面がどれだけ広くても途切れないよう文言をくり返して埋める。
  //    黄色テープは虎柄(20px周期)がループの継ぎ目でずれないよう、幅を20pxの倍数にそろえる。
  //    流れる速さは画面幅によらず一定(px/秒)。速すぎたら TAPE_SPEED の数字を下げる ──
  var TAPE_SPEED = { front: 32, back: 22 };
  function fitTape() {
    document.querySelectorAll(".tape-row").forEach(function (row) {
      var need = row.offsetWidth;
      var front = row.classList.contains("tape-front");
      var w = 0;
      row.querySelectorAll(".tape-track > span").forEach(function (s) {
        if (!s.dataset.unit) s.dataset.unit = s.innerHTML;
        s.style.width = "";
        s.innerHTML = s.dataset.unit;
        for (var n = 0; s.offsetWidth < need && n < 20; n++) s.innerHTML += s.dataset.unit;
        if (front) s.style.width = Math.ceil(s.offsetWidth / 20) * 20 + "px";
        w = s.offsetWidth;
      });
      row.querySelector(".tape-track").style.animationDuration = (w / (front ? TAPE_SPEED.front : TAPE_SPEED.back)).toFixed(1) + "s";
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTape); else fitTape();
  window.addEventListener("resize", fitTape);

  // ── スクロール連動(ヘッダー・進捗バー・題字の視差) ──
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 40);
    progress.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);

    if (!reduce) {
      var hh = hero.offsetHeight;
      if (y < hh) {
        // 3段の FLY!! を上の段ほど速く上へ逃がして奥行きを出す(下の情報には重ならない)
        kvLines.forEach(function (el, i) { el.style.translate = "0 " + (-y * (0.18 - i * 0.06)).toFixed(1) + "px"; });
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // ── スクロールに合わせたふわっと表示 ─────────────────
  var targets = document.querySelectorAll(
    ".sec-title, .about .lead, .about-img, .infobar li, .timetable li, .soon," +
    ".entry .lead, .deadline, .entry-card, .map, .venue, .routes li, .access-grid .btn," +
    ".feedback-inner > div, .org-name, .links li, .footer-kv"
  );
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", Math.min(i, 4) * 0.05 + "s");
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  // ── いま見ているセクションをメニューで強調 ───────────────
  var navLinks = document.querySelectorAll(".nav a:not(.nav-cta)");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["top", "about", "program", "entry", "access"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }

  // ── 押せない状態のボタンは何も起きないようにする ─────────
  document.querySelectorAll(".btn.is-disabled").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); });
  });

  // ── スマホ用メニュー(全画面) ──────────────────────
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (btn && nav) {
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }
})();
