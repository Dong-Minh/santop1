(() => {
  "use strict";

  // Conditionally polyfill Popover API only when native support is missing
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
  }

  let articles = Array.isArray(window.NEWS_ARTICLES) ? [...window.NEWS_ARTICLES] : [];
  const marketQuotes = window.MARKET_QUOTES || {};

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function articleHref(article) {
    return `bai-viet/${encodeURIComponent(article.id)}.html`;
  }

  function resolveLink(key, fallback) {
    const config = window.SITE_LINKS;
    if (!config || !config[key]) return fallback;
    const entry = config[key];
    const url = typeof entry === "string" ? entry.trim() : (entry.url || "").trim();
    return url && url !== "#" ? url : fallback;
  }

  function applyConfiguredLinks(root = document) {
    root.querySelectorAll("[data-link-key]").forEach((el) => {
      const url = resolveLink(el.dataset.linkKey, "");
      if (url && el.tagName === "A") {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  // Native <dialog> light-dismiss fallback & returnValue reset
  function setupDialogs() {
    document.querySelectorAll("dialog.site-dialog").forEach((dialog) => {
      dialog.addEventListener("close", () => {
        dialog.returnValue = "";
      });

      if (!("closedBy" in HTMLDialogElement.prototype)) {
        const outside = (e) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (e) => {
          pressedOutside = outside(e);
        });
        dialog.addEventListener("pointerup", (e) => {
          if (pressedOutside && outside(e)) dialog.close();
        });
      }
    });
  }

  function setupCommunityStrip() {
    const strip = document.querySelector("[data-community-strip]");
    if (!strip) return;
    try {
      if (sessionStorage.getItem("santop1_strip_closed") === "1") {
        strip.hidden = true;
      }
    } catch (_) {}

    const closeBtn = strip.querySelector("[data-close-strip]");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        strip.hidden = true;
        try {
          sessionStorage.setItem("santop1_strip_closed", "1");
        } catch (_) {}
      });
    }
  }

  // Render Featured Hero + 4 Sub-Hero cards as real SEO-crawlable <a> links
  function renderHeroSection() {
    const featuredMount = document.getElementById("featured-story-mount");
    const subHeroMount = document.getElementById("subhero-grid-mount");
    if (!featuredMount || !subHeroMount || !articles.length) return;

    const featured = articles.find((a) => a.featured) || articles[0];
    let subHeroes = articles.filter((a) => a.id !== featured.id && a.subHero).slice(0, 4);
    if (subHeroes.length < 4) {
      const extras = articles
        .filter((a) => a.id !== featured.id && !subHeroes.includes(a))
        .slice(0, 4 - subHeroes.length);
      subHeroes = subHeroes.concat(extras);
    }

    const cleanExcerpt = String(featured.excerpt || "").replace(/\s+/g, " ").trim();

    featuredMount.innerHTML = `
      <a class="featured-story-card" href="${articleHref(featured)}">
        <div class="featured-thumb-wrap">
          <img src="${escapeHtml(featured.image || "assets/news-stocks.svg")}" alt="${escapeHtml(featured.title)}">
        </div>
        <div>
          <span class="story-cat-badge">${escapeHtml(featured.categoryLabel)}</span>
          <h2 class="featured-story-title">${escapeHtml(featured.title)}</h2>
          <p class="featured-story-excerpt">${escapeHtml(cleanExcerpt)}</p>
          <div class="story-meta">
            <strong>${escapeHtml(featured.author)}</strong>
            <span>•</span>
            <span>${escapeHtml(featured.timeAgo || featured.publishedAt)}</span>
          </div>
        </div>
      </a>
    `;

    subHeroMount.innerHTML = subHeroes
      .map(
        (item) => `
      <a class="subhero-card" href="${articleHref(item)}">
        <div class="subhero-thumb">
          <img src="${escapeHtml(item.image || "assets/news-stocks.svg")}" alt="${escapeHtml(item.title)}" loading="lazy">
        </div>
        <div class="subhero-body">
          <h3 class="subhero-title">${escapeHtml(item.title)}</h3>
          <span class="subhero-time">${escapeHtml(item.categoryLabel)} • ${escapeHtml(item.timeAgo || item.publishedAt)}</span>
        </div>
      </a>`
      )
      .join("");
  }

  // Render "Tất cả các Tin Tức" list with category & search filter
  let activeCategory = "latest";
  let searchQuery = "";

  function renderNewsFeed() {
    const mount = document.getElementById("news-feed-mount");
    if (!mount) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = articles.filter((item) => {
      const matchCat =
        activeCategory === "latest" || (item.tags || []).includes(activeCategory) || item.category === activeCategory;
      const blob = `${item.title} ${item.excerpt} ${item.categoryLabel}`.toLowerCase();
      const matchSearch = !q || blob.includes(q);
      return matchCat && matchSearch;
    });

    if (!filtered.length) {
      mount.innerHTML = `<p class="news-empty-state">Không tìm thấy bài viết phù hợp với từ khóa hoặc chuyên mục đang chọn.</p>`;
      return;
    }

    mount.innerHTML = filtered
      .map((item) => {
        const cleanExcerpt = String(item.excerpt || "").replace(/\s+/g, " ").trim();
        return `
      <a class="news-feed-item" href="${articleHref(item)}">
        <div class="news-feed-thumb">
          <img src="${escapeHtml(item.image || "assets/news-stocks.svg")}" alt="${escapeHtml(item.title)}" loading="lazy">
        </div>
        <div>
          <h3 class="news-feed-title">${escapeHtml(item.title)}</h3>
          <p class="news-feed-excerpt">${escapeHtml(cleanExcerpt)}</p>
          <div class="story-meta">
            <strong>${escapeHtml(item.author)}</strong>
            <span>•</span>
            <span>${escapeHtml(item.timeAgo || item.publishedAt)}</span>
            <span>•</span>
            <span>${escapeHtml(item.categoryLabel)}</span>
          </div>
        </div>
      </a>`;
      })
      .join("");
  }

  function setCategory(cat, scrollToFeed = false) {
    activeCategory = cat;
    document.querySelectorAll("[data-news-cat]").forEach((btn) => {
      const isMatch = btn.dataset.newsCat === cat;
      btn.classList.toggle("is-active", isMatch);
      if (btn.getAttribute("role") === "tab") {
        btn.setAttribute("aria-selected", String(isMatch));
      }
    });
    renderNewsFeed();

    if (scrollToFeed) {
      const feedSection = document.getElementById("tat-ca-tin-tuc");
      if (feedSection) feedSection.scrollIntoView({ behavior: "smooth" });
    }
  }

  // Render Market Quotes Sidebar Widget
  function renderMarketQuotes(tabKey = "forex") {
    const tbody = document.getElementById("market-quotes-body");
    if (!tbody) return;
    const rows = marketQuotes[tabKey] || [];
    tbody.innerHTML = rows
      .map(
        (row) => `
      <tr>
        <td class="quote-symbol">${escapeHtml(row.symbol)}</td>
        <td class="quote-price">${escapeHtml(row.price)}</td>
        <td class="quote-change ${row.up ? "quote-up" : "quote-down"}">${escapeHtml(row.pct)}</td>
      </tr>`
      )
      .join("");
  }

  // Load latest articles from data/news.json (updated by /admin CMS), falling back to window.NEWS_ARTICLES
  async function loadLatestArticles() {
    try {
      const res = await fetch(`data/news.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.articles) && json.articles.length) {
          articles = json.articles;
        }
      }
    } catch (_) {
      // Offline file:// fallback already populated from window.NEWS_ARTICLES
    }

    // Legacy ?bai=<id> redirect to full SEO standalone page
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get("bai");
    if (sharedId && articles.some((a) => a.id === sharedId)) {
      window.location.replace(`bai-viet/${encodeURIComponent(sharedId)}.html`);
      return;
    }

    renderHeroSection();

    // Respect hash category filter (e.g. tin-tuc.html#crypto)
    const hashCat = (window.location.hash || "").replace(/^#/, "").trim();
    const validCats = ["latest", "popular", "hot", "forex", "commodities", "stocks", "macro", "crypto"];
    if (hashCat && validCats.includes(hashCat)) {
      setCategory(hashCat, hashCat !== "latest");
    } else {
      renderNewsFeed();
    }
  }

  function initInteractions() {
    document.querySelectorAll("[data-news-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fromSubnav = btn.classList.contains("subnav-chip");
        setCategory(btn.dataset.newsCat, fromSubnav && btn.dataset.newsCat !== "latest");
      });
    });

    document.querySelectorAll("[data-news-filter-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategory(btn.dataset.newsFilterJump, true);
      });
    });

    document.querySelectorAll("[data-market-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-market-tab]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderMarketQuotes(btn.dataset.marketTab);
      });
    });

    const searchInputs = document.querySelectorAll("[data-news-search-form] input[type='search']");
    searchInputs.forEach((input) => {
      input.addEventListener("input", () => {
        searchQuery = input.value;
        searchInputs.forEach((other) => {
          if (other !== input) other.value = searchQuery;
        });
        renderNewsFeed();
      });
    });

    document.querySelectorAll("[data-news-search-form]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const drawer = form.closest("[popover]");
        if (drawer && typeof drawer.hidePopover === "function") {
          try {
            drawer.hidePopover();
          } catch (_) {}
        }
        const feedSection = document.getElementById("tat-ca-tin-tuc");
        if (feedSection) feedSection.scrollIntoView({ behavior: "smooth" });
      });
    });

    const mobileDrawer = document.getElementById("mobile-drawer");
    document.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => {
        if (mobileDrawer && typeof mobileDrawer.hidePopover === "function") {
          try {
            mobileDrawer.hidePopover();
          } catch (_) {}
        }
      });
    });

    const contactDialog = document.getElementById("contact-dialog");
    const contactForm = document.getElementById("contact-form");
    const contactStatus = document.getElementById("contact-status");

    document.querySelectorAll("[data-open-contact]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (contactStatus) contactStatus.hidden = true;
        if (contactDialog && (!("commandForElement" in HTMLButtonElement.prototype) || !btn.hasAttribute("command"))) {
          contactDialog.showModal();
        }
      });
    });

    if (contactForm) {
      contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("contact-name").value.trim();
        if (contactStatus) {
          contactStatus.textContent = `Cảm ơn ${name || "bạn"}! Yêu cầu của bạn đã được ghi nhận.`;
          contactStatus.hidden = false;
        }
        contactForm.reset();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyConfiguredLinks();
    setupDialogs();
    setupCommunityStrip();
    renderMarketQuotes("forex");
    initInteractions();
    loadLatestArticles();
  });
})();
