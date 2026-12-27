/* QingKong Environmental — interactions */
(function () {
  "use strict";

  // Sticky header shadow
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      toggle.classList.toggle("open");
      nav.classList.toggle("open");
    });
  }

  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.parentElement;
      var answer = item.querySelector(".faq-a");
      var isOpen = item.classList.contains("open");
      // close siblings
      item.parentElement.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  // Footer year
  document.querySelectorAll(".js-year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- SEO injections (structured data, OG, favicon, lazy load) ---------- */
(function () {
  "use strict";
  var SITE_URL = "https://www.szqingkong.com";

  // Favicon
  var icon = document.createElement("link");
  icon.rel = "icon";
  icon.type = "image/png";
  icon.href = relativeTo("assets/img/favicon.png");
  document.head.appendChild(icon);
  var apple = document.createElement("link");
  apple.rel = "apple-touch-icon";
  apple.href = relativeTo("assets/img/apple-touch-icon.png");
  document.head.appendChild(apple);

  function pageDepth() {
    var p = location.pathname;
    return (p.indexOf("/products/") > -1 || p.indexOf("/articles/") > -1) ? "../" : "";
  }
  function relativeTo(path) { return pageDepth() + path; }

  // Open Graph / Twitter Card
  var desc = document.querySelector('meta[name="description"]');
  var ogImage = document.querySelector(".split-media img, .card-img img, .article-body img");
  var ogImgSrc = ogImage
    ? ogImage.getAttribute("src").replace(/^(\.\.\/)+/, "")
    : "assets/img/og-cover.jpg";
  var ogTags = [
    ["og:type", "website"],
    ["og:site_name", "QingKong Environmental"],
    ["og:title", document.title],
    ["og:description", desc ? desc.content : ""],
    ["og:url", location.href],
    ["og:image", SITE_URL + "/" + ogImgSrc]
  ];
  ogTags.forEach(function (t) {
    var m = document.createElement("meta");
    m.setAttribute("property", t[0]);
    m.setAttribute("content", t[1]);
    document.head.appendChild(m);
  });
  var tw = document.createElement("meta");
  tw.name = "twitter:card";
  tw.content = "summary_large_image";
  document.head.appendChild(tw);

  // Organization structured data (all pages)
  var org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Suzhou Qingkong Environmental Protection Technology Co., Ltd.",
    "alternateName": "QingKong Environmental",
    "url": SITE_URL,
    "logo": SITE_URL + "/assets/img/og-cover.jpg",
    "email": "jiake.chen@foxmail.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "3F-B, Zhongtian Building, Kunshan Development Zone",
      "addressLocality": "Suzhou",
      "addressRegion": "Jiangsu",
      "addressCountry": "CN"
    }
  };
  injectJsonLd(org);

  // Breadcrumb structured data (from .breadcrumb markup)
  var crumbs = document.querySelectorAll(".breadcrumb a");
  if (crumbs.length) {
    var items = [];
    crumbs.forEach(function (a, i) {
      items.push({
        "@type": "ListItem",
        "position": i + 1,
        "name": a.textContent.trim(),
        "item": SITE_URL + "/" + a.getAttribute("href").replace(/^\.\.\//, "")
      });
    });
    var lastCrumb = document.querySelector(".breadcrumb");
    var current = lastCrumb.textContent.split("/").pop().trim();
    if (current) {
      items.push({ "@type": "ListItem", "position": items.length + 1, "name": current });
    }
    injectJsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items });
  }

  // FAQ structured data (from .faq accordion markup)
  var faqItems = document.querySelectorAll(".faq-item");
  if (faqItems.length) {
    var entities = [];
    faqItems.forEach(function (item) {
      var q = item.querySelector(".faq-q");
      var a = item.querySelector(".faq-a p");
      if (q && a) {
        entities.push({ "@type": "Question", "name": q.textContent.trim(), "acceptedAnswer": { "@type": "Answer", "text": a.textContent.trim() } });
      }
    });
    if (entities.length) {
      injectJsonLd({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": entities });
    }
  }

  // Lazy-load only below-the-fold images; above-the-fold images load eagerly with high priority
  var vh = window.innerHeight || 800;
  document.querySelectorAll("img").forEach(function (img) {
    if (img.getBoundingClientRect().top < vh) {
      img.setAttribute("fetchpriority", "high");
      img.setAttribute("decoding", "async");
    } else {
      img.setAttribute("loading", "lazy");
      img.setAttribute("decoding", "async");
    }
  });

  function injectJsonLd(obj) {
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }
})();

// Floating Get a Quote button — navigates to the contact page (injected on every page)
  var fab = document.createElement("button");
  fab.className = "quote-fab";
  fab.setAttribute("aria-label", "Get a Quote");
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    "<span>Get a Quote</span>";
  document.body.appendChild(fab);

  fab.addEventListener("click", function () {
    // reuse the header nav's contact link so the relative path is always correct
    var navContact = document.querySelector('.main-nav a[href*="contact.html"]');
    window.location.href = navContact ? navContact.getAttribute("href") : "contact.html";
  });
})();

// Visitor tracking beacon (1x1 gif, fire-and-forget, no page slowdown)
try {
  var _tk = new Image();
  _tk.src = "https://track.qingkongenv.com/hit?page=" +
    encodeURIComponent(location.pathname) +
    "&ref=" + encodeURIComponent(document.referrer || "direct");
} catch (e) { /* tracking is best-effort */ }
