/**
 * Bộ chuyển đổi Markdown chuẩn báo chí dùng chung cho /admin, bai-viet.html và SEO build
 * Hỗ trợ: ## H2, ### H3, #### H4, **đậm**, *nghiêng*, bảng Markdown (| ... |),
 * - / * / 1. danh sách, > trích dẫn, --- kẻ ngang, [chữ](link), ![chú thích](ảnh) và $\rightarrow$.
 */
(function (root) {
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    const clean = String(url || "").trim();
    if (/^(https?:\/\/|\/|\.\.\/|assets\/|data:image\/|#)/i.test(clean)) return clean;
    return "#";
  }

  function formatInline(raw) {
    let s = String(raw || "")
      .replace(/\$\\rightarrow\$/g, "→")
      .replace(/\$\\leftarrow\$/g, "←")
      .replace(/\$\\Rightarrow\$/g, "⇒");

    s = escapeHtml(s);

    // Inline links: [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, rawUrl) => {
      const href = sanitizeUrl(rawUrl.replace(/&amp;/g, "&"));
      const isExt = /^https?:\/\//i.test(href);
      const extAttr = isExt ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escapeHtml(href)}" class="article-inline-link"${extAttr}>${label}</a>`;
    });

    // Bold & italic
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");

    // Inline code
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  }

  function resolveImage(src, options = {}) {
    const clean = String(src || "").trim();
    if (options.imageResolver) {
      const resolved = options.imageResolver(clean);
      if (resolved) return resolved;
    }
    if (/^(https?:\/\/|data:image\/|\/|\.\.\/)/i.test(clean)) return clean;
    const prefix = options.assetPrefix || "";
    return `${prefix}${clean}`;
  }

  function splitTableRow(line) {
    const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
    return trimmed.split("|").map((cell) => cell.trim());
  }

  function isTableSeparator(line) {
    if (!line || !line.includes("|")) return false;
    const cells = splitTableRow(line);
    return cells.length >= 2 && cells.every((c) => /^:?-{3,}:?$/.test(c));
  }

  function normalizeForCompare(str) {
    return String(str || "")
      .replace(/^#+\s*/, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "")
      .slice(0, 36);
  }

  function renderMarkdown(bodyData, options = {}) {
    const rawText = Array.isArray(bodyData) ? bodyData.join("\n\n") : String(bodyData || "");
    const lines = rawText.replace(/\r\n/g, "\n").split("\n");
    const htmlParts = [];

    let i = 0;
    let paragraphCount = 0;
    let midCtaInserted = false;
    let lastWasDivider = false;
    const titleCompare = options.articleTitle ? normalizeForCompare(options.articleTitle) : "";

    const maybeInsertMidCta = () => {
      if (options.midArticleHtml && !midCtaInserted && paragraphCount === 3) {
        htmlParts.push(options.midArticleHtml);
        midCtaInserted = true;
      }
    };

    while (i < lines.length) {
      const line = lines[i].trim();

      if (!line) {
        i++;
        continue;
      }

      // Skip first-line duplicate title pasted with leading '#'
      if (
        htmlParts.length === 0 &&
        titleCompare &&
        line.startsWith("#") &&
        normalizeForCompare(line) === titleCompare
      ) {
        i++;
        continue;
      }

      // Horizontal rule --- or *** (collapse consecutive dividers)
      if (/^([-*_])\1{2,}$/.test(line)) {
        if (!lastWasDivider) {
          htmlParts.push('<hr class="article-divider">');
          lastWasDivider = true;
        }
        i++;
        continue;
      }
      lastWasDivider = false;

      // Markdown Pipe Table
      if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1].trim())) {
        const headers = splitTableRow(line);
        i += 2; // Skip header + separator
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().includes("|")) {
          const rowText = lines[i].trim();
          if (/^([-*_])\1{2,}$/.test(rowText)) break;
          bodyRows.push(splitTableRow(rowText));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead>`;
        const tbody = bodyRows.length
          ? `<tbody>${bodyRows
              .map(
                (cells) =>
                  `<tr>${headers
                    .map((_, colIdx) => `<td>${formatInline(cells[colIdx] || "")}</td>`)
                    .join("")}</tr>`
              )
              .join("")}</tbody>`
          : "";
        htmlParts.push(`<div class="article-table-wrap"><table class="article-md-table">${thead}${tbody}</table></div>`);
        paragraphCount++;
        maybeInsertMidCta();
        continue;
      }

      // Standalone image: ![caption](url)
      const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (imgMatch) {
        const alt = imgMatch[1].trim();
        const src = resolveImage(imgMatch[2], options);
        htmlParts.push(
          `<figure class="article-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt || "Hình minh họa")}" loading="lazy">${
            alt ? `<figcaption>${escapeHtml(alt)}</figcaption>` : ""
          }</figure>`
        );
        i++;
        continue;
      }

      // Headings #, ##, ###, #### (keep single <h1> for page title -> map #/## to h2, ### to h3, #### to h4)
      const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        const hashes = headingMatch[1].length;
        const tag = hashes <= 2 ? "h2" : hashes === 3 ? "h3" : "h4";
        htmlParts.push(`<${tag} class="article-subheading article-${tag}">${formatInline(headingMatch[2])}</${tag}>`);
        i++;
        continue;
      }

      // Blockquote >
      if (line.startsWith("> ")) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith("> ")) {
          quoteLines.push(lines[i].trim().slice(2));
          i++;
        }
        htmlParts.push(`<blockquote class="article-quote">${formatInline(quoteLines.join(" "))}</blockquote>`);
        continue;
      }

      // Unordered list (- , * , • )
      if (/^[-*•]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatInline(lines[i].trim().replace(/^[-*•]\s+/, ""))}</li>`);
          i++;
        }
        htmlParts.push(`<ul class="article-body-list">${items.join("")}</ul>`);
        paragraphCount++;
        maybeInsertMidCta();
        continue;
      }

      // Ordered list (1. , 2. )
      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatInline(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
          i++;
        }
        htmlParts.push(`<ol class="article-body-ol">${items.join("")}</ol>`);
        paragraphCount++;
        maybeInsertMidCta();
        continue;
      }

      // Normal paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s+|[-*•]\s+|\d+\.\s+|>\s+|!\[|([-*_])\1{2,}$)/.test(lines[i].trim()) &&
        !(lines[i].trim().includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1].trim()))
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      htmlParts.push(`<p>${formatInline(paraLines.join(" "))}</p>`);
      paragraphCount++;
      maybeInsertMidCta();
    }

    return htmlParts.join("\n");
  }

  function estimateReadMinutes(bodyData) {
    const raw = Array.isArray(bodyData) ? bodyData.join(" ") : String(bodyData || "");
    const words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
    return Math.max(1, Math.round(words / 220));
  }

  const api = { escapeHtml, renderMarkdown, estimateReadMinutes };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.ArticleMarkdown = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
