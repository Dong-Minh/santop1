(() => {
  "use strict";

  const STORAGE_GH_KEY = "thongtinsan_cms_github_v1";
  const STORAGE_DRAFT_KEY = "thongtinsan_cms_articles_v1";

  const CATEGORY_LABELS = {
    forex: "Tiền tệ",
    commodities: "Hàng hoá",
    stocks: "Chứng khoán",
    macro: "Kinh tế",
    crypto: "Crypto",
  };

  let articles = [];
  let selectedId = null;
  let pendingImageUpload = null; // { filename, base64, dataUrl }
  let ghConfig = loadGhConfig();

  // DOM refs
  const listEl = document.getElementById("articles-list");
  const countEl = document.getElementById("article-count");
  const searchEl = document.getElementById("admin-search-input");
  const toastEl = document.getElementById("admin-toast");
  const connPill = document.getElementById("conn-pill");
  const connPillText = document.getElementById("conn-pill-text");

  const fTitle = document.getElementById("f-title");
  const fCategory = document.getElementById("f-category");
  const fAuthor = document.getElementById("f-author");
  const fTime = document.getElementById("f-time");
  const fFeatured = document.getElementById("f-featured");
  const fSubhero = document.getElementById("f-subhero");
  const fHot = document.getElementById("f-hot");
  const fPopular = document.getElementById("f-popular");
  const fImageFile = document.getElementById("f-image-file");
  const fImageUrl = document.getElementById("f-image-url");
  const coverPreviewImg = document.getElementById("cover-preview-img");
  const uploadNote = document.getElementById("upload-file-note");
  const fExcerpt = document.getElementById("f-excerpt");
  const fHl1 = document.getElementById("f-hl-1");
  const fHl2 = document.getElementById("f-hl-2");
  const fHl3 = document.getElementById("f-hl-3");
  const fBody = document.getElementById("f-body");
  const titleCounter = document.getElementById("title-counter");
  const wordCounter = document.getElementById("word-counter");

  const editorForm = document.getElementById("article-form");
  const previewPane = document.getElementById("preview-pane");

  function showToast(msg, type = "info") {
    toastEl.textContent = msg;
    toastEl.className = `admin-toast ${type === "success" ? "is-success" : type === "error" ? "is-error" : ""}`;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toastEl.hidden = true;
    }, 4200);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || `bai-viet-${Date.now()}`;
  }

  function nowFormatted() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} • ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function toUtf8Base64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  }

  function fromUtf8Base64(b64) {
    const binary = atob(b64.replace(/\n/g, ""));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function loadGhConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_GH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function updateConnectionUI() {
    if (ghConfig && ghConfig.repo && ghConfig.token) {
      connPill.className = "conn-pill is-online";
      connPillText.textContent = `Đã kết nối: ${ghConfig.repo} (${ghConfig.branch || "main"})`;
    } else {
      connPill.className = "conn-pill is-local";
      connPillText.textContent = "Chưa nối GitHub (Chế độ Nháp)";
    }
  }

  // GitHub Contents API helper
  async function ghRequest(path, options = {}) {
    const url = `https://api.github.com/repos/${ghConfig.repo}/contents/${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${ghConfig.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `GitHub API lỗi ${res.status}`);
    }
    return res.json();
  }

  async function loadInitialArticles() {
    // 1. If connected to GitHub, fetch freshest data/news.json from repo
    if (ghConfig && ghConfig.repo && ghConfig.token) {
      try {
        const file = await ghRequest(`data/news.json?ref=${encodeURIComponent(ghConfig.branch || "main")}`);
        const parsed = JSON.parse(fromUtf8Base64(file.content));
        if (parsed && Array.isArray(parsed.articles)) {
          articles = parsed.articles;
          saveLocalBackup();
          return;
        }
      } catch (err) {
        showToast(`Không đọc được data/news.json từ GitHub (${err.message}), dùng dữ liệu cục bộ.`, "error");
      }
    }

    // 2. Try live site ../data/news.json
    try {
      const res = await fetch(`../data/news.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.articles) && json.articles.length) {
          articles = json.articles;
        }
      }
    } catch (_) {}

    // 3. Local draft backup override if present & newer
    try {
      const saved = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) articles = parsed;
      }
    } catch (_) {}

    // 4. Fallback to window.NEWS_ARTICLES
    if (!articles.length && Array.isArray(window.NEWS_ARTICLES)) {
      articles = JSON.parse(JSON.stringify(window.NEWS_ARTICLES));
    }
  }

  function saveLocalBackup() {
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(articles));
    } catch (_) {}
  }

  function resolvePreviewImgSrc(imgPath) {
    if (!imgPath) return "../assets/news-gold.svg";
    if (imgPath.startsWith("http") || imgPath.startsWith("data:") || imgPath.startsWith("../")) return imgPath;
    return `../${imgPath}`;
  }

  function renderArticleList() {
    const q = (searchEl.value || "").trim().toLowerCase();
    countEl.textContent = String(articles.length);

    const visible = articles
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => !q || `${item.title} ${item.categoryLabel}`.toLowerCase().includes(q));

    listEl.innerHTML = visible
      .map(
        ({ item, idx }) => `
      <div class="article-list-item ${item.id === selectedId ? "is-selected" : ""}" data-select-id="${escapeHtml(item.id)}">
        <div class="ali-top">
          <div class="ali-badges">
            <span class="ali-cat">${escapeHtml(item.categoryLabel || CATEGORY_LABELS[item.category] || "Tin tức")}</span>
            ${item.featured ? `<span class="ali-featured">★ Tiêu điểm</span>` : ""}
          </div>
          <div class="ali-move-btns">
            <button type="button" data-move-up="${idx}" title="Đưa lên trên" ${idx === 0 ? "disabled" : ""}>↑</button>
            <button type="button" data-move-down="${idx}" title="Đưa xuống dưới" ${idx === articles.length - 1 ? "disabled" : ""}>↓</button>
          </div>
        </div>
        <h3 class="ali-title">${escapeHtml(item.title)}</h3>
        <div class="ali-meta">${escapeHtml(item.publishedAt || item.timeAgo || "")}</div>
      </div>`
      )
      .join("");
  }

  function fillForm(article) {
    selectedId = article ? article.id : null;
    pendingImageUpload = null;
    uploadNote.textContent = "Hỗ trợ JPG, PNG, WebP (tự nén < 1200px)";

    if (!article) {
      fTitle.value = "";
      fCategory.value = "commodities";
      fAuthor.value = "Ban Phân Tích Thông Tin Sàn";
      fTime.value = "Vừa đăng";
      fFeatured.checked = false;
      fSubhero.checked = true;
      fHot.checked = true;
      fPopular.checked = false;
      fImageUrl.value = "assets/news-gold.svg";
      coverPreviewImg.src = "../assets/news-gold.svg";
      fExcerpt.value = "";
      fHl1.value = "";
      fHl2.value = "";
      fHl3.value = "";
      fBody.value = "";
    } else {
      fTitle.value = article.title || "";
      fCategory.value = article.category || "forex";
      fAuthor.value = article.author || "Ban Phân Tích Thông Tin Sàn";
      fTime.value = article.timeAgo || "Vừa đăng";
      fFeatured.checked = Boolean(article.featured);
      fSubhero.checked = Boolean(article.subHero);
      fHot.checked = (article.tags || []).includes("hot");
      fPopular.checked = (article.tags || []).includes("popular");
      fImageUrl.value = article.image || "assets/news-gold.svg";
      coverPreviewImg.src = resolvePreviewImgSrc(article.image);
      fExcerpt.value = article.excerpt || "";
      const hl = article.highlights || [];
      fHl1.value = hl[0] || "";
      fHl2.value = hl[1] || "";
      fHl3.value = hl[2] || "";
      fBody.value = Array.isArray(article.body) ? article.body.join("\n\n") : String(article.body || "");
    }

    updateCounters();
    renderArticleList();
  }

  function updateCounters() {
    const len = fTitle.value.trim().length;
    titleCounter.textContent = `${len} ký tự ${len >= 45 && len <= 85 ? "(Chuẩn SEO)" : ""}`;
    titleCounter.className = `seo-counter ${len >= 45 && len <= 85 ? "is-good" : len > 95 ? "is-warn" : ""}`;

    const words = fBody.value.trim() ? fBody.value.trim().split(/\s+/).length : 0;
    wordCounter.textContent = `${words} từ`;
  }

  function collectFormArticle() {
    const title = fTitle.value.trim();
    if (!title) {
      showToast("Vui lòng nhập Tiêu đề bài viết.", "error");
      fTitle.focus();
      return null;
    }

    const cat = fCategory.value;
    const tags = ["latest", cat];
    if (fHot.checked) tags.push("hot");
    if (fPopular.checked) tags.push("popular");

    const highlights = [fHl1.value.trim(), fHl2.value.trim(), fHl3.value.trim()].filter(Boolean);
    const bodyParagraphs = fBody.value
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const existing = selectedId ? articles.find((a) => a.id === selectedId) : null;
    const id = existing ? existing.id : slugify(title);

    return {
      id,
      title,
      excerpt: fExcerpt.value.trim() || bodyParagraphs[0]?.slice(0, 180) || title,
      image: fImageUrl.value.trim() || "assets/news-gold.svg",
      category: cat,
      categoryLabel: CATEGORY_LABELS[cat] || "Tin tức",
      tags: [...new Set(tags)],
      author: fAuthor.value.trim() || "Ban Phân Tích Thông Tin Sàn",
      timeAgo: fTime.value.trim() || "Vừa đăng",
      publishedAt: existing?.publishedAt || nowFormatted(),
      featured: fFeatured.checked,
      subHero: fSubhero.checked,
      highlights,
      body: bodyParagraphs,
    };
  }

  function saveCurrentArticleToState(silent = false) {
    const item = collectFormArticle();
    if (!item) return null;

    if (item.featured) {
      articles.forEach((a) => {
        if (a.id !== item.id) a.featured = false;
      });
    }

    const idx = articles.findIndex((a) => a.id === item.id);
    if (idx >= 0) {
      articles[idx] = item;
    } else {
      articles.unshift(item);
    }

    selectedId = item.id;
    saveLocalBackup();
    renderArticleList();
    if (!silent) showToast("Đã lưu bài vào danh sách! Nhấn “Xuất bản lên Web” để cập nhật santop1.website.", "success");
    return item;
  }

  // Client-side image compression (< 1200px JPEG) for fast web loading
  function handleImageUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1200;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
        const base64 = dataUrl.split(",")[1];
        const safeName = `${slugify(fTitle.value || file.name.replace(/\.[^.]+$/, ""))}-${Date.now().toString().slice(-5)}.jpg`;

        pendingImageUpload = { filename: safeName, base64, dataUrl };
        coverPreviewImg.src = dataUrl;
        fImageUrl.value = `assets/uploads/${safeName}`;
        uploadNote.textContent = `Đã chọn ảnh nén (${canvas.width}×${canvas.height}px) — sẽ tự tải lên khi Xuất bản.`;
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // Publish to GitHub (auto-triggers Netlify deploy in ~15 seconds)
  async function publishToGitHub() {
    const saved = saveCurrentArticleToState(true);
    if (!saved) return;

    if (!ghConfig || !ghConfig.repo || !ghConfig.token) {
      document.getElementById("github-dialog").showModal();
      showToast("Hãy nhập GitHub Repo & Token 1 lần để tự động xuất bản lên santop1.website!", "info");
      return;
    }

    const publishBtn = document.getElementById("btn-publish-all");
    publishBtn.disabled = true;
    publishBtn.textContent = "⏳ Đang xuất bản...";

    try {
      const branch = ghConfig.branch || "main";

      // 1. Upload pending cover image if staff selected a local file
      if (pendingImageUpload) {
        const imgPath = `assets/uploads/${pendingImageUpload.filename}`;
        await ghRequest(imgPath, {
          method: "PUT",
          body: JSON.stringify({
            message: `CMS: Upload ảnh bìa ${pendingImageUpload.filename}`,
            content: pendingImageUpload.base64,
            branch,
          }),
        });
        pendingImageUpload = null;
        uploadNote.textContent = "Đã tải ảnh bìa lên kho thành công!";
      }

      // 2. Get current sha of data/news.json if it exists
      let sha;
      try {
        const existing = await ghRequest(`data/news.json?ref=${encodeURIComponent(branch)}`);
        sha = existing.sha;
      } catch (_) {}

      const payload = JSON.stringify(
        {
          updatedAt: new Date().toISOString(),
          articles,
        },
        null,
        2
      );

      await ghRequest("data/news.json", {
        method: "PUT",
        body: JSON.stringify({
          message: `CMS: Cập nhật bài viết "${saved.title}"`,
          content: toUtf8Base64(payload),
          branch,
          ...(sha ? { sha } : {}),
        }),
      });

      showToast("🚀 Xuất bản thành công! Netlify đang tự cập nhật santop1.website (chờ ~15–30 giây).", "success");
    } catch (err) {
      showToast(`Lỗi xuất bản GitHub: ${err.message}`, "error");
    } finally {
      publishBtn.disabled = false;
      publishBtn.textContent = "🚀 Xuất bản lên Web";
    }
  }

  function downloadNewsJson() {
    saveCurrentArticleToState(true);
    const payload = JSON.stringify({ updatedAt: new Date().toISOString(), articles }, null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "news.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Đã tải file news.json — chép vào thư mục data/news.json nếu bạn upload thủ công.", "success");
  }

  function renderPreview() {
    const item = collectFormArticle();
    if (!item) return;

    const inline = (t) =>
      escapeHtml(t)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>");

    const bodyHtml = item.body
      .map((block) => {
        if (block.startsWith("## ")) return `<h3>${inline(block.slice(3))}</h3>`;
        if (block.startsWith("> ")) return `<blockquote>${inline(block.slice(2))}</blockquote>`;
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length && lines.every((l) => l.startsWith("- ") || l.startsWith("• "))) {
          return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^[-•]\s+/, ""))}</li>`).join("")}</ul>`;
        }
        return `<p>${inline(block).replace(/\n/g, "<br>")}</p>`;
      })
      .join("");

    const imgSrc = pendingImageUpload ? pendingImageUpload.dataUrl : resolvePreviewImgSrc(item.image);

    previewPane.innerHTML = `
      <h1>${escapeHtml(item.title)}</h1>
      <div class="preview-meta">${escapeHtml(item.categoryLabel)} • ${escapeHtml(item.author)} • ${escapeHtml(item.publishedAt)} (${escapeHtml(item.timeAgo)})</div>
      <div class="preview-cover"><img src="${imgSrc}" alt="${escapeHtml(item.title)}"></div>
      ${
        item.highlights.length
          ? `<div class="preview-highlights"><h3>Điểm chính đáng chú ý</h3><ul>${item.highlights
              .map((h) => `<li>${escapeHtml(h)}</li>`)
              .join("")}</ul></div>`
          : ""
      }
      <div class="preview-body">${bodyHtml}</div>
      <div class="preview-ib-note">★ Khung CTA Top 4 sàn IB (GTCFX, EC Markets, STARTRADER, Exness) sẽ tự động hiển thị tại đây khi lên web.</div>
    `;
  }

  // Simple Word-like formatting helper for textarea
  function applyMdFormat(action) {
    const start = fBody.selectionStart;
    const end = fBody.selectionEnd;
    const selected = fBody.value.slice(start, end);
    let insert = "";

    switch (action) {
      case "bold":
        insert = `**${selected || "chữ in đậm"}**`;
        break;
      case "italic":
        insert = `*${selected || "chữ in nghiêng"}*`;
        break;
      case "heading":
        insert = `\n\n## ${selected || "Tiêu đề mục phụ"}\n\n`;
        break;
      case "list":
        insert = `\n- ${selected || "Ý chính 1"}\n- Ý chính 2\n`;
        break;
      case "quote":
        insert = `\n\n> ${selected || "Nhận định nổi bật của chuyên gia..."}\n\n`;
        break;
    }

    fBody.setRangeText(insert, start, end, "end");
    fBody.focus();
    updateCounters();
  }

  function initEvents() {
    // Select / Reorder articles
    listEl.addEventListener("click", (event) => {
      const upBtn = event.target.closest("[data-move-up]");
      if (upBtn) {
        event.stopPropagation();
        const i = Number(upBtn.dataset.moveUp);
        if (i > 0) {
          [articles[i - 1], articles[i]] = [articles[i], articles[i - 1]];
          saveLocalBackup();
          renderArticleList();
        }
        return;
      }

      const downBtn = event.target.closest("[data-move-down]");
      if (downBtn) {
        event.stopPropagation();
        const i = Number(downBtn.dataset.moveDown);
        if (i < articles.length - 1) {
          [articles[i], articles[i + 1]] = [articles[i + 1], articles[i]];
          saveLocalBackup();
          renderArticleList();
        }
        return;
      }

      const row = event.target.closest("[data-select-id]");
      if (row) {
        const found = articles.find((a) => a.id === row.dataset.selectId);
        if (found) fillForm(found);
      }
    });

    searchEl.addEventListener("input", renderArticleList);

    document.getElementById("btn-new-article").addEventListener("click", () => {
      fillForm(null);
      fTitle.focus();
    });

    document.getElementById("btn-save-draft").addEventListener("click", () => saveCurrentArticleToState(false));
    document.getElementById("btn-publish-all").addEventListener("click", publishToGitHub);
    document.getElementById("btn-download-json").addEventListener("click", downloadNewsJson);

    document.getElementById("btn-delete-article").addEventListener("click", () => {
      if (!selectedId) return;
      if (!confirm("Bạn có chắc muốn xóa bài viết này khỏi danh sách?")) return;
      articles = articles.filter((a) => a.id !== selectedId);
      saveLocalBackup();
      fillForm(articles[0] || null);
      showToast("Đã xóa bài viết khỏi danh sách (nhớ bấm Xuất bản lên Web để cập nhật).", "info");
    });

    document.getElementById("btn-copy-link").addEventListener("click", () => {
      const item = saveCurrentArticleToState(true);
      if (!item) return;
      const base = window.location.origin.startsWith("http") ? window.location.origin : "https://santop1.website";
      const shareUrl = `${base}/tin-tuc.html?bai=${encodeURIComponent(item.id)}`;
      navigator.clipboard?.writeText(shareUrl).then(
        () => showToast(`Đã copy link chia sẻ: ${shareUrl}`, "success"),
        () => showToast(`Link bài viết: ${shareUrl}`, "info")
      );
    });

    // Editor / Preview tabs
    document.querySelectorAll("[data-editor-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const mode = tab.dataset.editorTab;
        document.querySelectorAll("[data-editor-tab]").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        editorForm.hidden = mode !== "write";
        previewPane.hidden = mode !== "preview";
        if (mode === "preview") renderPreview();
      });
    });

    // Cover image presets & file upload
    document.querySelectorAll("[data-preset-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pendingImageUpload = null;
        fImageUrl.value = btn.dataset.presetImg;
        coverPreviewImg.src = resolvePreviewImgSrc(btn.dataset.presetImg);
        uploadNote.textContent = "Đang dùng ảnh tài chính có sẵn.";
      });
    });

    fImageUrl.addEventListener("input", () => {
      pendingImageUpload = null;
      coverPreviewImg.src = resolvePreviewImgSrc(fImageUrl.value.trim());
    });

    fImageFile.addEventListener("change", () => handleImageUpload(fImageFile.files?.[0]));

    // Markdown toolbar & counters
    document.querySelectorAll("[data-md]").forEach((btn) => {
      btn.addEventListener("click", () => applyMdFormat(btn.dataset.md));
    });
    fTitle.addEventListener("input", updateCounters);
    fBody.addEventListener("input", updateCounters);

    // GitHub connection dialog
    const ghDialog = document.getElementById("github-dialog");
    const ghForm = document.getElementById("github-config-form");
    const ghRepo = document.getElementById("gh-repo");
    const ghBranch = document.getElementById("gh-branch");
    const ghToken = document.getElementById("gh-token");
    const ghMsg = document.getElementById("gh-status-msg");

    document.getElementById("btn-open-github").addEventListener("click", () => {
      ghMsg.hidden = true;
      if (ghConfig) {
        ghRepo.value = ghConfig.repo || "";
        ghBranch.value = ghConfig.branch || "main";
        ghToken.value = ghConfig.token || "";
      }
      if (!("commandForElement" in HTMLButtonElement.prototype)) {
        ghDialog.showModal();
      }
    });

    ghForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const candidate = {
        repo: ghRepo.value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, ""),
        branch: ghBranch.value.trim() || "main",
        token: ghToken.value.trim(),
      };

      ghMsg.hidden = false;
      ghMsg.className = "gh-status-msg";
      ghMsg.textContent = "Đang kiểm tra kết nối tới GitHub...";

      try {
        const res = await fetch(`https://api.github.com/repos/${candidate.repo}`, {
          headers: { Authorization: `Bearer ${candidate.token}`, Accept: "application/vnd.github+json" },
        });
        if (!res.ok) throw new Error(`Không truy cập được repo (Mã ${res.status}). Kiểm tra lại tên repo và quyền Contents: Read & Write của Token.`);
        ghConfig = candidate;
        localStorage.setItem(STORAGE_GH_KEY, JSON.stringify(ghConfig));
        updateConnectionUI();
        ghMsg.className = "gh-status-msg ok";
        ghMsg.textContent = "✅ Kết nối thành công! Đang đồng bộ danh sách bài viết mới nhất...";
        await loadInitialArticles();
        fillForm(articles[0] || null);
        setTimeout(() => ghDialog.close(), 900);
      } catch (err) {
        ghMsg.className = "gh-status-msg err";
        ghMsg.textContent = `❌ ${err.message}`;
      }
    });

    document.getElementById("btn-disconnect-gh").addEventListener("click", () => {
      ghConfig = null;
      localStorage.removeItem(STORAGE_GH_KEY);
      ghToken.value = "";
      updateConnectionUI();
      ghDialog.close();
      showToast("Đã ngắt kết nối và xóa GitHub Token khỏi máy này.", "info");
    });

    // Dialog light-dismiss fallback
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = ghDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let downOut = false;
      ghDialog.addEventListener("pointerdown", (e) => { downOut = outside(e); });
      ghDialog.addEventListener("pointerup", (e) => { if (downOut && outside(e)) ghDialog.close(); });
    }
    ghDialog.addEventListener("close", () => { ghDialog.returnValue = ""; });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    updateConnectionUI();
    initEvents();
    await loadInitialArticles();
    fillForm(articles[0] || null);
  });
})();
