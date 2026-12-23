(() => {
  const ROOT_ID = "yt-terminal-root";
  const OPEN_ID = "yt-terminal-open";
  const VIDEO_LINK_SELECTOR = 'a[href*="/watch?v="], a[href*="/shorts/"]';
  let refreshTimer;

  if (document.getElementById(ROOT_ID)) return;

  const root = document.createElement("section");
  root.id = ROOT_ID;
  root.setAttribute("aria-label", "YouTube terminal view");

  const header = document.createElement("header");
  header.className = "yt-terminal-header";

  const heading = document.createElement("div");
  heading.className = "yt-terminal-heading";
  heading.textContent = "youtube://";

  const status = document.createElement("span");
  status.className = "yt-terminal-status";

  const refreshButton = document.createElement("button");
  refreshButton.type = "button";
  refreshButton.textContent = "更新";
  refreshButton.setAttribute("aria-label", "動画一覧を更新");

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.textContent = "閉じる";
  closeButton.setAttribute("aria-label", "端末ビューを閉じる");

  const filter = document.createElement("input");
  filter.className = "yt-terminal-filter";
  filter.type = "search";
  filter.placeholder = "絞り込み...";
  filter.setAttribute("aria-label", "動画を絞り込み");

  const list = document.createElement("ol");
  list.className = "yt-terminal-list";

  header.append(heading, status, refreshButton, closeButton);
  root.append(header, filter, list);

  const openButton = document.createElement("button");
  openButton.id = OPEN_ID;
  openButton.type = "button";
  openButton.textContent = "端末ビュー";
  openButton.setAttribute("aria-label", "端末ビューを開く");

  document.documentElement.append(root, openButton);

  function getVideoCard(anchor) {
    return anchor.closest(
      "ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer"
    ) || anchor;
  }

  function getVideoTitle(anchor, card) {
    const titleElement = card.querySelector("#video-title, h3");
    return (
      anchor.getAttribute("title") ||
      anchor.getAttribute("aria-label") ||
      titleElement?.textContent?.trim() ||
      anchor.textContent.trim()
    );
  }

  function getVideoMetadata(card) {
    const metadata = card.querySelector("#metadata-line, #metadata");
    return metadata?.textContent?.replace(/\s+/g, " ").trim() || "";
  }

  function getVideoId(href) {
    const url = new URL(href, location.origin);
    if (url.pathname === "/watch") return url.searchParams.get("v");
    return url.pathname.match(/^\/shorts\/([^/?]+)/)?.[1] || null;
  }

  function renderVideos() {
    const videos = new Map();

    document.querySelectorAll(VIDEO_LINK_SELECTOR).forEach((anchor) => {
      if (root.contains(anchor)) return;

      const card = getVideoCard(anchor);
      const title = getVideoTitle(anchor, card);
      const videoId = getVideoId(anchor.href);
      if (!title || !videoId || videos.has(videoId)) return;

      videos.set(videoId, {
        title,
        href: anchor.href,
        metadata: getVideoMetadata(card)
      });
    });

    const query = filter.value.trim().toLocaleLowerCase();
    const matchingVideos = [...videos.values()].filter((video) =>
      `${video.title} ${video.metadata}`.toLocaleLowerCase().includes(query)
    );

    list.replaceChildren();
    matchingVideos.forEach((video, index) => {
      const item = document.createElement("li");
      item.className = "yt-terminal-row";

      const number = document.createElement("span");
      number.className = "yt-terminal-number";
      number.textContent = `${String(index + 1).padStart(3, "0")}`;

      const link = document.createElement("a");
      link.className = "yt-terminal-title";
      link.href = video.href;
      link.textContent = video.title;

      const metadata = document.createElement("span");
      metadata.className = "yt-terminal-metadata";
      metadata.textContent = video.metadata;

      item.append(number, link, metadata);
      list.append(item);
    });

    status.textContent = `${matchingVideos.length} files`;
    if (videos.size === 0) {
      const empty = document.createElement("li");
      empty.className = "yt-terminal-empty";
      empty.textContent = "動画が見つかりません。YouTubeの一覧を読み込んでから「更新」を押してください。";
      list.append(empty);
    }
  }

  function scheduleRefresh() {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(renderVideos, 250);
  }

  refreshButton.addEventListener("click", renderVideos);
  filter.addEventListener("input", renderVideos);
  closeButton.addEventListener("click", () => {
    root.hidden = true;
    openButton.hidden = false;
  });
  openButton.addEventListener("click", () => {
    root.hidden = false;
    openButton.hidden = true;
    renderVideos();
  });

  new MutationObserver(scheduleRefresh).observe(document.body, {
    childList: true,
    subtree: true
  });

  renderVideos();
})();
