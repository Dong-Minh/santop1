#!/usr/bin/env node
/**
 * Zero-dependency SEO Static Page & Sitemap Generator for santop1.website
 * Runs automatically on Netlify (netlify.toml) whenever /admin publishes to GitHub.
 * Generates:
 *   1. bai-viet/<slug>.html  (Pre-rendered Investing.com-style SEO article pages + JSON-LD)
 *   2. sitemap.xml           (Homepage + News Hub + all articles for Google Search Console)
 *   3. robots.txt            (Allow all public pages, disallow /admin/, point to sitemap.xml)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const SITE_ORIGIN = "https://santop1.website";
const CACHE_VER = "2026e";

const md = require(path.join(ROOT, "markdown.js"));
const { escapeHtml, renderMarkdown, estimateReadMinutes } = md;

// Load links-config.js safely so build-time HTML matches configured links
function loadSiteLinks() {
  const defaults = {
    group_telegram: { url: "https://t.me/" },
    group_zalo: { url: "https://zalo.me/" },
    support_direct: { url: "https://t.me/" },
    broker_gtcfx_open: { url: "https://web.mygtc.app/login/register?ref=130292885" },
    broker_ecmarkets_open: { url: "https://ib.ecmarkets.com/PL/2/C7YRB" },
    broker_startrader_open: {
      url: "https://www.startrader.com/vn/live-account/?affid=MjE2ODE3MDQ=&ibpRebateCode=MjE2ODE3MDRTVDEwMjA3",
    },
    broker_exness_open: { url: "https://one.exnessonelink.com/a/zwrldobxla" },
  };
  try {
    const code = fs.readFileSync(path.join(ROOT, "links-config.js"), "utf8");
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox);
    if (sandbox.window && sandbox.window.SITE_LINKS) {
      return { ...defaults, ...sandbox.window.SITE_LINKS };
    }
  } catch (_) {}
  return defaults;
}

function getLink(links, key, fallback) {
  const entry = links[key];
  const url = typeof entry === "string" ? entry.trim() : (entry && entry.url ? String(entry.url).trim() : "");
  return url && url !== "#" ? url : fallback;
}

function toAbsoluteUrl(assetPath) {
  const clean = String(assetPath || "assets/news-stocks.svg").trim();
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${SITE_ORIGIN}/${clean.replace(/^\.?\//, "")}`;
}

function toRelativeFromSubdir(assetPath) {
  const clean = String(assetPath || "assets/news-stocks.svg").trim();
  if (/^(https?:\/\/|data:|\/)/i.test(clean)) return clean;
  return `../${clean.replace(/^\.?\//, "")}`;
}

function parseVietnameseDateToIso(publishedAt, fallbackIso) {
  // Format: "04/12/2026 • 14:52"
  const m = String(publishedAt || "").match(/(\d{2})\/(\d{2})\/(\d{4})(?:.*?(\d{2}):(\d{2}))?/);
  if (m) {
    const [, dd, mm, yyyy, hh = "09", min = "00"] = m;
    return `${yyyy}-${mm}-${dd}T${hh}:${min}:00+07:00`;
  }
  return fallbackIso || new Date().toISOString();
}

function safeSlugFilename(id) {
  return String(id || "bai-viet")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-{2,}/g, "-");
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\/script/gi, "<\\/script");
}

function buildMidArticleCta(tgUrl, zaloUrl) {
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
    </aside>`;
}

function renderArticleHtml(article, allArticles, links, fallbackIso) {
  const slug = safeSlugFilename(article.id);
  const canonicalUrl = `${SITE_ORIGIN}/bai-viet/${slug}.html`;
  const cleanExcerpt = String(article.excerpt || "").replace(/\s+/g, " ").trim();
  const metaDesc = (cleanExcerpt || article.title).slice(0, 160);
  const ogImage = toAbsoluteUrl(article.image || "assets/news-stocks.svg");
  const coverRel = toRelativeFromSubdir(article.image || "assets/news-stocks.svg");
  const isoDate = parseVietnameseDateToIso(article.publishedAt, fallbackIso);
  const readMin = estimateReadMinutes(article.body);

  const tgUrl = getLink(links, "group_telegram", "https://t.me/");
  const zaloUrl = getLink(links, "group_zalo", "https://zalo.me/");
  const supportUrl = getLink(links, "support_direct", tgUrl);
  const gtcUrl = getLink(links, "broker_gtcfx_open", "https://web.mygtc.app/login/register?ref=130292885");
  const ecUrl = getLink(links, "broker_ecmarkets_open", "https://ib.ecmarkets.com/PL/2/C7YRB");
  const starUrl = getLink(
    links,
    "broker_startrader_open",
    "https://www.startrader.com/vn/live-account/?affid=MjE2ODE3MDQ=&ibpRebateCode=MjE2ODE3MDRTVDEwMjA3"
  );
  const exnessUrl = getLink(links, "broker_exness_open", "https://one.exnessonelink.com/a/zwrldobxla");

  const highlights = (article.highlights || []).filter((h) => String(h).trim());
  const highlightsHtml = highlights.length
    ? `<div class="article-highlights">
        <h3>Điểm chính đáng chú ý</h3>
        <ul>${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
      </div>`
    : "";

  const bodyHtml = renderMarkdown(article.body, {
    assetPrefix: "../",
    articleTitle: article.title,
    midArticleHtml: buildMidArticleCta(tgUrl, zaloUrl),
  });

  const sameCat = allArticles.filter((a) => a.id !== article.id && a.category === article.category);
  const others = allArticles.filter((a) => a.id !== article.id && a.category !== article.category);
  const related = sameCat.concat(others).slice(0, 3);

  const relatedHtml = related
    .map((item) => {
      const rSlug = safeSlugFilename(item.id);
      const rImg = toRelativeFromSubdir(item.image || "assets/news-stocks.svg");
      return `
        <a class="related-card" href="${escapeHtml(rSlug)}.html">
          <div class="related-thumb">
            <img src="${escapeHtml(rImg)}" alt="${escapeHtml(item.title)}" loading="lazy">
          </div>
          <div class="related-body">
            <span class="related-title">${escapeHtml(item.title)}</span>
            <span class="related-meta">${escapeHtml(item.categoryLabel || "Tin tức")} • ${escapeHtml(item.publishedAt || item.timeAgo || "")}</span>
          </div>
        </a>`;
    })
    .join("\n");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        headline: article.title,
        description: metaDesc,
        image: [ogImage],
        datePublished: isoDate,
        dateModified: isoDate,
        inLanguage: "vi",
        articleSection: article.categoryLabel || "Tin tài chính",
        author: {
          "@type": "Organization",
          name: article.author || "Ban Phân Tích Thông Tin Sàn",
          url: `${SITE_ORIGIN}/`,
        },
        publisher: {
          "@type": "Organization",
          name: "Thông Tin Sàn",
          url: `${SITE_ORIGIN}/`,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Tin tức", item: `${SITE_ORIGIN}/tin-tuc.html` },
          {
            "@type": "ListItem",
            position: 3,
            name: article.categoryLabel || "Thị trường",
            item: `${SITE_ORIGIN}/tin-tuc.html#${article.category || "latest"}`,
          },
          { "@type": "ListItem", position: 4, name: article.title, item: canonicalUrl },
        ],
      },
    ],
  };

  return `<!DOCTYPE html>
<html lang="vi" id="top">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(article.title)} — Thông Tin Sàn</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="vi_VN">
  <meta property="og:site_name" content="Thông Tin Sàn">
  <meta property="og:title" content="${escapeHtml(article.title)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="article:published_time" content="${escapeHtml(isoDate)}">
  <meta property="article:section" content="${escapeHtml(article.categoryLabel || "Tin tài chính")}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(article.title)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Merriweather:wght@700;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css?v=${CACHE_VER}">
  <link rel="stylesheet" href="../news.css?v=${CACHE_VER}">
  <script type="application/ld+json">
${safeJsonLd(jsonLd)}
  </script>
</head>
<body data-static-article="true">
  <!-- TOP CREDIBILITY UTILITY BAR -->
  <div class="top-utility-bar">
    <div class="container utility-inner">
      <div class="utility-left">
        <span class="live-dot" aria-hidden="true"></span>
        <span>Bản tin thị trường: <strong>Tháng 12/2026</strong></span>
        <span class="utility-sep" aria-hidden="true">•</span>
        <span class="utility-note">Phân tích độc lập Forex, Vàng XAU/USD &amp; Đánh giá sàn giao dịch</span>
      </div>
      <div class="utility-right">
        <a href="../index.html">Xếp hạng Top 4 sàn</a>
        <a href="../tin-tuc.html">Tất cả tin tức</a>
        <a href="../index.html#bang-so-sanh">Bảng so sánh</a>
      </div>
    </div>
  </div>

  <!-- STICKY SITE HEADER -->
  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand-logo" aria-label="Thông Tin Sàn — Trang chủ">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 34 34" width="34" height="34" fill="none">
            <rect width="34" height="34" rx="8" fill="#0B1F3A"/>
            <rect x="0.75" y="0.75" width="32.5" height="32.5" rx="7.25" stroke="#D4AF37" stroke-opacity="0.45" stroke-width="1.2"/>
            <path d="M9.5 23.5V15.5M17 23.5V10M24.5 23.5V13" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M9.5 15.5 17 10l7.5 3" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="17" cy="10" r="2.2" fill="#10B981"/>
          </svg>
        </span>
        <span class="brand-text-wrap">
          <span class="brand-name">Thông Tin Sàn</span>
          <span class="brand-tagline">FINANCIAL BROKER RATINGS</span>
        </span>
      </a>

      <nav class="primary-nav" aria-label="Điều hướng chính">
        <ul class="nav-list">
          <li class="nav-item">
            <div class="nav-item-trigger"><a href="../index.html" class="nav-link">Forex</a></div>
          </li>
          <li class="nav-item is-active">
            <div class="nav-item-trigger"><a href="../tin-tuc.html" class="nav-link" aria-current="page">Tin tức</a></div>
          </li>
          <li class="nav-item">
            <div class="nav-item-trigger"><a href="../tin-tuc.html#crypto" class="nav-link">Crypto</a></div>
          </li>
          <li class="nav-item">
            <div class="nav-item-trigger"><a href="../tin-tuc.html#stocks" class="nav-link">Chứng Khoán</a></div>
          </li>
          <li class="nav-item">
            <div class="nav-item-trigger">
              <button type="button" class="nav-link nav-link-btn" command="show-modal" commandfor="contact-dialog" data-open-contact>Liên Hệ</button>
            </div>
          </li>
        </ul>
      </nav>

      <div class="header-actions">
        <a href="../tin-tuc.html" class="btn-outline-secondary" style="padding:7px 12px;font-size:13px;">← Tin tức</a>
        <button
          type="button"
          class="mobile-menu-toggle"
          popovertarget="mobile-drawer"
          popovertargetaction="toggle"
          aria-controls="mobile-drawer"
          aria-label="Mở menu điều hướng"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Popover Drawer -->
    <nav id="mobile-drawer" class="mobile-drawer" popover="auto" aria-label="Menu di động">
      <div class="mobile-drawer-header">
        <span class="mobile-drawer-title">Thông Tin Sàn</span>
        <button type="button" class="mobile-drawer-close" popovertarget="mobile-drawer" popovertargetaction="hide" aria-label="Đóng menu">✕</button>
      </div>
      <ul class="mobile-menu-list">
        <li><a href="../index.html">Forex (Bảng xếp hạng Top 4)</a></li>
        <li><a href="../tin-tuc.html" aria-current="page">Tin tức tài chính</a></li>
        <li><a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" data-link-key="group_telegram">Nhóm VIP Telegram</a></li>
        <li><a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" data-link-key="group_zalo">Nhóm Zalo Cộng đồng</a></li>
        <li><button type="button" class="mobile-action-btn mobile-top-btn" data-open-contact data-close-drawer>Liên Hệ Ban Biên Tập</button></li>
      </ul>
    </nav>
  </header>

  <!-- INVESTING.COM-STYLE SUBTLE IB COMMUNITY STRIP -->
  <div class="community-strip-bar" data-community-strip>
    <div class="container community-strip-inner">
      <div class="community-strip-copy">
        <span class="community-strip-badge">Nhóm VIP Miễn Phí</span>
        <span class="community-strip-text">Nhận <strong>kịch bản XAU/USD đầu phiên</strong>, cảnh báo tin nóng CPI/Non-Farm &amp; hỗ trợ tối ưu phí sàn 1-1.</span>
      </div>
      <div class="community-strip-actions">
        <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" class="community-strip-cta" data-link-key="group_telegram">Vào Telegram →</a>
        <a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" class="community-strip-cta is-zalo" data-link-key="group_zalo">Nhóm Zalo</a>
        <button type="button" class="community-strip-close" data-close-strip aria-label="Ẩn thông báo">✕</button>
      </div>
    </div>
  </div>

  <!-- FULL INVESTING.COM-STYLE 2-COLUMN ARTICLE PAGE -->
  <main class="article-page-shell">
    <div class="container">
      <div class="article-layout-grid">
        <!-- LEFT MAIN EDITORIAL COLUMN -->
        <div class="article-main-col">
          <article class="article-card-surface">
            <nav class="article-breadcrumb" aria-label="Breadcrumb">
              <a href="../index.html">Trang chủ</a>
              <span class="bc-sep" aria-hidden="true">/</span>
              <a href="../tin-tuc.html">Tin tức</a>
              <span class="bc-sep" aria-hidden="true">/</span>
              <a href="../tin-tuc.html#${escapeHtml(article.category || "latest")}">${escapeHtml(article.categoryLabel || "Thị trường")}</a>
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
                <time datetime="${escapeHtml(isoDate)}">Đăng ngày ${escapeHtml(article.publishedAt || "")}</time>
                <span>•</span>
                <span>~${readMin} phút đọc</span>
              </div>
              <div class="article-share-bar">
                <button type="button" class="share-btn" data-share-copy>Sao chép link</button>
                <button type="button" class="share-btn" data-share-telegram>Telegram</button>
                <button type="button" class="share-btn" data-share-facebook>Facebook</button>
              </div>
            </div>

            ${cleanExcerpt ? `<p class="article-lead">${escapeHtml(cleanExcerpt)}</p>` : ""}

            <figure class="article-cover-hero">
              <img src="${escapeHtml(coverRel)}" alt="${escapeHtml(article.title)}">
              <figcaption>${escapeHtml(article.title)} — Nguồn: Thông Tin Sàn</figcaption>
            </figure>

            ${highlightsHtml}

            <div class="article-rich-body">
${bodyHtml}
            </div>

            <!-- END-OF-ARTICLE DUAL CONVERSION BOX (IB COMMUNITY + TOP 4 BROKERS) -->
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
          </article>

          <!-- RELATED ARTICLES -->
          <section class="related-articles-section" aria-labelledby="related-articles-heading">
            <h2 id="related-articles-heading" class="related-heading">Tin tức &amp; Phân tích liên quan</h2>
            <div class="related-grid">
${relatedHtml}
            </div>
          </section>
        </div>

        <!-- RIGHT STICKY SIDEBAR (VIP Community + Market Quotes + Top 4 IB Brokers) -->
        <aside class="news-sidebar" aria-label="Cộng đồng VIP, Thị trường &amp; Sàn uy tín">
          <div class="sidebar-widget sidebar-community-widget">
            <span class="scw-badge"><span class="live-dot" aria-hidden="true"></span> Cộng đồng Trader</span>
            <h2 class="scw-title">Nhóm Phân Tích Thực Chiến &amp; Hỗ Trợ Mở Sàn 1-1</h2>
            <p class="scw-desc">Đồng hành cùng đội ngũ phân tích để bám sát xu hướng Vàng, Forex và nhận quyền lợi hoàn phí (Rebate) minh bạch.</p>
            <ul class="scw-list">
              <li>Cập nhật kịch bản XAU/USD &amp; cặp tiền chính mỗi ngày</li>
              <li>Hướng dẫn kiểm tra pháp lý &amp; mở tài khoản ECN chuẩn</li>
              <li>Hỗ trợ xử lý nạp/rút và cài đặt hoàn phí giao dịch</li>
            </ul>
            <div class="scw-actions">
              <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-tg" data-link-key="group_telegram">Tham gia Nhóm Telegram →</a>
              <a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-zalo" data-link-key="group_zalo">Tham gia Nhóm Zalo</a>
              <a href="${escapeHtml(supportUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-support" data-link-key="support_direct">Nhắn Admin hỗ trợ 1-1</a>
            </div>
            <p class="scw-note">Miễn phí tham gia • Không bán khóa học</p>
          </div>

          <div class="sidebar-widget">
            <div class="widget-header">
              <h2 class="widget-title">Thị Trường Nhanh</h2>
              <span class="widget-live-badge"><span class="live-dot" aria-hidden="true"></span> Tham khảo</span>
            </div>
            <div class="market-tabs" role="tablist" aria-label="Nhóm tài sản">
              <button type="button" class="market-tab-btn is-active" role="tab" aria-selected="true" data-market-tab="forex">Tiền tệ</button>
              <button type="button" class="market-tab-btn" role="tab" aria-selected="false" data-market-tab="commodities">Hàng hóa</button>
              <button type="button" class="market-tab-btn" role="tab" aria-selected="false" data-market-tab="indices">Chỉ số</button>
              <button type="button" class="market-tab-btn" role="tab" aria-selected="false" data-market-tab="crypto">Crypto</button>
            </div>
            <table class="market-quotes-table">
              <tbody id="market-quotes-body"></tbody>
            </table>
            <p class="widget-disclaimer">Giá tham khảo theo phiên thị trường gần nhất</p>
          </div>

          <div class="sidebar-widget sidebar-brokers-widget">
            <div class="widget-header">
              <h2 class="widget-title">Top 4 Sàn Forex 2026</h2>
              <span class="criteria-weight">9.4–9.8</span>
            </div>
            <div class="sidebar-broker-list">
              <div class="sidebar-broker-row">
                <div class="sb-left">
                  <span class="sb-rank rank-1">1</span>
                  <div class="sb-info">
                    <span class="sb-name">GTCFX</span>
                    <span class="sb-sub">FCA, ASIC • Vốn từ 0$</span>
                  </div>
                </div>
                <a href="${escapeHtml(gtcUrl)}" target="_blank" rel="noopener noreferrer" class="sb-cta" data-link-key="broker_gtcfx_open">Mở TK</a>
              </div>
              <div class="sidebar-broker-row">
                <div class="sb-left">
                  <span class="sb-rank rank-2">2</span>
                  <div class="sb-info">
                    <span class="sb-name">EC Markets</span>
                    <span class="sb-sub">FCA, ASIC • ECN từ 10$</span>
                  </div>
                </div>
                <a href="${escapeHtml(ecUrl)}" target="_blank" rel="noopener noreferrer" class="sb-cta" data-link-key="broker_ecmarkets_open">Mở TK</a>
              </div>
              <div class="sidebar-broker-row">
                <div class="sb-left">
                  <span class="sb-rank rank-3">3</span>
                  <div class="sb-info">
                    <span class="sb-name">STARTRADER</span>
                    <span class="sb-sub">ASIC • STAR Copy</span>
                  </div>
                </div>
                <a href="${escapeHtml(starUrl)}" target="_blank" rel="noopener noreferrer" class="sb-cta" data-link-key="broker_startrader_open">Mở TK</a>
              </div>
              <div class="sidebar-broker-row">
                <div class="sb-left">
                  <span class="sb-rank rank-other">4</span>
                  <div class="sb-info">
                    <span class="sb-name">Exness</span>
                    <span class="sb-sub">Rút 24/7 • Vốn từ 1$</span>
                  </div>
                </div>
                <a href="${escapeHtml(exnessUrl)}" target="_blank" rel="noopener noreferrer" class="sb-cta" data-link-key="broker_exness_open">Mở TK</a>
              </div>
            </div>
            <a href="../index.html" class="sb-all-link">Xem bảng xếp hạng chi tiết →</a>
          </div>
        </aside>
      </div>
    </div>
  </main>

  <!-- DISCREET FLOATING VIP GROUP PILL + POPOVER -->
  <div class="floating-vip-wrap">
    <button type="button" class="floating-vip-btn" popovertarget="vip-community-popover" popovertargetaction="toggle" aria-label="Mở hộp nhóm cộng đồng VIP">
      <span class="live-dot" aria-hidden="true"></span>
      <span>Nhóm VIP Trader</span>
    </button>
    <div id="vip-community-popover" class="floating-vip-popover" popover="auto">
      <div class="fvp-head">
        <div>
          <p class="fvp-title">Cộng Đồng Trader Thực Chiến</p>
          <p class="fvp-sub">Phân tích XAU/USD &amp; hỗ trợ sàn 1-1</p>
        </div>
        <button type="button" class="fvp-close" popovertarget="vip-community-popover" popovertargetaction="hide" aria-label="Đóng">✕</button>
      </div>
      <div class="fvp-body">
        <ul class="fvp-benefits">
          <li>Điểm tin nóng thị trường trước phiên Âu &amp; Mỹ</li>
          <li>Hỗ trợ kiểm tra sàn, mở tài khoản &amp; hoàn phí</li>
        </ul>
        <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-tg" data-link-key="group_telegram">Vào nhóm Telegram →</a>
        <a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" class="btn-community-zalo" data-link-key="group_zalo">Vào nhóm Zalo</a>
      </div>
    </div>
  </div>

  <!-- CONTACT MODAL DIALOG -->
  <dialog id="contact-dialog" class="site-dialog contact-dialog" closedby="any" aria-labelledby="contact-dialog-title">
    <div class="dialog-header">
      <div>
        <h1 id="contact-dialog-title" class="dialog-title">Liên Hệ Ban Biên Tập Thông Tin Sàn</h1>
        <p class="dialog-subtitle">Gửi yêu cầu hỗ trợ mở tài khoản, góp ý tin tức hoặc hợp tác nội dung</p>
      </div>
      <form method="dialog">
        <button type="submit" value="close" class="dialog-close-btn" autofocus aria-label="Đóng hộp thoại liên hệ">✕</button>
      </form>
    </div>
    <div class="dialog-body">
      <form id="contact-form" class="contact-form">
        <div class="form-field">
          <label for="contact-name">Họ và tên</label>
          <input id="contact-name" type="text" required placeholder="Nguyễn Văn A">
        </div>
        <div class="form-field">
          <label for="contact-email">Email / Telegram</label>
          <input id="contact-email" type="text" required placeholder="email@domain.com hoặc @username">
        </div>
        <div class="form-field">
          <label for="contact-message">Nội dung chi tiết</label>
          <textarea id="contact-message" rows="3" required placeholder="Nhập câu hỏi hoặc yêu cầu của bạn..."></textarea>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-primary-cta">Gửi yêu cầu ngay</button>
        </div>
        <p id="contact-status" class="contact-status" role="status" hidden></p>
      </form>
    </div>
  </dialog>

  <!-- FOOTER -->
  <footer id="footer" class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col footer-col-wide">
          <div class="footer-brand-row">
            <span class="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 34 34" width="28" height="28" fill="none">
                <rect width="34" height="34" rx="8" fill="#132D52"/>
                <rect x="0.75" y="0.75" width="32.5" height="32.5" rx="7.25" stroke="#D4AF37" stroke-opacity="0.45" stroke-width="1.2"/>
                <path d="M9.5 23.5V15.5M17 23.5V10M24.5 23.5V13" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M9.5 15.5 17 10l7.5 3" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="17" cy="10" r="2.2" fill="#10B981"/>
              </svg>
            </span>
            <span class="footer-brand-name">Thông Tin Sàn</span>
          </div>
          <h3 class="footer-heading">Cảnh báo rủi ro</h3>
          <p class="footer-disclaimer">
            Đầu tư CFD dùng đòn bẩy sẽ có tỷ lệ rủi ro đáng kể. Hình thức đầu tư này có thể không phù hợp với tất cả mọi người. Hãy đảm bảo bạn hiểu rõ các rủi ro! *Website nhằm mục đích cung cấp thông tin, tin tức thị trường &amp; không phải lời khuyên đầu tư tài chính!
          </p>
        </div>

        <div class="footer-col">
          <h3 class="footer-heading">Chuyên mục chính</h3>
          <ul class="footer-links-list">
            <li><a href="../index.html">Bảng xếp hạng sàn Forex</a></li>
            <li><a href="../tin-tuc.html">Tin tức tài chính</a></li>
            <li><a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" data-link-key="group_telegram">Nhóm Telegram Cộng đồng</a></li>
            <li><a href="${escapeHtml(zaloUrl)}" target="_blank" rel="noopener noreferrer" data-link-key="group_zalo">Nhóm Zalo Hỗ trợ</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3 class="footer-heading">Chứng nhận</h3>
          <div class="dmca-wrapper">
            <a href="../index.html#footer" title="DMCA.com Protection Status">
              <img src="../assets/dmca-badge.svg" alt="DMCA.com Protection Status" width="121" height="24">
            </a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="copyright">&copy; 2026 Thông Tin Sàn (santop1.website). Bảo lưu mọi quyền.</p>
        <ul class="footer-bottom-menu">
          <li><a href="../index.html">Forex</a></li>
          <li><a href="../tin-tuc.html">Tin tức</a></li>
          <li><button type="button" class="footer-link-btn" command="show-modal" commandfor="contact-dialog" data-open-contact>Liên hệ</button></li>
        </ul>
      </div>
    </div>
  </footer>

  <script src="../links-config.js?v=${CACHE_VER}"></script>
  <script src="../news-data.js?v=${CACHE_VER}"></script>
  <script src="../article.js?v=${CACHE_VER}"></script>
</body>
</html>
`;
}

function main() {
  const newsJsonPath = path.join(ROOT, "data", "news.json");
  const raw = fs.readFileSync(newsJsonPath, "utf8");
  const parsed = JSON.parse(raw);
  const articles = Array.isArray(parsed.articles) ? parsed.articles : [];
  const updatedAtIso = parsed.updatedAt || new Date().toISOString();
  const links = loadSiteLinks();

  // 1. Pre-render all static SEO article pages in bai-viet/
  const outDir = path.join(ROOT, "bai-viet");
  fs.mkdirSync(outDir, { recursive: true });

  const generatedFiles = new Set();
  for (const article of articles) {
    const slug = safeSlugFilename(article.id);
    const filename = `${slug}.html`;
    generatedFiles.add(filename);
    const html = renderArticleHtml(article, articles, links, updatedAtIso);
    fs.writeFileSync(path.join(outDir, filename), html, "utf8");
  }

  // Remove stale HTML files for deleted articles
  for (const existing of fs.readdirSync(outDir)) {
    if (existing.endsWith(".html") && !generatedFiles.has(existing)) {
      fs.unlinkSync(path.join(outDir, existing));
    }
  }

  // 2. Generate sitemap.xml
  const todayDate = updatedAtIso.slice(0, 10);
  const sitemapEntries = [
    `  <url>
    <loc>${SITE_ORIGIN}/</loc>
    <lastmod>${todayDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`,
    `  <url>
    <loc>${SITE_ORIGIN}/tin-tuc.html</loc>
    <lastmod>${todayDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`,
  ];

  for (const article of articles) {
    const slug = safeSlugFilename(article.id);
    const isoDate = parseVietnameseDateToIso(article.publishedAt, updatedAtIso).slice(0, 10);
    const imgUrl = toAbsoluteUrl(article.image || "assets/news-stocks.svg");
    sitemapEntries.push(`  <url>
    <loc>${escapeXml(`${SITE_ORIGIN}/bai-viet/${slug}.html`)}</loc>
    <lastmod>${isoDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
      <image:title>${escapeXml(article.title)}</image:title>
    </image:image>
  </url>`);
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapEntries.join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemapXml, "utf8");

  // 3. Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /martin/

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT, "robots.txt"), robotsTxt, "utf8");

  console.log(`SEO build complete: ${articles.length} static pages in bai-viet/, sitemap.xml, robots.txt`);
}

main();
