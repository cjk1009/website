/* QingKong Environmental — interactions */
(() => {
  "use strict";

  // Sticky header shadow
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    // apply initial state after first paint to avoid a forced synchronous layout
    requestAnimationFrame(onScroll);
  }

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      toggle.classList.toggle("open");
      nav.classList.toggle("open");
    });
  }

  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const answer = item.querySelector(".faq-a");
      const isOpen = item.classList.contains("open");
      // close siblings
      item.parentElement.querySelectorAll(".faq-item.open").forEach((other) => {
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
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- SEO injections (structured data, OG, favicon, lazy load) ---------- */
  const SITE_URL = "https://qingkongenv.com";

  const injectJsonLd = (obj) => {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  };

  const pageDepth = () =>
    location.pathname.includes("/products/") || location.pathname.includes("/articles/") ? "../" : "";
  const relativeTo = (path) => pageDepth() + path;

  // Favicon
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.type = "image/png";
  icon.href = relativeTo("assets/img/favicon.png");
  document.head.appendChild(icon);
  const apple = document.createElement("link");
  apple.rel = "apple-touch-icon";
  apple.href = relativeTo("assets/img/apple-touch-icon.png");
  document.head.appendChild(apple);

  // Open Graph / Twitter Card
  const desc = document.querySelector('meta[name="description"]');
  const ogImage = document.querySelector(".split-media img, .card-img img, .article-body img");
  const ogImgSrc = ogImage
    ? ogImage.getAttribute("src").replace(/^(\.\.\/)+/, "")
    : "assets/img/og-cover.jpg";
  [
    ["og:type", "website"],
    ["og:site_name", "QingKong Environmental"],
    ["og:title", document.title],
    ["og:description", desc ? desc.content : ""],
    ["og:url", location.href],
    ["og:image", `${SITE_URL}/${ogImgSrc}`],
  ].forEach(([property, content]) => {
    const m = document.createElement("meta");
    m.setAttribute("property", property);
    m.setAttribute("content", content);
    document.head.appendChild(m);
  });
  const tw = document.createElement("meta");
  tw.name = "twitter:card";
  tw.content = "summary_large_image";
  document.head.appendChild(tw);

  // Organization structured data (all pages)
  injectJsonLd({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Suzhou Qingkong Environmental Protection Technology Co., Ltd.",
    alternateName: "QingKong Environmental",
    url: SITE_URL,
    logo: `${SITE_URL}/assets/img/og-cover.jpg`,
    email: "jiake.chen@foxmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "3F-B, Zhongtian Building, Kunshan Development Zone",
      addressLocality: "Suzhou",
      addressRegion: "Jiangsu",
      addressCountry: "CN",
    },
  });

  // Breadcrumb structured data (from .breadcrumb markup)
  const crumbs = document.querySelectorAll(".breadcrumb a");
  if (crumbs.length) {
    const items = [...crumbs].map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: a.textContent.trim(),
      item: `${SITE_URL}/${a.getAttribute("href").replace(/^\.\.\//, "")}`,
    }));
    const current = document.querySelector(".breadcrumb").textContent.split("/").pop().trim();
    if (current) {
      items.push({ "@type": "ListItem", position: items.length + 1, name: current });
    }
    injectJsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items });
  }

  // FAQ structured data (from .faq accordion markup)
  const faqItems = document.querySelectorAll(".faq-item");
  if (faqItems.length) {
    const entities = [...faqItems].flatMap((item) => {
      const q = item.querySelector(".faq-q");
      const a = item.querySelector(".faq-a p");
      return q && a
        ? [{ "@type": "Question", name: q.textContent.trim(), acceptedAnswer: { "@type": "Answer", text: a.textContent.trim() } }]
        : [];
    });
    if (entities.length) {
      injectJsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: entities });
    }
  }

  // Lazy-load only below-the-fold images; above-the-fold images load eagerly with high priority
  const vh = window.innerHeight || 800;
  document.querySelectorAll("img").forEach((img) => {
    if (img.getBoundingClientRect().top < vh) {
      img.setAttribute("fetchpriority", "high");
      img.setAttribute("decoding", "async");
    } else {
      img.setAttribute("loading", "lazy");
      img.setAttribute("decoding", "async");
    }
  });
})();

// Floating Get a Quote button — navigates to the contact page (injected on every page)
(() => {
  const fab = document.createElement("button");
  fab.className = "quote-fab";
  fab.setAttribute("aria-label", "Get a Quote");
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    "<span>Get a Quote</span>";
  document.body.appendChild(fab);

  fab.addEventListener("click", () => {
    // reuse the header nav's contact link so the relative path is always correct
    const navContact = document.querySelector('.main-nav a[href*="contact.html"]');
    window.location.href = navContact ? navContact.getAttribute("href") : "contact.html";
  });
})();

// Visitor tracking beacon (1x1 gif, fire-and-forget, no page slowdown)
try {
  new Image().src =
    "https://track.qingkongenv.com/hit?page=" +
    encodeURIComponent(location.pathname) +
    "&ref=" +
    encodeURIComponent(document.referrer || "direct");
} catch (e) {
  /* tracking is best-effort */
}
