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

  // Safe lightweight Markdown renderer for staff-written articles (**bold**, *italic*, ## Heading, - list, > quote)
  function renderArticleBody(bodyData) {
    const blocks = Array.isArray(bodyData)
      ? bodyData
      : String(bodyData || "")
          .split(/\n{2,}/)
          .map((b) => b.trim())
          .filter(Boolean);

    const inlineFormat = (text) =>
      escapeHtml(text)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>");

    return blocks
      .map((block) => {
        if (block.startsWith("## ")) {
          return `<h3 class="article-subheading">${inlineFormat(block.slice(3))}</h3>`;
        }
        if (block.startsWith("> ")) {
          return `<blockquote class="article-quote">${inlineFormat(block.slice(2))}</blockquote>`;
        }
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length && lines.every((l) => l.startsWith("- ") || l.startsWith("• "))) {
          return `<ul class="article-body-list">${lines
            .map((l) => `<li>${inlineFormat(l.replace(/^[-•]\s+/, ""))}</li>`)
            .join("")}</ul>`;
        }
        return `<p>${inlineFormat(block).replace(/\n/g, "<br>")}</p>`;
      })
      .join("");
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
        // Clean ?bai= from URL when closing article modal
        if (dialog.id === "article-dialog" && window.location.search.includes("bai=")) {
          const url = new URL(window.location.href);
          url.searchParams.delete("bai");
          window.history.replaceState({}, "", url.pathname + url.search);
        }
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

  // Open full article reader modal (also updates shareable ?bai=id URL)
  function openArticle(articleId) {
    const article = articles.find((a) => a.id === articleId);
    const dialog = document.getElementById("article-dialog");
    const titleEl = document.getElementById("article-dialog-title");
    const metaEl = document.getElementById("article-dialog-meta");
    const bodyEl = document.getElementById("article-dialog-body");
    if (!article || !dialog || !bodyEl) return;

    titleEl.textContent = article.title;
    metaEl.textContent = `${article.categoryLabel} • ${article.author} • ${article.publishedAt}${article.timeAgo ? ` (${article.timeAgo})` : ""}`;

    const highlights = (article.highlights || []).filter((h) => String(h).trim());
    const highlightsHtml = highlights.length
      ? `<div class="article-highlights">
          <h3>Điểm chính đáng chú ý</h3>
          <ul>${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
        </div>`
      : "";

    const bodyHtml = renderArticleBody(article.body);

    const gtcUrl = resolveLink("broker_gtcfx_open", "https://web.mygtc.app/login/register?ref=130292885");
    const ecUrl = resolveLink("broker_ecmarkets_open", "https://ib.ecmarkets.com/PL/2/C7YRB");
    const starUrl = resolveLink(
      "broker_startrader_open",
      "https://www.startrader.com/vn/live-account/?affid=MjE2ODE3MDQ=&ibpRebateCode=MjE2ODE3MDRTVDEwMjA3"
    );
    const exnessUrl = resolveLink("broker_exness_open", "https://one.exnessonelink.com/a/zwrldobxla");

    bodyEl.innerHTML = `
      <div class="article-cover-wrap">
        <img src="${escapeHtml(article.image || "assets/news-stocks.svg")}" alt="${escapeHtml(article.title)}">
      </div>
      ${highlightsHtml}
      <div class="article-content">${bodyHtml}</div>
      <div class="article-ib-banner">
        <h4>Giao dịch Forex, Vàng &amp; Chỉ số trên Top 4 sàn uy tín 2026</h4>
        <p>Spread ECN từ 0.0 pip • Giấy phép cấp 1 (FCA, ASIC, CySEC) • Hỗ trợ mở tài khoản nhanh chóng</p>
        <div class="article-ib-btns">
          <a href="${gtcUrl}" target="_blank" rel="noopener noreferrer" class="article-ib-btn">#1 GTCFX →</a>
          <a href="${ecUrl}" target="_blank" rel="noopener noreferrer" class="article-ib-btn">#2 EC Markets →</a>
          <a href="${starUrl}" target="_blank" rel="noopener noreferrer" class="article-ib-btn">#3 STARTRADER →</a>
          <a href="${exnessUrl}" target="_blank" rel="noopener noreferrer" class="article-ib-btn">#4 Exness →</a>
        </div>
      </div>
    `;

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("bai", article.id);
      window.history.replaceState({}, "", url.pathname + url.search);
    } catch (_) {}

    if (!dialog.open) dialog.showModal();
  }

  // Render Featured Hero + 4 Sub-Hero cards
  function renderHeroSection() {
    const featuredMount = document.getElementById("featured-story-mount");
    const subHeroMount = document.getElementById("subhero-grid-mount");
    if (!featuredMount || !subHeroMount || !articles.length) return;

    const featured = articles.find((a) => a.featured) || articles[0];
    let subHeroes = articles.filter((a) => a.id !== featured.id && a.subHero).slice(0, 4);
    if (subHeroes.length < 4) {
      const extras = articles.filter((a) => a.id !== featured.id && !subHeroes.includes(a)).slice(0, 4 - subHeroes.length);
      subHeroes = subHeroes.concat(extras);
    }

    featuredMount.innerHTML = `
      <article class="featured-story-card" tabindex="0" role="button" data-open-article="${escapeHtml(featured.id)}">
        <div class="featured-thumb-wrap">
          <img src="${escapeHtml(featured.image || "assets/news-stocks.svg")}" alt="${escapeHtml(featured.title)}">
        </div>
        <div>
          <span class="story-cat-badge">${escapeHtml(featured.categoryLabel)}</span>
          <h2 class="featured-story-title">${escapeHtml(featured.title)}</h2>
          <p class="featured-story-excerpt">${escapeHtml(featured.excerpt)}</p>
          <div class="story-meta">
            <strong>${escapeHtml(featured.author)}</strong>
            <span>•</span>
            <span>${escapeHtml(featured.timeAgo || featured.publishedAt)}</span>
          </div>
        </div>
      </article>
    `;

    subHeroMount.innerHTML = subHeroes
      .map(
        (item) => `
      <article class="subhero-card" tabindex="0" role="button" data-open-article="${escapeHtml(item.id)}">
        <div class="subhero-thumb">
          <img src="${escapeHtml(item.image || "assets/news-stocks.svg")}" alt="${escapeHtml(item.title)}">
        </div>
        <div class="subhero-body">
          <h3 class="subhero-title">${escapeHtml(item.title)}</h3>
          <span class="subhero-time">${escapeHtml(item.categoryLabel)} • ${escapeHtml(item.timeAgo || item.publishedAt)}</span>
        </div>
      </article>`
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
      const matchCat = activeCategory === "latest" || (item.tags || []).includes(activeCategory) || item.category === activeCategory;
      const blob = `${item.title} ${item.excerpt} ${item.categoryLabel}`.toLowerCase();
      const matchSearch = !q || blob.includes(q);
      return matchCat && matchSearch;
    });

    if (!filtered.length) {
      mount.innerHTML = `<p class="news-empty-state">Không tìm thấy bài viết phù hợp với từ khóa hoặc chuyên mục đang chọn.</p>`;
      return;
    }

    mount.innerHTML = filtered
      .map(
        (item) => `
      <article class="news-feed-item" tabindex="0" role="button" data-open-article="${escapeHtml(item.id)}">
        <div class="news-feed-thumb">
          <img src="${escapeHtml(item.image || "assets/news-stocks.svg")}" alt="${escapeHtml(item.title)}">
        </div>
        <div>
          <h3 class="news-feed-title">${escapeHtml(item.title)}</h3>
          <p class="news-feed-excerpt">${escapeHtml(item.excerpt)}</p>
          <div class="story-meta">
            <strong>${escapeHtml(item.author)}</strong>
            <span>•</span>
            <span>${escapeHtml(item.timeAgo || item.publishedAt)}</span>
            <span>•</span>
            <span>${escapeHtml(item.categoryLabel)}</span>
          </div>
        </div>
      </article>`
      )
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

    renderHeroSection();
    renderNewsFeed();

    // Auto-open article if shared via ?bai=<id>
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get("bai");
    if (sharedId && articles.some((a) => a.id === sharedId)) {
      openArticle(sharedId);
    }
  }

  function initInteractions() {
    document.addEventListener("click", (event) => {
      const card = event.target.closest("[data-open-article]");
      if (card) openArticle(card.dataset.openArticle);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        const card = event.target.closest("[data-open-article]");
        if (card) {
          event.preventDefault();
          openArticle(card.dataset.openArticle);
        }
      }
    });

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
          try { drawer.hidePopover(); } catch (_) {}
        }
        const feedSection = document.getElementById("tat-ca-tin-tuc");
        if (feedSection) feedSection.scrollIntoView({ behavior: "smooth" });
      });
    });

    const mobileDrawer = document.getElementById("mobile-drawer");
    document.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => {
        if (mobileDrawer && typeof mobileDrawer.hidePopover === "function") {
          try { mobileDrawer.hidePopover(); } catch (_) {}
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
    renderMarketQuotes("forex");
    initInteractions();
    loadLatestArticles();
  });
})();
