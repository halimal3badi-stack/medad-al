/* مِداد الحق — سكربت خفيف للتفاعل (بدون مكتبات خارجية) */
(function () {
  "use strict";

  /* إعدادات نموذج التواصل: ضع رابط خدمة (مثل Formspree) هنا لإرسال حقيقي من الموقع.
     إن تُرك فارغًا يُجهَّز البريد في تطبيق البريد لدى الزائر. */
  var FORM_ENDPOINT = "";
  var CONTACT_EMAIL = "halimal3badi@gmail.com";

  /* قائمة الجوال */
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.querySelector(".mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  /* إغلاق قائمة الجوال عند تكبير الشاشة */
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 993 && mobileNav) {
      mobileNav.classList.remove("is-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  });

  /* زر العودة إلى الأعلى */
  var backToTop = document.querySelector("#back-to-top");
  if (backToTop) {
    var toggleBackToTop = function () {
      if (window.scrollY > 480) {
        backToTop.classList.add("is-visible");
      } else {
        backToTop.classList.remove("is-visible");
      }
    };
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* التحقق من نموذج التواصل */
  var form = document.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.querySelector("#form-status");
      var required = form.querySelectorAll("[required]");
      var valid = true;

      /* حماية من الرسائل الآلية (Honeypot): إذا امتلأ الحقل المخفي، تجاهل الإرسال بصمت */
      var honeypot = form.querySelector("#website");
      if (honeypot && honeypot.value.trim() !== "") {
        return;
      }

      required.forEach(function (field) {
        var empty = field.type === "checkbox" ? !field.checked : !field.value.trim();
        if (empty) {
          valid = false;
          field.style.borderColor = "#7A2E2E";
        } else {
          field.style.borderColor = "";
        }
      });

      var email = form.querySelector("#email");
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        valid = false;
        email.style.borderColor = "#7A2E2E";
      }

      if (!status) return;
      status.classList.remove("is-success", "is-error");

      if (valid) {
        var data = {};
        ["name", "email", "phone", "subject", "message"].forEach(function (k) {
          var el = form.querySelector("#" + k);
          data[k] = el ? (el.tagName === "SELECT" ? el.options[el.selectedIndex].text : el.value.trim()) : "";
        });
        if (FORM_ENDPOINT) {
          fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(data)
          }).then(function (r) {
            if (!r.ok) throw new Error("send failed");
            status.textContent = "شكرًا لتواصلكم معنا. تم استلام رسالتكم.";
            status.classList.add("is-success");
            form.reset();
          }).catch(function () {
            status.textContent = "تعذّر إرسال الرسالة، يرجى المحاولة لاحقًا أو مراسلتنا على البريد الإلكتروني مباشرة.";
            status.classList.add("is-error");
          });
        } else {
          var body = "الاسم: " + data.name + "\nالبريد: " + data.email + "\nالهاتف: " + data.phone + "\n\n" + data.message;
          window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(data.subject + " — مِداد الحق") + "&body=" + encodeURIComponent(body);
          status.textContent = "تم تجهيز رسالتكم في تطبيق البريد لديكم؛ يرجى الضغط على «إرسال» هناك لإتمام الإرسال.";
          status.classList.add("is-success");
        }
      } else {
        status.textContent = "يرجى تعبئة الحقول المطلوبة بصورة صحيحة قبل الإرسال.";
        status.classList.add("is-error");
      }
      status.setAttribute("tabindex", "-1");
      status.focus();
    });
  }

  /* أزرار المشاركة */
  var pageUrl = window.location.href.split("#")[0];
  document.querySelectorAll(".share-btn").forEach(function (btn) {
    var icon = btn.querySelector("i");
    var cls = icon ? icon.className : "";
    if (cls.indexOf("facebook") > -1) {
      btn.href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(pageUrl);
      btn.target = "_blank"; btn.rel = "noopener noreferrer";
    } else if (cls.indexOf("twitter") > -1) {
      btn.href = "https://twitter.com/intent/tweet?url=" + encodeURIComponent(pageUrl) + "&text=" + encodeURIComponent(document.title);
      btn.target = "_blank"; btn.rel = "noopener noreferrer";
    } else if (cls.indexOf("fa-link") > -1) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(pageUrl).then(function () { btn.setAttribute("title", "تم نسخ الرابط"); });
        }
      });
    }
  });

  /* تمييز التبويب الحالي في الشريط السفلي */
  var here = (location.pathname.split("/").pop() || "index.html");
  document.querySelectorAll(".tabbar a").forEach(function (a) {
    var h = a.getAttribute("href");
    var isArticle = here.indexOf("article-") === 0;
    if (h === here) a.classList.add("is-active");
    else if (isArticle) {
      var cur = document.querySelector(".breadcrumb a[href^='category-']");
      if (cur && cur.getAttribute("href") === h) a.classList.add("is-active");
    }
  });

  /* البحث في المقالات */
  var searchInput = document.querySelector("#site-search");
  var resultsBox = document.querySelector("#search-results");
  if (searchInput && resultsBox && window.MIDAD_ARTICLES) {
    var norm = function (s) {
      return s.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
    };
    var render = function () {
      var q = norm(searchInput.value.trim());
      if (q.length < 2) { resultsBox.hidden = true; resultsBox.innerHTML = ""; return; }
      var words = q.split(/\s+/);
      var hits = window.MIDAD_ARTICLES.filter(function (a) {
        var hay = norm(a.t + " " + a.c);
        return words.every(function (w) { return hay.indexOf(w) > -1; });
      }).slice(0, 8);
      resultsBox.innerHTML = hits.length
        ? hits.map(function (a) { return '<a href="' + a.u + '"><small>' + a.c + '</small>' + a.t + '</a>'; }).join("")
        : '<div class="none">لا توجد نتائج مطابقة، جرّب كلمة أخرى.</div>';
      resultsBox.hidden = false;
    };
    searchInput.addEventListener("input", render);
    searchInput.addEventListener("focus", render);
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".search-box")) resultsBox.hidden = true;
    });
  }

  /* سنة التذييل التلقائية */
  var yearEl = document.querySelector("#current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* تاريخ اليوم الحي في نشرة الصفحة الرئيسية */
  var liveDateEl = document.querySelector("#live-date");
  if (liveDateEl) {
    var arJOOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    liveDateEl.textContent = "عدد اليوم — " + new Date().toLocaleDateString("ar-JO", arJOOptions);
  }
})();
