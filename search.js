"use strict";
const formatOf = (x) =>
  x.anime ? "Anime" : x.type === "movie" ? "Movies" : "Shows";
const searchTypes = ["All", "Movies", "Shows", "Anime"];
const inType = (list, type) =>
  type === "All" ? list : list.filter((x) => formatOf(x) === type);
const trendingSamples = [64, 20, 0, 42, 4, 22, 41, 9, 26, 1, 40, 37, 2, 7].map(
  (i) => sample[i],
);
const toTitles = (list) =>
  list
    .filter((d) => d.poster_path && ["movie", "tv"].includes(d.media_type))
    .map((d) => normalize(d, d.media_type));
function pick(a) {
  return a[Math.floor(Math.random() * a.length)];
}
async function fullCatalog(rev) {
  const lists = token
    ? await Promise.all(["movie", "tv", "anime"].map(collection))
    : [sample];
  if (rev === revision)
    main.innerHTML = group("Full catalog", unique(lists.flat()), 0);
}
$("#search").onclick = () => {
  popup(`<div class="finder">
 <div class="finderTop"><label>${icon("search")}<input id="query" autocomplete="off" aria-label="Search movies, shows, anime" placeholder="Search movies, shows, anime…"></label>
 <div class="filters">${searchTypes.map((t) => `<button data-type="${t}">${t}</button>`).join("")}</div></div>
 <div class="finderBody"><h4 id="resultLabel"></h4><div class="hits" aria-live="polite"></div>
 <h4>Browse by service</h4><div class="services">${brands.map(([id, name]) => `<button data-provider="${id}">${{ 8: "Netflix", 9: "Prime Video", 283: "Crunchyroll", 15: "Hulu" }[id] || name}</button>`).join("")}</div></div>
 <div class="finderFoot"><a href="#catalog">Explore the full catalog　→</a><small><kbd>↑</kbd> <kbd>↓</kbd> Move　<kbd>↵</kbd> Open　<kbd>⇧ ↵</kbd> Play</small></div></div>`);
  const panel = $(".finder"),
    q = $("#query"),
    hits = $(".hits"),
    label = $("#resultLabel"),
    scroll = $(".finderBody");
  let type = "All",
    index = 0,
    items = [],
    latest = 0,
    timeout,
    trends = trendingSamples;

  function select(i, move = false) {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    Array.from(hits.children).forEach((el, j) =>
      el.classList.toggle("chosen", j === index),
    );
    if (move) hits.children[index].scrollIntoView({ block: "nearest" });
  }
  function render(list, heading) {
    items = inType(list, type).slice(0, q.value.trim() ? 30 : 6);
    label.textContent = heading;
    hits.innerHTML =
      items
        .map((x) => {
          db.set(key(x), x);
          return `<div class="hit"><a href="#watch/${key(x)}"><img alt="" src="${esc(x.poster)}"><div><strong>${esc(x.title)}</strong><small>${x.anime ? "Anime" : x.type === "tv" ? "Series" : "Movie"}　·　${esc(x.year || "—")}　·　★ ${x.rating}</small></div><span>↵ Open</span></a><a class="quickPlay" href="#watch/${key(x)}/play" aria-label="Play ${esc(x.title)}">${icon("play")}</a></div>`;
        })
        .join("") ||
      '<p class="noHits">No titles found. Try another title or filter.</p>';
    Array.from(hits.children).forEach(
      (el, j) => (el.onmouseenter = () => select(j)),
    );
    scroll.scrollTop = 0;
    select(0);
  }
  function update() {
    const id = ++latest,
      term = q.value.trim();
    clearTimeout(timeout);
    panel
      .querySelectorAll("[data-type]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(type === b.dataset.type)),
      );
    if (!term) {
      render(trends, "Trending today");
      return;
    }
    const local = sample.filter((x) =>
      x.title.toLowerCase().includes(term.toLowerCase()),
    );
    render(local, token ? "Searching…" : "Search results");
    if (token)
      timeout = setTimeout(async () => {
        try {
          const res = await api("search/multi", { query: term });
          if (panel.isConnected && id === latest)
            render(
              unique([...toTitles(res.results), ...local]),
              "Search results",
            );
        } catch {
          if (panel.isConnected && id === latest)
            render(local, "Local results");
        }
      }, 260);
  }
  panel.querySelectorAll("[data-type]").forEach(
    (b) =>
      (b.onclick = () => {
        type = b.dataset.type;
        update();
        q.focus();
      }),
  );
  panel.querySelectorAll("[data-provider]").forEach(
    (b) =>
      (b.onclick = () => {
        provider = Number(b.dataset.provider);
        modal.close();
        if (location.hash === "#home") route();
        else location.hash = "home";
      }),
  );
  panel.querySelector(".finderFoot a").onclick = () => {
    provider = 0;
  };
  q.oninput = update;
  q.onkeydown = (e) => {
    if (e.isComposing) return;
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      select(index + (e.key === "ArrowDown" ? 1 : -1), true);
    }
    if (e.key === "Enter" && items[index]) {
      e.preventDefault();
      const hash = "#watch/" + key(items[index]) + (e.shiftKey ? "/play" : "");
      modal.close();
      if (location.hash === hash) route();
      else location.hash = hash;
    }
  };
  modal.addEventListener(
    "close",
    () => {
      clearTimeout(timeout);
      latest++;
    },
    { once: true },
  );
  update();
  q.focus();
  if (token)
    api("trending/all/day")
      .then((d) => {
        if (!panel.isConnected) return;
        trends = unique([...toTitles(d.results), ...trendingSamples]);
        if (!q.value.trim()) update();
      })
      .catch(() => {});
};
