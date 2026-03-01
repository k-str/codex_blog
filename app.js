const STORAGE_KEY = "my-blog-posts-v1";
const SITE_TITLE_KEY = "my-blog-site-title-v1";
const SITE_SUBTITLE_KEY = "my-blog-site-subtitle-v1";
const DEFAULT_SITE_TITLE = "My Blog";
const DEFAULT_SITE_SUBTITLE = "日々の学びを記録するシンプルなブログ";

const defaultPosts = [
  {
    id: 1,
    title: "ブログを始める理由",
    date: "2026-02-28",
    excerpt: "なぜ今ブログを始めるのか、目的を整理しました。",
    content: "このブログでは、学習メモや制作記録を残します。あとで振り返れる形にすることが目的です。\n\n最初は小さく始めて、少しずつ記事数を増やしていきます。"
  },
  {
    id: 2,
    title: "最初の技術スタック",
    date: "2026-02-28",
    excerpt: "まずはHTML/CSS/JavaScriptだけで公開可能な構成にしました。",
    content: "依存を増やしすぎないよう、最初は静的サイトで構築します。\n\n必要になった段階でNext.jsなどへ移行する方針です。"
  },
  {
    id: 3,
    title: "次にやること",
    date: "2026-02-28",
    excerpt: "タグ機能・ページネーション・お問い合わせの追加を予定しています。",
    content: "次の改善として、タグ機能や記事のカテゴリ分類を追加します。\n\n将来的にはCMS連携も検討します。"
  }
];

const pageType = document.body?.dataset.page || "";
const isEditPage = pageType === "edit";

let posts = loadPosts();
let currentKeyword = "";

function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...defaultPosts];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...defaultPosts];
    return parsed;
  } catch {
    return [...defaultPosts];
  }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function loadSiteTitle() {
  const saved = localStorage.getItem(SITE_TITLE_KEY);
  return saved && saved.trim() ? saved.trim() : DEFAULT_SITE_TITLE;
}

function saveSiteTitle(title) {
  localStorage.setItem(SITE_TITLE_KEY, title);
}

function loadSiteSubtitle() {
  const saved = localStorage.getItem(SITE_SUBTITLE_KEY);
  return saved && saved.trim() ? saved.trim() : DEFAULT_SITE_SUBTITLE;
}

function saveSiteSubtitle(subtitle) {
  localStorage.setItem(SITE_SUBTITLE_KEY, subtitle);
}

function applySiteBrand() {
  const siteTitle = loadSiteTitle();
  const siteSubtitle = loadSiteSubtitle();

  const titleTextEl = document.getElementById("siteTitleText");
  const titleLinkEl = document.getElementById("siteTitleLink");
  const subtitleEl = document.getElementById("siteSubtitleText");

  if (titleTextEl) titleTextEl.textContent = siteTitle;
  if (titleLinkEl) titleLinkEl.textContent = siteTitle;
  if (subtitleEl) subtitleEl.textContent = siteSubtitle;

  if (pageType === "view-detail") {
    document.title = `記事詳細 | ${siteTitle}`;
  } else if (pageType === "edit") {
    document.title = `編集ページ | ${siteTitle}`;
  } else {
    document.title = siteTitle;
  }
}

function setupBrandEditor() {
  const titleBtn = document.getElementById("editSiteTitleBtn");
  const subtitleBtn = document.getElementById("editSiteSubtitleBtn");

  if (titleBtn) {
    titleBtn.addEventListener("click", () => {
      const current = loadSiteTitle();
      const next = prompt("ブログの見出しタイトルを入力してください", current);
      if (next === null) return;

      const normalized = next.trim();
      if (!normalized) {
        alert("タイトルは空欄にできません。");
        return;
      }

      saveSiteTitle(normalized);
      applySiteBrand();
    });
  }

  if (subtitleBtn) {
    subtitleBtn.addEventListener("click", () => {
      const current = loadSiteSubtitle();
      const next = prompt("ブログの説明文を入力してください", current);
      if (next === null) return;

      const normalized = next.trim();
      if (!normalized) {
        alert("説明文は空欄にできません。");
        return;
      }

      saveSiteSubtitle(normalized);
      applySiteBrand();
    });
  }
}

function escapeHtml(text) {
  return (text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function contentToHtml(text) {
  return escapeHtml(text).replaceAll("\n", "<br>");
}

function excerptFromContent(text) {
  return text.replace(/\s+/g, " ").trim().slice(0, 60);
}

function sorted(items) {
  return [...items].sort((a, b) => {
    if (a.date === b.date) return b.id - a.id;
    return b.date.localeCompare(a.date);
  });
}

function filteredPosts() {
  const keyword = currentKeyword.trim().toLowerCase();
  const base = sorted(posts);
  if (!keyword) return base;

  return base.filter(
    (post) =>
      post.title.toLowerCase().includes(keyword) ||
      post.excerpt.toLowerCase().includes(keyword) ||
      post.content.toLowerCase().includes(keyword)
  );
}

function renderPostList() {
  const listEl = document.getElementById("postList");
  if (!listEl) return;

  const items = filteredPosts();
  if (items.length === 0) {
    listEl.innerHTML = "<p>該当する記事がありません。</p>";
    return;
  }

  listEl.innerHTML = items
    .map((post) => {
      const actionHtml = isEditPage
        ? `<div class="post-actions">
            <a class="btn btn-secondary" href="post.html?id=${post.id}">読む</a>
            <button class="btn" data-action="edit" data-id="${post.id}">編集</button>
            <button class="btn btn-secondary" data-action="delete" data-id="${post.id}">削除</button>
          </div>`
        : `<div class="post-actions"><a class="btn btn-secondary" href="post.html?id=${post.id}">読む</a></div>`;

      return `
      <article class="post-card">
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.excerpt)}</p>
        <div class="post-meta">${escapeHtml(post.date)}</div>
        ${actionHtml}
      </article>
    `;
    })
    .join("");
}

function setupSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;

  input.addEventListener("input", (e) => {
    currentKeyword = e.target.value;
    renderPostList();
  });
}

function openEditor(post) {
  const titleEl = document.getElementById("editorTitle");
  const idEl = document.getElementById("postId");
  const postTitle = document.getElementById("postTitle");
  const postDate = document.getElementById("postDate");
  const postExcerpt = document.getElementById("postExcerpt");
  const postContent = document.getElementById("postContent");

  if (!titleEl || !idEl || !postTitle || !postDate || !postExcerpt || !postContent) return;

  if (post) {
    titleEl.textContent = "日記を編集";
    idEl.value = String(post.id);
    postTitle.value = post.title;
    postDate.value = post.date;
    postExcerpt.value = post.excerpt;
    postContent.value = post.content;
  } else {
    titleEl.textContent = "新規日記";
    idEl.value = "";
    postTitle.value = "";
    postDate.value = new Date().toISOString().slice(0, 10);
    postExcerpt.value = "";
    postContent.value = "";
  }

  document.getElementById("postTitle")?.focus();
}

function clearEditor() {
  openEditor();
}

function setupEditor() {
  const form = document.getElementById("postForm");
  const newPostBtn = document.getElementById("newPostBtn");
  const cancelBtn = document.getElementById("cancelEditBtn");

  if (newPostBtn) {
    newPostBtn.addEventListener("click", () => openEditor());
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", clearEditor);
  }

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const idVal = document.getElementById("postId")?.value || "";
    const title = document.getElementById("postTitle")?.value.trim() || "";
    const date = document.getElementById("postDate")?.value || "";
    const excerptInput = document.getElementById("postExcerpt")?.value.trim() || "";
    const content = document.getElementById("postContent")?.value.trim() || "";

    if (!title || !date || !content) {
      alert("タイトル・日付・本文を入力してください。");
      return;
    }

    const excerpt = excerptInput || excerptFromContent(content);

    if (idVal) {
      const id = Number(idVal);
      posts = posts.map((post) =>
        post.id === id ? { ...post, title, date, excerpt, content } : post
      );
    } else {
      const nextId = posts.length ? Math.max(...posts.map((p) => p.id)) + 1 : 1;
      posts.push({ id: nextId, title, date, excerpt, content });
    }

    savePosts();
    renderPostList();
    clearEditor();
  });
}

function setupListActions() {
  const listEl = document.getElementById("postList");
  if (!listEl || !isEditPage) return;

  listEl.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const action = target.dataset.action;
    const id = Number(target.dataset.id);
    if (!action || !id) return;

    if (action === "edit") {
      const post = posts.find((p) => p.id === id);
      if (post) openEditor(post);
    }

    if (action === "delete") {
      const ok = confirm("この日記を削除しますか？");
      if (!ok) return;

      posts = posts.filter((p) => p.id !== id);
      savePosts();
      renderPostList();
      clearEditor();
    }
  });
}

function openEditorFromQuery() {
  if (!isEditPage) return;

  const params = new URLSearchParams(window.location.search);
  const editId = Number(params.get("edit"));
  if (!editId) return;

  const post = posts.find((p) => p.id === editId);
  if (post) openEditor(post);
}

function renderPostDetail() {
  const detailEl = document.getElementById("postDetail");
  if (!detailEl) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const post = posts.find((p) => p.id === id);

  if (!post) {
    detailEl.innerHTML = "<h2>記事が見つかりません</h2><p>URLをご確認ください。</p>";
    return;
  }

  detailEl.innerHTML = `
    <h2>${escapeHtml(post.title)}</h2>
    <p class="post-meta">公開日: ${escapeHtml(post.date)}</p>
    <p><a href="edit.html?edit=${post.id}">この日記を編集する</a></p>
    <div>${contentToHtml(post.content)}</div>
  `;
}

applySiteBrand();
setupBrandEditor();
renderPostList();
setupSearch();
setupEditor();
setupListActions();
openEditorFromQuery();
renderPostDetail();
if (isEditPage && !new URLSearchParams(window.location.search).get("edit")) {
  openEditor();
}
