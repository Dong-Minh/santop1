(() => {
  "use strict";

  // Conditionally polyfill Popover API only when native support is missing
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
  }

  const marketQuotes = window.MARKET_QUOTES || {};

  function escapeHtml(str) {
    if (window.ArticleMarkdown) return window.ArticleMarkdown.escapeHtml(str);
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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

  function setupShareButtons() {
    document.querySelectorAll("[data-share-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const url = window.location.href;
        try {
          await navigator.clipboard.writeText(url);
        } catch (_) {
          const input = document.createElement("input");
          input.value = url;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          input.remove();
        }
        const orig = btn.dataset.origLabel || btn.textContent;
        btn.dataset.origLabel = orig;
        btn.textContent = "Đã sao chép ✓";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("is-copied");
        }, 2200);
      });
    });

    document.querySelectorAll("[data-share-telegram]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = encodeURIComponent(window.location.href);
        const title = encodeURIComponent(document.title);
        window.open(`https://t.me/share/url?url=${url}&text=${title}`, "_blank", "noopener,noreferrer");
      });
    });

    document.querySelectorAll("[data-share-facebook]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = encodeURIComponent(window.location.href);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener,noreferrer");
      });
    });
  }

  function buildMidArticleCtaHtml() {
    const tgUrl = resolveLink("group_telegram", "https://t.me/");
    const zaloUrl = resolveLink("group_zalo", "https://zalo.me/");
    return `
      <aside class="mid-article-cta" aria-label="Nhóm phân tích thị trường miễn phí">
        <div class="mid-cta-copy">
          <span class="mid-cta-kicker">Cộng đồng phân tích thực chiến</span>
          <h4 class="mid-cta-title">Nhận kịch bản Vàng (XAU/USD) &amp; Forex cập nhật đầu phiên</h4>
          <p class="mid-cta-desc">Tham gia nhóm thảo luận miễn phí để cập nhật điểm tin vĩ mô, hỗ trợ mở tài khoản chuẩn &amp; tối ưu phí giao dịch (Rebate) trực tiếp 1-1.</p>
        </div>
        <div class="mid-cta-btns">
          <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-tg" data-link-key="group_telegram">Vào nhóm Telegram</a>
          <a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-zalo" data-link-key="group_zalo">Vào nhóm Zalo</a>
        </div>
      </aside>
    `;
  }

  async function renderDynamicFallbackPage() {
    const mount = document.getElementById("dynamic-article-mount");
    const relatedMount = document.getElementById("dynamic-related-mount");
    if (!mount) return;

    let articles = Array.isArray(window.NEWS_ARTICLES) ? [...window.NEWS_ARTICLES] : [];
    try {
      const res = await fetch(`data/news.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.articles) && json.articles.length) {
          articles = json.articles;
        }
      }
    } catch (_) {}

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || params.get("bai") || (articles[0] && articles[0].id);
    const article = articles.find((a) => a.id === id) || articles[0];

    if (!article) {
      mount.innerHTML = `<p style="padding:24px;color:#64748b;">Không tìm thấy bài viết yêu cầu. <a href="tin-tuc.html">Quay lại trang Tin tức →</a></p>`;
      return;
    }

    document.title = `${article.title} — Thông Tin Sàn`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && article.excerpt) {
      metaDesc.setAttribute("content", String(article.excerpt).replace(/\s+/g, " ").slice(0, 160));
    }

    const md = window.ArticleMarkdown;
    const readMin = md ? md.estimateReadMinutes(article.body) : 3;
    const bodyHtml = md
      ? md.renderMarkdown(article.body, {
          assetPrefix: "",
          articleTitle: article.title,
          midArticleHtml: buildMidArticleCtaHtml(),
        })
      : "";

    const highlights = (article.highlights || []).filter((h) => String(h).trim());
    const highlightsHtml = highlights.length
      ? `<div class="article-highlights">
          <h3>Điểm chính đáng chú ý</h3>
          <ul>${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
        </div>`
      : "";

    const gtcUrl = resolveLink("broker_gtcfx_open", "https://web.mygtc.app/login/register?ref=130292885");
    const ecUrl = resolveLink("broker_ecmarkets_open", "https://ib.ecmarkets.com/PL/2/C7YRB");
    const starUrl = resolveLink(
      "broker_startrader_open",
      "https://www.startrader.com/vn/live-account/?affid=MjE2ODE3MDQ=&ibpRebateCode=MjE2ODE3MDRTVDEwMjA3"
    );
    const exnessUrl = resolveLink("broker_exness_open", "https://one.exnessonelink.com/a/zwrldobxla");
    const tgUrl = resolveLink("group_telegram", "https://t.me/");
    const zaloUrl = resolveLink("group_zalo", "https://zalo.me/");

    const cleanLead = String(article.excerpt || "").replace(/\n+/g, " ").trim();

    mount.innerHTML = `
      <nav class="article-breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">Trang chủ</a>
        <span class="bc-sep" aria-hidden="true">/</span>
        <a href="tin-tuc.html">Tin tức</a>
        <span class="bc-sep" aria-hidden="true">/</span>
        <a href="tin-tuc.html#${escapeHtml(article.category || "latest")}">${escapeHtml(article.categoryLabel || "Thị trường")}</a>
        <span class="bc-sep" aria-hidden="true">/</span>
        <span class="bc-current">${escapeHtml(article.title)}</span>
      </nav>

      <span class="story-cat-badge">${escapeHtml(article.categoryLabel || "Tin thị trường")}</span>
      <h1 class="article-headline">${escapeHtml(article.title)}</h1>

      <div class="article-meta-bar">
        <div class="article-author-block">
          <span class="article-author-chip">
            <span class="article-author-avatar" aria-hidden="true">TS</span>
            <span>${escapeHtml(article.author || "Ban Phân Tích Thông Tin Sàn")}</span>
          </span>
          <span>•</span>
          <span>Đăng ngày ${escapeHtml(article.publishedAt || "")}</span>
          <span>•</span>
          <span>~${readMin} phút đọc</span>
        </div>
        <div class="article-share-bar">
          <button type="button" class="share-btn" data-share-copy>Sao chép link</button>
          <button type="button" class="share-btn" data-share-telegram>Telegram</button>
          <button type="button" class="share-btn" data-share-facebook>Facebook</button>
        </div>
      </div>

      ${cleanLead ? `<p class="article-lead">${escapeHtml(cleanLead)}</p>` : ""}

      <figure class="article-cover-hero">
        <img src="${escapeHtml(article.image || "assets/news-stocks.svg")}" alt="${escapeHtml(article.title)}">
        <figcaption>${escapeHtml(article.title)} — Nguồn: Thông Tin Sàn</figcaption>
      </figure>

      ${highlightsHtml}

      <div class="article-rich-body">${bodyHtml}</div>

      <section class="article-end-cta-grid" aria-label="Nhóm cộng đồng &amp; Sàn giao dịch uy tín">
        <div class="article-community-endbox">
          <div>
            <h3>Tham gia Nhóm Thảo Luận &amp; Hỗ Trợ Trader 1-1</h3>
            <p>Cập nhật tin nóng CPI/Non-Farm, nhận phân tích xu hướng XAU/USD hàng ngày và hướng dẫn tối ưu phí giao dịch (Backcom/Rebate) minh bạch.</p>
          </div>
          <div class="article-community-endbtns">
            <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-tg" data-link-key="group_telegram">Nhóm Telegram →</a>
            <a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-zalo" data-link-key="group_zalo">Nhóm Zalo →</a>
          </div>
        </div>
        <div class="article-ib-endbox">
          <div>
            <h3>Mở tài khoản nhanh trên Top 4 Sàn Uy Tín 2026</h3>
            <p>Spread ECN từ 0.0 pip • Giấy phép cấp 1 (FCA, ASIC, CySEC) • Nạp rút thuận tiện, hỗ trợ tiếng Việt.</p>
          </div>
          <div class="article-ib-btns">
            <a href="${escapeHtml(gtcUrl)}" target="_blank" rel="noopener noreferrer" class="article-ib-btn" data-link-key="broker_gtcfx_open">#1 GTCFX →</a>
            <a href="${escapeHtml(ecUrl)}" target="_blank" rel="noopener noreferrer" class="article-ib-btn" data-link-key="broker_ecmarkets_open">#2 EC Markets →</a>
            <a href="${escapeHtml(starUrl)}" target="_blank" rel="noopener noreferrer" class="article-ib-btn" data-link-key="broker_startrader_open">#3 STARTRADER →</a>
            <a href="${escapeHtml(exnessUrl)}" target="_blank" rel="noopener noreferrer" class="article-ib-btn" data-link-key="broker_exness_open">#4 Exness →</a>
          </div>
        </div>
      </section>
    `;

    if (relatedMount) {
      const sameCat = articles.filter((a) => a.id !== article.id && a.category === article.category);
      const others = articles.filter((a) => a.id !== article.id && a.category !== article.category);
      const related = sameCat.concat(others).slice(0, 3);
      relatedMount.innerHTML = related
        .map(
          (item) => `
        <a class="related-card" href="bai-viet/${encodeURIComponent(item.id)}.html">
          <div class="related-thumb">
            <img src="${escapeHtml(item.image || "assets/news-stocks.svg")}" alt="${escapeHtml(item.title)}" loading="lazy">
          </div>
          <div class="related-body">
            <span class="related-title">${escapeHtml(item.title)}</span>
            <span class="related-meta">${escapeHtml(item.categoryLabel)} • ${escapeHtml(item.publishedAt || item.timeAgo || "")}</span>
          </div>
        </a>`
        )
        .join("");
    }

    applyConfiguredLinks(mount);
    setupShareButtons();
  }

  function initSharedInteractions() {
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
    initSharedInteractions();

    if (document.body.dataset.staticArticle === "true") {
      setupShareButtons();
    } else {
      renderDynamicFallbackPage();
    }
  });
})();
