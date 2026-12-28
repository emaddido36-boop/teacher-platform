/* =========================================================
   منصة ميس منى — تشغيل الصفحة من ملف الإعدادات
   ========================================================= */
(function () {
  "use strict";

  var C = CONFIG;

  /* ---------- أدوات صغيرة ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function $(id) { return document.getElementById(id); }
  function waLink() {
    return "https://wa.me/" + C.contact.phoneIntl;
  }
  function fmt(tpl, map) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return map[k] != null ? map[k] : m;
    });
  }

  /* ---------- الألوان ---------- */
  var root = document.documentElement.style;
  Object.keys(C.theme).forEach(function (k) {
    root.setProperty("--" + k, C.theme[k]);
  });

  /* ---------- العنوان والهوية ---------- */
  document.title = C.brand.pageTitle;
  $("brandMark").textContent = C.brand.logoLetter;
  $("brandName").textContent = C.brand.name;

  /* ---------- الناف بار ---------- */
  var nav = $("mainNav");
  var menuToggle = $("menuToggle");

  C.nav.forEach(function (item) {
    var a = el("a", null, esc(item.label));
    a.href = item.href;
    a.addEventListener("click", function () { closeMenu(); });
    nav.appendChild(a);
  });

  function closeMenu() {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
  menuToggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- الواجهة ---------- */
  $("heroLine1").textContent = C.hero.titleLine1;
  $("heroLine2").textContent = C.hero.titleLine2;
  $("heroText").textContent = C.hero.text;
  $("heroCtaPrimary").textContent = C.hero.ctaPrimary;
  $("heroCtaSecondary").textContent = C.hero.ctaSecondary;

  var tiles = $("heroTiles");
  C.hero.letters.forEach(function (ch, i) {
    var t = el("span", "tile tile-" + (i + 1), esc(ch));
    tiles.appendChild(t);
  });

  /* ---------- الصفوف ---------- */
  $("gradesTitle").textContent = C.grades.title;
  $("gradesSub").textContent = C.grades.subtitle;

  var gradesGrid = $("gradesGrid");
  C.grades.items.forEach(function (g) {
    var card = el("article", "grade-card");
    card.setAttribute("data-color", g.color || "blue");
    card.id = "grade-" + g.n;

    var head = el("div", "grade-head");
    head.appendChild(el("span", "grade-num", esc(g.n)));
    head.appendChild(el("h3", "grade-name", esc(g.name)));
    card.appendChild(head);

    var skills = el("div", "skills");
    C.grades.skills.forEach(function (s) {
      skills.appendChild(el("span", "skill", esc(s)));
    });
    card.appendChild(skills);

    var start = el("a", "grade-start", esc(C.grades.startLabel));
    start.href = "#reviews";
    start.setAttribute("data-grade", g.n);
    card.appendChild(start);

    gradesGrid.appendChild(card);
  });

  /* ---------- المراجعات ---------- */
  $("reviewsTitle").textContent = C.reviews.title;
  $("reviewsSub").textContent = C.reviews.subtitle;

  var reviewsGrid = $("reviewsGrid");
  C.reviews.items.forEach(function (r) {
    var card = el("article", "review-card");
    card.id = "review-" + r.grade;
    card.appendChild(el("h3", "review-name", esc(r.name)));

    var terms = el("div", "review-terms");
    (r.terms || []).forEach(function (t, idx) {
      var soon = !t.url;
      var b = el(soon ? "button" : "a", "term-btn term-" + (idx + 1));
      if (soon) {
        b.type = "button";
      } else {
        b.href = t.url;
        b.target = "_blank";
        b.rel = "noopener";
      }
      b.setAttribute("data-soon", soon ? "true" : "false");
      b.innerHTML =
        "<span>" + esc(t.label) + "</span>" +
        "<span class='term-state'>" + esc(soon ? C.reviews.soonLabel : C.reviews.viewLabel) + "</span>";

      if (soon) {
        b.addEventListener("click", function () {
          toast(r.name + " · " + t.label + " — " + C.reviews.soonMessage);
        });
      }
      terms.appendChild(b);
    });
    card.appendChild(terms);
    reviewsGrid.appendChild(card);
  });

  /* ---------- الفيديوهات ---------- */
  $("videosTitle").textContent = C.videos.title;
  $("videosSub").textContent = C.videos.subtitle;

  var videosGrid = $("videosGrid");
  var videos = C.videos.items || [];
  if (!videos.length) {
    var empty = el("div", "videos-empty");
    empty.appendChild(el("span", "videos-empty-icon", "▶"));
    var txt = el("div");
    txt.appendChild(el("h3", null, esc(C.videos.emptyTitle)));
    txt.appendChild(el("p", null, esc(C.videos.emptyText)));
    empty.appendChild(txt);
    videosGrid.appendChild(empty);
  } else {
    videos.forEach(function (v) {
      var card = el("button", "video-card");
      card.type = "button";
      var thumb = el("div", "video-thumb");
      var img = v.thumb || ("https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg");
      var im = el("img");
      im.src = img;
      im.alt = v.title || "";
      im.loading = "lazy";
      thumb.appendChild(im);
      thumb.appendChild(el("span", "video-play", "▶"));
      if (v.duration) thumb.appendChild(el("span", "video-duration", esc(v.duration)));
      card.appendChild(thumb);
      var meta = el("div", "video-meta");
      meta.appendChild(el("h3", "video-title", esc(v.title || "")));
      card.appendChild(meta);
      card.addEventListener("click", function () { openVideo(v.id); });
      videosGrid.appendChild(card);
    });
  }

  /* ---------- نافذة الفيديو ---------- */
  var modal = $("videoModal");
  var frame = $("videoFrame");
  function openVideo(id) {
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) +
      '?autoplay=1&rel=0" title="فيديو الشرح" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeVideo() {
    frame.innerHTML = "";
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute && e.target.hasAttribute("data-close")) closeVideo();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeVideo();
  });

  /* ---------- الاختبار ---------- */
  var Q = C.quiz;
  var quizCard = $("quizCard");
  var qi = 0, qScore = 0, answered = false;

  $("quizTitle").textContent = Q.title;
  $("quizSub").textContent = Q.subtitle;

  function renderQuestion() {
    answered = false;
    var item = Q.questions[qi];
    quizCard.innerHTML = "";

    var top = el("div", "quiz-top");
    top.appendChild(el("span", null, esc(fmt(Q.questionLabel, { n: qi + 1, total: Q.questions.length }))));
    top.appendChild(el("span", null, esc(fmt(Q.scoreLabel, { score: qScore }))));
    quizCard.appendChild(top);

    var bar = el("div", "quiz-bar");
    var fill = el("i");
    fill.style.width = (qi / Q.questions.length * 100) + "%";
    bar.appendChild(fill);
    quizCard.appendChild(bar);

    quizCard.appendChild(el("p", "quiz-q", esc(item.q)));

    var opts = el("div", "quiz-opts");
    item.options.forEach(function (o, k) {
      var b = el("button", "opt", esc(o));
      b.type = "button";
      b.setAttribute("data-k", k);
      b.addEventListener("click", function () { pick(k); });
      opts.appendChild(b);
    });
    quizCard.appendChild(opts);

    quizCard.appendChild(el("div", "quiz-feedback"));

    var next = el("button", "quiz-next",
      esc(qi === Q.questions.length - 1 ? Q.resultLabel : Q.nextLabel));
    next.type = "button";
    next.disabled = true;
    next.addEventListener("click", function () {
      qi++;
      if (qi < Q.questions.length) renderQuestion(); else renderResult();
    });
    quizCard.appendChild(next);
  }

  function pick(k) {
    if (answered) return;
    answered = true;
    var item = Q.questions[qi];
    var correct = item.correct;
    if (k === correct) qScore++;

    Array.prototype.forEach.call(quizCard.querySelectorAll(".opt"), function (b, j) {
      b.disabled = true;
      if (j === correct) b.classList.add("ok");
      else if (j === k) b.classList.add("no");
    });

    var fb = quizCard.querySelector(".quiz-feedback");
    var good = k === correct;
    fb.className = "quiz-feedback " + (good ? "ok" : "no");
    fb.textContent = (good ? Q.correctPrefix : Q.wrongPrefix) + (item.explain || "");

    quizCard.querySelector(".quiz-next").disabled = false;
  }

  function renderResult() {
    var msg = qScore === Q.questions.length ? Q.messages.perfect
      : qScore >= Math.ceil(Q.questions.length * 0.6) ? Q.messages.good
        : Q.messages.retry;

    quizCard.innerHTML = "";
    var wrap = el("div", "quiz-result");
    var bar = el("div", "quiz-bar");
    var fill = el("i");
    fill.style.width = "100%";
    bar.appendChild(fill);
    wrap.appendChild(bar);

    wrap.appendChild(el("p", "quiz-q", esc(Q.resultTitle)));
    wrap.appendChild(el("div", "quiz-score", esc(qScore + " / " + Q.questions.length)));
    wrap.appendChild(el("p", "quiz-result-msg", esc(msg)));

    var again = el("button", "quiz-restart", esc(Q.restartLabel));
    again.type = "button";
    again.addEventListener("click", function () { qi = 0; qScore = 0; renderQuestion(); });
    wrap.appendChild(again);

    quizCard.appendChild(wrap);
  }

  renderQuestion();

  /* ---------- خدماتنا ---------- */
  $("servicesTitle").textContent = C.services.title;
  $("servicesSub").textContent = C.services.subtitle;

  var servicesGrid = $("servicesGrid");
  C.services.items.forEach(function (s) {
    var card = el("article", "service-card");
    card.setAttribute("data-color", s.color || "teal");

    var art = el("div", "service-art");
    var doc = el("div", "service-doc");
    for (var i = 0; i < 5; i++) doc.appendChild(el("i"));
    art.appendChild(doc);
    card.appendChild(art);

    card.appendChild(el("h3", "service-title", esc(s.title)));
    card.appendChild(el("p", "service-text", esc(s.text)));

    var link = el("a", "service-link", esc(s.url ? C.services.previewLabel : C.services.orderLabel));
    link.href = s.url ? s.url : waLink();
    if (s.url) { link.target = "_blank"; link.rel = "noopener"; }
    else { link.target = "_blank"; link.rel = "noopener"; }
    card.appendChild(link);

    servicesGrid.appendChild(card);
  });

  /* ---------- للمدرسين ---------- */
  $("teachersTitle").textContent = C.teachers.title;
  $("teachersSub").textContent = C.teachers.text;

  var teachersGrid = $("teachersGrid");
  C.teachers.items.forEach(function (t) {
    var item = el("div", "teacher-item");
    item.appendChild(el("span", "teacher-num", esc(t.n)));
    var body = el("div");
    body.appendChild(el("h3", null, esc(t.title)));
    body.appendChild(el("p", null, esc(t.text)));
    item.appendChild(body);
    teachersGrid.appendChild(item);
  });

  var tCta = $("teachersCta");
  tCta.textContent = C.teachers.cta;
  tCta.href = waLink();

  /* ---------- تواصل ---------- */
  $("contactTitle").textContent = C.contact.title;
  $("contactText").textContent = C.contact.text;
  $("contactPhoneLabel").textContent = C.contact.phoneLabel;
  var phone = $("contactPhone");
  phone.textContent = C.contact.phone;
  phone.href = "tel:+" + C.contact.phoneIntl;
  var cwa = $("contactWhatsapp");
  cwa.textContent = C.contact.whatsappLabel;
  cwa.href = waLink();

  /* ---------- الفوتر ---------- */
  $("footerCopy").textContent = C.footer.copyright;
  var credit = $("footerCredit");
  credit.textContent = C.footer.creditText;
  credit.href = C.footer.creditUrl;

  /* ---------- التوست ---------- */
  var toastEl = $("toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 4200);
  }

  /* ---------- زر «ابدأ» في كارت الصف ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest(".grade-start") : null;
    if (!a) return;
    e.preventDefault();
    var n = a.getAttribute("data-grade");
    var target = document.getElementById("review-" + n);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    Array.prototype.forEach.call(document.querySelectorAll(".review-card"), function (c) {
      c.classList.remove("is-target");
    });
    target.classList.add("is-target");
    setTimeout(function () { target.classList.remove("is-target"); }, 2600);
  });

  /* ---------- تفعيل لينك القسم الحالي ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll("a"));

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = "#" + en.target.id;
        navLinks.forEach(function (l) {
          l.classList.toggle("active", l.getAttribute("href") === id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }
})();
