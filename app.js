"use strict";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  menu = $("aside"),
  modal = $("dialog");
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const paths = {
  Watched: "M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  search: "M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  user: "M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  play: "M6 4l13 8-13 8Z",
  info: "M12 11v6M12 7v.2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  Loved: "M12 21L3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z",
  History: "M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  Watchlist: "M5 3h14v18l-7-5-7 5Z",
  full: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  copy: "M8 8h11v13H8zM5 16H3V3h13v2",
  shuffle: "M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5",
  flag: "M5 22V3h14l-3 5 3 5H5",
  moon: "M20 16A10 10 0 0 1 8 3 10 10 0 1 0 20 16Z",
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" stroke="currentColor" fill="${n === "play" ? "currentColor" : "none"}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[n]}"/></svg>`;
$("#search").innerHTML = icon("search");
$("#user").innerHTML = icon("user");
let timer,
  notice,
  revision = 0,
  provider = 0,
  page = "",
  who = localStorage.nixUser || "",
  token =
    location.port === "8787" && location.search !== "?local" ? "server" : "";
const key = (x) => x.type + "-" + x.id,
  db = new Map(sample.map((x) => [key(x), x]));
const categories = {
    home: "Home",
    movie: "Movies",
    tv: "TV Shows",
    anime: "Anime",
  },
  tabs = ["History", "Loved", "Watchlist", "Watched"];
const brands = [
  [8, "NETFLIX", "#ff2237", [20, 24, 26, 27, 29, 34, 37, 38, 46, 58]],
  [9, "prime video", "#26baff", [30, 4, 10, 11, 12, 1]],
  [350, "Apple TV+", "#fff", [60, 61, 62, 63]],
  [337, "Disney+", "#739aff", [3, 5, 16, 18, 25, 31, 33, 47, 53, 64]],
  [
    283,
    "crunchyroll",
    "#ff792b",
    [40, 41, 42, 43, 44, 45, 48, 49, 50, 51, 52, 54, 55, 59],
  ],
  [1899, "HBO Max", "#fff", [0, 6, 7, 8, 13, 14, 19, 21, 22, 23, 32, 36, 39]],
  [15, "hulu", "#23e898", [35, 40, 41, 44, 48, 51, 52]],
  [531, "Paramount+", "#87afff", [10, 1]],
  [386, "Peacock", "#fff", [4, 13]],
];
function toast(s) {
  let o = $("output");
  o.textContent = s;
  o.hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => (o.hidden = true), 3600);
}
const closeMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function popup(html) {
  menu.hidden = true;
  modal.innerHTML =
    `<button class="round modalClose" type="button" aria-label="Close dialog" onclick="this.parentNode.close()">${closeMark}</button>` +
    html;
  if (!modal.open) modal.showModal();
}
modal.onclick = (e) => {
  if (
    e.target === modal &&
    (e.clientX < modal.getBoundingClientRect().left ||
      e.clientX > modal.getBoundingClientRect().right)
  )
    modal.close();
};
const lists = () => ({
  History: [],
  Watchlist: [],
  Loved: [],
  Watched: [],
  ...JSON.parse(localStorage["nix:" + who] || "{}"),
});
function save(tab, x) {
  let a = lists(),
    exists = a[tab].some((y) => key(y) === key(x));
  a[tab] = a[tab].filter((y) => key(y) !== key(x));
  if (!exists || tab === "History") a[tab].unshift(x);
  if (tab === "History") a[tab] = a[tab].slice(0, 120);
  localStorage["nix:" + who] = JSON.stringify(a);
}
function cards(items, rows = 0) {
  return `<div class="grid rows${rows}">${items
    .slice(0, rows ? rows * 8 : undefined)
    .map((x) => {
      if (!db.has(key(x)) || x.genres) db.set(key(x), x);
      return `<div class="posterCell"><a class="card" href="#watch/${key(x)}"><img loading="lazy" src="${esc(x.poster)}" alt="${esc(x.title)}"><div class="cap"><b>${esc(x.title)}</b><small>${x.year}</small></div></a>${actions(x)}</div>`;
    })
    .join("")}</div>`;
}
function group(label, items, rows, link = "") {
  return items.length
    ? `<section><div class="bar"><h2>${esc(label)}</h2>${link ? `<a class="muted" href="#${link}">View all ›</a>` : ""}</div>${cards(items, rows)}</section>`
    : "";
}
async function api(path, params = {}) {
  let r = await fetch(
    "/tmdb/" +
      path +
      "?" +
      new URLSearchParams({ language: "en-US", ...params }),
    {
      signal: AbortSignal.timeout(21000),
    },
  );
  if (!r.ok) throw Error("TMDB " + r.status);
  return r.json();
}
function normalize(d, type) {
  let image = (size, p) => "https://image.tmdb.org/t/p/" + size + p;
  return {
    type,
    id: d.id,
    title: d.title || d.name,
    year: (d.release_date || d.first_air_date || "").slice(0, 4),
    overview: d.overview,
    language: languageName(d.original_language),
    imdb: d.external_ids?.imdb_id || d.imdb_id,
    origin: d.origin_country || [],
    people: Object.fromEntries(
      [
        ...(d.credits?.cast || []).slice(0, 8),
        ...(d.credits?.crew || []).filter((p) => p.job === "Director"),
        ...(d.created_by || []),
      ].map((p) => [p.name, p.id]),
    ),
    countryCodes: Object.fromEntries(
      (d.production_countries || []).map((c) => [c.name, c.iso_3166_1]),
    ),
    tagline: d.tagline,
    votes: d.vote_count,
    date: d.release_date || d.first_air_date,
    country: d.production_countries?.map((c) => c.name).join(", "),
    creator: (
      d.created_by ||
      d.credits?.crew.filter((c) => c.job === "Director") ||
      []
    )
      .map((c) => c.name)
      .join(", "),
    production: d.production_companies?.map((c) => c.name).join(", "),
    updated: d.last_air_date,
    status: d.status,
    rating: (d.vote_average || 0).toFixed(1),
    poster: image("w500", d.poster_path),
    back: image("w1280", d.backdrop_path || d.poster_path),
    anime:
      d.original_language === "ja" &&
      (d.genre_ids || d.genres?.map((g) => g.id) || []).includes(16),
    genres:
      d.genres?.map((g) => g.name).join(", ") ||
      d.genre_ids
        ?.map((i) => genreNames[i])
        .filter(Boolean)
        .join(", "),
    cast: d.credits?.cast
      .slice(0, 5)
      .map((c) => c.name)
      .join(", "),
    seasons: Object.fromEntries(
      (d.seasons || [])
        .filter((s) => s.season_number && s.episode_count)
        .map((s) => [s.season_number, s.episode_count]),
    ),
  };
}
const unique = (a) => [...new Map(a.map((x) => [key(x), x])).values()];
async function collection(cat) {
  if (!token) {
    let list = provider
      ? brands.find((b) => b[0] === provider)[3].map((i) => sample[i])
      : sample;
    if (cat === "trending")
      return provider
        ? list
        : [0, 20, 3, 41, 4, 22, 9, 26, 1, 51, 23, 14, 30, 5, 40, 37, 2, 7].map(
            (i) => sample[i],
          );
    return list.filter((x) =>
      cat === "anime" ? x.anime : x.type === cat && (cat !== "tv" || !x.anime),
    );
  }
  if (cat === "trending" && !provider)
    return (await api("trending/all/week")).results
      .filter((d) => d.poster_path && ["movie", "tv"].includes(d.media_type))
      .map((d) => normalize(d, d.media_type));
  let types = cat === "anime" || cat === "trending" ? ["tv", "movie"] : [cat];
  let results = await Promise.all(
    types.map(async (type) => {
      let params = { sort_by: "popularity.desc" };
      if (provider)
        Object.assign(params, {
          with_watch_providers: provider,
          watch_region: config.region,
          with_watch_monetization_types: "flatrate",
        });
      if (cat === "anime")
        Object.assign(params, {
          with_genres: 16,
          with_original_language: "ja",
        });
      return (await api("discover/" + type, params)).results
        .filter((x) => x.poster_path)
        .map((x) => normalize(x, type));
    }),
  );
  return results.length === 1
    ? results[0]
    : unique(
        Array.from({ length: 20 }, (_, i) => results.map((a) => a[i]))
          .flat()
          .filter(Boolean),
      );
}
function hero(slides, i = 0) {
  clearTimeout(timer);
  let x = slides[i],
    el = $(".hero");
  if (!el || !x) return;
  db.set(key(x), x);
  el.innerHTML = `<img src="${esc(x.back)}" alt=""><div>${x.id === 693134 ? '<h1 class="dune">DUNE<small>PART TWO</small></h1>' : `<h1>${esc(x.title)}</h1>`}
 <div class="meta"><span class="star">★ ${x.rating}</span> · ${x.year} · ${x.anime ? "Anime" : x.type === "tv" ? "TV Show" : "Movie"}</div><p>${esc(x.overview)}</p><div class="row"><a class="pill primary" href="#watch/${key(x)}/play">${icon("play")} Play</a><a class="pill" href="#watch/${key(x)}">${icon("info")} More info</a></div></div>
 <div class="dots">${slides.map((y, j) => `<button aria-label="${esc(y.title)}" class="${i === j ? "active" : ""}"></button>`).join("")}</div>`;
  el.querySelectorAll("button").forEach(
    (b, j) => (b.onclick = () => hero(slides, j)),
  );
  if (
    slides.length > 1 &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    timer = setTimeout(() => hero(slides, (i + 1) % slides.length), 8000);
}
async function browse(rev) {
  let home = page === "home",
    cats =
      home && provider
        ? ["movie", "tv", "anime"]
        : home
          ? ["trending", "movie", "tv", "anime"]
          : [page];
  let data = await Promise.all(cats.map(collection));
  data = data.map((a, i) =>
    cats[i] === "trending" ? a : a.filter((x) => kind(x) === cats[i]),
  );
  if (rev !== revision) return;
  let all = unique(data.flat()),
    slides = all.slice(0, 6);
  main.innerHTML =
    (all.length ? '<div class="hero"></div>' : "") +
    `<section class="row strip"><div class="brands">${brands.map(([id, n, c]) => `<button data-brand="${id}" class="${provider === id ? "active" : ""}">${n}${provider === id ? `<span class="modalClose" aria-hidden="true">${closeMark}</span>` : ""}</button>`).join("")}</div><button class="round" aria-label="More services">❯</button></section>` +
    (all.length
      ? data.map((a, i) => shelf(cats[i], a, home)).join("")
      : '<div class="empty">No matching titles. Select the service again to clear it.</div>');
  if (home && !provider) main.insertAdjacentHTML("beforeend", discovery(all));
  bindDiscovery(cats, data, home);
  hero(slides);
  let strip = $(".brands");
  strip.onclick = (e) => {
    let n = +e.target.closest("[data-brand]")?.dataset.brand;
    if (n) {
      provider = provider === n ? 0 : n;
      route();
    }
  };
  $(".strip .round").onclick = () =>
    strip.scrollBy({
      left:
        strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2
          ? -strip.scrollWidth
          : 340,
      behavior: "smooth",
    });
  if (provider)
    strip.scrollLeft =
      strip.querySelector(".active").offsetLeft - strip.offsetLeft;
}
function dateLabel(d) {
  return d
    ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
}
const socialPaths = [
  "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",
];
async function watch(id, start, rev) {
  const [type, num] = id.split("-");
  if (!/^(movie|tv)-\d+$/.test(id)) throw Error();
  let x = db.get(id),
    suggestions = [];
  if (token) {
    let path = type + "/" + num;
    const [detail, rec] = await Promise.all([
      api(path, { append_to_response: "credits,external_ids" }),
      api(path + "/recommendations").catch(() => ({ results: [] })),
    ]);
    x = normalize(detail, type);
    suggestions = rec.results
      .filter((y) => y.poster_path)
      .map((y) => normalize(y, type));
  }
  if (rev !== revision) return;
  if (!x) {
    main.innerHTML =
      '<p class="empty">Title unavailable. Enable TMDB or return <a href="#home">home</a>.</p>';
    return;
  }
  db.set(id, x);
  highlight(kind(x));

  suggestions = unique([
    ...suggestions,
    ...[...db.values()].sort(
      (a, b) =>
        Number(b.anime === x.anime && b.type === type) -
        Number(a.anime === x.anime && a.type === type),
    ),
  ]).filter((y) => key(y) !== id);
  let tv = type === "tv",
    seasons = x.seasons || {},
    s = Object.keys(seasons)[0] || 1,
    e = 1,
    server = Number(localStorage.activeServer) || 0;
  const previous = lists().History.find((y) => key(y) === id);
  if (previous && previous.ep <= seasons[previous.season]) {
    s = previous.season;
    e = previous.ep;
  }
  main.innerHTML = `<section class="watch">
 <div class="player panel"><div class="tools topbar">
 <div class="playing"><small>NOW PLAYING</small><strong id="now"></strong></div>
 ${
   tv
     ? `<div class="episodeBtns"><button class="prev">‹ Prev</button><select aria-label="Season" id="season">${Object.entries(
         seasons,
       )
         .map(
           ([n, count]) =>
             `<option value="${n}">Season ${n} · ${count} ep</option>`,
         )
         .join(
           "",
         )}</select><select aria-label="Episode" id="episode"></select><button class="next" id="next">Next ›</button></div>`
     : ""
 }</div>
 <div class="screen"></div><div class="tools lower"><button id="focus">${icon("moon")}Focus</button><button id="auto">${icon("play")}Auto Play</button>${tv ? '<button id="advance">▶︎▶︎ Auto Next</button>' : ""}<button id="report">${icon("flag")}Report a problem</button>${tv ? '<button class="prev">◀︎ Prev</button><button class="next">▶︎ Next</button>' : ""}<button id="full" aria-label="Fullscreen">${icon("full")}</button></div></div>
 <div class="info panel"><article>
 ${detailCard(x)}</article>
 <div class="score"><strong><span class="star">★</span> ${x.rating}<small>/10</small></strong><meter aria-label="TMDB rating" min="0" max="10" value="${x.rating}"></meter><small>${x.votes != null ? x.votes.toLocaleString() + " votes" : "TMDB"}</small></div></div>
  <div class="panel sources"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M6 6.5h3M6 17.5h3"/></svg> Select Server</h3><div class="servers">${config.servers.map((_, i) => `<button>Server ${i + 1}</button>`).join("")}</div><small><span id="host"></span><button id="links">Player links ↗</button><button id="retry">↻ Retry</button></small></div>
 <div class="panel social"><div class="communityHead"><span class="crest"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${socialPaths[2]}"/></svg></span><div><h3>Join Our Community</h3><p>Join Us · Hang out, suggest things, tell us if something's broken. Or just to support us.</p></div></div><div class="row">${Object.keys(
   config.community,
 )
   .map(
     (c, i) =>
       `<button class="pill" data-network="${c}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${socialPaths[i]}"/></svg>${c}</button>`,
   )
   .join(
     "",
   )}</div></div></section>${group("You may also like", suggestions, 3)}`;
  $(".info").style.setProperty(
    "--cover",
    "url(" + JSON.stringify(x.back) + ")",
  );
  const screen = $(".screen"),
    btns = document.querySelectorAll(".servers button");
  let unlocked = false;
  function refresh() {
    const href = playerUrl(templates(server)[type], num, s, e);
    $("#host").textContent = "If current server doesn't work please try others";
    $("#host").title = href;
    $("#detailTitle").textContent = x.title + (tv ? " – Season " + s : "");
    let w = $("#watching");
    w.textContent =
      "▶︎ " +
      (screen.querySelector("iframe") ? "Watching " : "Selected ") +
      (tv ? "S" + s + " · E" + e : "Movie");
    if (tv && token) {
      const label = w.textContent;
      api("tv/" + num + "/season/" + s + "/episode/" + e)
        .then((d) => {
          if (w.textContent === label && d.name) {
            w.textContent += " · " + d.name;
            if (rev === revision) {
              $("#now").textContent = "S" + s + " · E" + e + " — " + d.name;
              $("#episode").selectedOptions[0].textContent =
                "E" + e + " · " + d.name;
            }
          }
        })
        .catch(() => {});
    }
    $("#now").textContent = (tv ? "S" + s + " · E" + e + " — " : "") + x.title;
    document
      .querySelectorAll(".prev")
      .forEach((b) => (b.disabled = +e === 1 && !seasons[+s - 1]));
    document
      .querySelectorAll(".next")
      .forEach((b) => (b.disabled = +e >= seasons[s] && !seasons[+s + 1]));
    btns.forEach((b, i) => b.classList.toggle("active", server === i));
  }
  function play() {
    if (!unlocked) {
      if (!$(".screen button")) cover();
      else refresh();
      popup(`<div class="support"><div class="logo"><img src="brand.webp" alt="NixHD" /></div><div class="heart">♥</div>
      <h2>Support NixHD</h2>
      <p class="supportCopy">Ads help keep NixHD running and allow us to provide a premium streaming experience without annoying interruptions.</p>
      <button class="pill primary" id="sponsor">${icon("play")} Support &amp; play</button>
      <small class="newTab">The sponsor link opens in a new tab.</small>
      <div class="thanks">Thank you for your support 🤝</div></div>`);
      $("#sponsor").onclick = () => {
        window.open(config.adUrl, "_blank", "noopener,noreferrer");

        unlock();
      };
      function unlock() {
        modal.close();
        unlocked = true;
        play();
      }
      return;
    }
    const settings = templates(server);
    const url = playerUrl(settings[type], num, s, e);
    mount(url, settings.standard);
    refresh();
    save("History", { ...x, season: s, ep: e });
  }
  function mount(url, standard = false) {
    const frame = document.createElement("iframe");
    frame.title = "NixHD player";
    frame.allow =
      "autoplay; fullscreen; encrypted-media; picture-in-picture; web-share; accelerometer; gyroscope";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    if (!standard)
      frame.setAttribute(
        "sandbox",
        "allow-scripts allow-same-origin allow-presentation",
      );
    frame.src = url;
    frame.onerror = () =>
      toast("Player unavailable. Check Player links or switch servers.");
    screen.replaceChildren(frame);
    screen.onclick = null;
  }
  $("#retry").onclick = play;
  $("#links").onclick = () => {
    const url = playerUrl(templates(server)[type], num, s, e);
    const count = new Set(
      config.servers.map((_, i) => playerUrl(templates(i)[type], num, s, e)),
    ).size;
    popup(`<div class="diagnose"><h2>Player links</h2><p>Server ${server + 1} · TMDB ${num}${tv ? " · S" + s + " E" + e : ""}</p>
    <code>${esc(url)}</code>
    <p>${count === 1 ? "All six servers use the same URL." : count + " distinct player URLs configured."}</p>
    <p>A 403 or “refused to connect” means this source may not allow embedding here. Use a supported iframe provider.</p>
    <a class="pill" href="${esc(url)}" target="_blank" rel="noopener">Open source ↗</a>
    <button class="primary pill" id="editLinks">Edit templates</button>
    <button id="testVideo">Test iframe with a local video</button></div>`);
    $("#editLinks").onclick = () => {
      playerSettings();
      $("#scope").value = String(server);
      $("#scope").onchange();
    };
    $("#testVideo").onclick = () => {
      modal.close();
      mount(
        new URL(
          "test.html?" +
            new URLSearchParams({ id: num, type, season: s, episode: e }),
          location.href,
        ).href,
        true,
      );
      screen.scrollIntoView({ block: "center" });
    };
  };
  function cover() {
    refresh();
    screen.innerHTML = `<img alt="" src="${esc(x.back)}"><div class="playNow"><button class="primary" aria-label="Play">${icon("play")}</button><b>PLAY NOW</b></div><div class="caption"><strong>${esc(x.title)}${tv ? " · S" + s + "E" + e : ""}</strong><small>Server ${server + 1}</small></div>`;
    screen.onclick = () => {
      if (!screen.querySelector("iframe")) play();
    };
  }
  function changeSource() {
    if (
      unlocked &&
      (screen.querySelector("iframe") || localStorage.auto !== "no")
    )
      play();
    else cover();
  }
  window.addEventListener(
    "templatesaved",
    () => {
      server = Number(localStorage.activeServer) || 0;
      changeSource();
    },
    {
      signal: watchEvents.signal,
    },
  );
  btns.forEach(
    (b, i) =>
      (b.onclick = () => {
        server = i;
        localStorage.activeServer = i;
        changeSource();
      }),
  );
  if (tv) {
    function episodeChanged() {
      if (unlocked && localStorage.auto === "no") {
        screen.replaceChildren();
        cover();
      } else changeSource();
    }
    function episodes() {
      $("#season").value = s;
      $("#episode").innerHTML = Array.from(
        { length: seasons[s] || 1 },
        (_, i) =>
          `<option value="${i + 1}">E${i + 1} · Episode ${i + 1}</option>`,
      ).join("");
      $("#episode").value = e;
    }
    function step(n, automatic = false) {
      if (e + n >= 1 && e + n <= seasons[s]) e += n;
      else if (seasons[+s + n]) {
        s = +s + n;
        e = n === 1 ? 1 : seasons[s];
      } else return;
      episodes();
      if (automatic) play();
      else episodeChanged();
    }
    episodes();
    $("#season").onchange = (ev) => {
      s = +ev.target.value;
      e = 1;
      episodes();
      episodeChanged();
    };
    $("#episode").onchange = (ev) => {
      e = +ev.target.value;
      episodeChanged();
    };
    document
      .querySelectorAll(".prev")
      .forEach((b) => (b.onclick = () => step(-1)));
    document
      .querySelectorAll(".next")
      .forEach((b) => (b.onclick = () => step(1)));
    const advance = $("#advance");
    advance.classList.toggle("on", localStorage.advance === "yes");
    advance.onclick = () => {
      localStorage.advance = advance.classList.toggle("on") ? "yes" : "no";
      if (localStorage.advance === "yes")
        toast("Auto Next requires a player that sends an ended event");
    };
    window.addEventListener(
      "message",
      (ev) => {
        const frame = screen.querySelector("iframe");
        if (
          !frame ||
          ev.source !== frame.contentWindow ||
          ev.origin !== new URL(frame.src).origin ||
          localStorage.advance !== "yes"
        )
          return;
        if (
          ev.data === "ended" ||
          ev.data?.type === "ended" ||
          ev.data?.event === "ended"
        )
          step(1, true);
      },
      { signal: watchEvents.signal },
    );
  }
  $("#focus").onclick = () =>
    $("#focus").classList.toggle("on", document.body.classList.toggle("focus"));
  $("#full").onclick = () =>
    screen.requestFullscreen?.().catch(() => toast("Fullscreen unavailable"));
  const auto = $("#auto");
  auto.classList.toggle("on", localStorage.auto !== "no");
  auto.onclick = () => {
    localStorage.auto = auto.classList.toggle("on") ? "yes" : "no";
    toast(
      "Autoplay selected episodes " +
        (localStorage.auto !== "no" ? "on" : "off"),
    );
    if (localStorage.auto !== "no" && !$("iframe")) play();
  };
  bindDetails(x, rev);
  document.querySelectorAll(".social button").forEach(
    (b) =>
      (b.onclick = () => {
        let url = config.community[b.dataset.network];
        if (url) window.open(url, "_blank", "noopener");
        else toast("Community link not configured");
      }),
  );
  $("#report").onclick = () => {
    popup(
      '<h2>Report a problem</h2><form><textarea required placeholder="Describe the issue"></textarea><button class="pill primary">Save report on device</button></form>',
    );
    $("dialog form").onsubmit = (ev) => {
      ev.preventDefault();
      localStorage["report:" + Date.now()] = JSON.stringify({
        id,
        s,
        e,
        server: server + 1,
        message: $("textarea").value,
      });
      modal.close();
      toast("Saved locally");
    };
  };
  cover();
  if (start === "play") {
    history.replaceState(null, "", "#watch/" + id);
    play();
  }
}
function library(tab) {
  if (!tabs.includes(tab)) tab = "History";
  let a = lists()[tab],
    name = who.split("@")[0] || "Guest";
  main.innerHTML = `<section class="library"><div class="libraryHead"><div class="profile"><b class="avatar">${esc(name[0].toUpperCase())}</b><div><h2>${esc(name)}</h2><p class="muted">${who ? "Welcome back" : "Welcome"} to your library</p></div></div><div class="tabs">${tabs.map((t) => `<a class="pill ${tab === t ? "active" : ""}" href="#library/${t}">${t}</a>`).join("")}</div></div>${a.length ? '<div class="bar"><h2>' + tab + '</h2><button id="clear">Clear list</button></div>' + cards(a) : `<div class="empty">${icon(tab)}<h3>Your ${tab.toLowerCase()} list is empty</h3><a class="star" href="#home">Browse titles ›</a></div>`}</section>`;
  if (a.length)
    $("#clear").onclick = () => {
      if (confirm("Clear " + tab + "?")) {
        let v = lists();
        v[tab] = [];
        localStorage["nix:" + who] = JSON.stringify(v);
        library(tab);
      }
    };
}
let watchEvents = new AbortController();
async function route() {
  watchEvents.abort();
  watchEvents = new AbortController();
  let rev = ++revision;
  clearTimeout(timer);
  menu.hidden = true;
  modal.close();
  document.body.classList.remove("focus");
  let [dest, arg, start] = location.hash.slice(1).split("/");
  page = dest || (/^(www\.)?nixhd\.com$/i.test(location.hostname) ? "domains" : "home");
  document.body.classList.toggle("landing", page==="domains");
  $("nav").innerHTML = Object.entries(categories)
    .map(
      ([k, v]) =>
        `<a class="${page === k ? "active" : ""}" href="#${k}">${v}</a>`,
    )
    .join("");
  scrollTo(0, 0);
  main.innerHTML = '<p class="empty">Loading…</p>';
  try {
    if (page === "domains") domainPage();
    else if (page === "policy") policyPage(arg);
    else if (page === "explore") await explore(arg, start, rev);
    else if (page === "library") library(arg);
    else if (page === "catalog") await fullCatalog(rev);
    else if (page === "find") await find(decodeURIComponent(arg), rev);
    else if (page === "watch") await watch(arg || "", start, rev);
    else await browse(rev);
  } catch (err) {
    if (rev !== revision) return;
    if (token) {
      token = "";
      toast("TMDB unavailable. Using demo catalog.");
      route();
    } else {
      console.error(err);
      main.innerHTML =
        '<div class="empty"><a href="#home">Return home</a></div>';
    }
  }
}
window.onhashchange = route;
document.onclick = (e) => {
  if (!e.target.closest("aside,#user")) menu.hidden = true;
  let a = e.target.closest("a");
  if (a) {
    menu.hidden = true;
    modal.close();
    if (a.closest("nav") || a.classList.contains("logo")) provider = 0;
    if (a.hash === location.hash) route();
  }
};
document.onkeydown = (e) => {
  if (e.key === "Escape") {
    menu.hidden = true;
    document.body.classList.remove("focus");
    $("#focus")?.classList.remove("on");
  }
};
$("#user").onclick = () => {
  menu.hidden = !menu.hidden;
  menu.innerHTML = `<a href="#library/History">${icon("user")}Profile</a>${tabs.map((t) => `<a href="#library/${t}">${icon(t)}${t}</a>`).join("")}<button>${icon("user")}${who ? "Sign out" : "Sign in"}</button>`;
  $("aside button").onclick = () => {
    if (who) {
      who = "";
      localStorage.removeItem("nixUser");
      route();
    } else auth(false);
  };
};
async function derive(p, salt) {
  let enc = new TextEncoder(),
    k = await crypto.subtle.importKey("raw", enc.encode(p), "PBKDF2", false, [
      "deriveBits",
    ]);
  return String(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: enc.encode(salt),
          iterations: 600000,
          hash: "SHA-256",
        },
        k,
        256,
      ),
    ),
  );
}
function auth(register) {
  popup(
    `<div class="logo"><img src="brand.webp" alt="NixHD" /></div><h2>${register ? "Create account" : "Welcome back"}</h2><small>Local demo · Use a test password</small><div class="tabs"><button class="${register ? "" : "active"}">Sign in</button><button class="${register ? "active" : ""}">Register</button></div><form><input type="email" required placeholder="Email" autocomplete="username"><input type="password" minlength="8" required placeholder="Password (8+ characters)" autocomplete="${register ? "new" : "current"}-password"><p class="star"></p><button class="pill primary">${register ? "Create account" : "Sign in"}</button></form>`,
  );
  modal
    .querySelectorAll(".tabs button")
    .forEach((b, i) => (b.onclick = () => auth(!!i)));
  $("dialog form").onsubmit = async (ev) => {
    ev.preventDefault();
    let form = ev.target,
      email = form[0].value.trim().toLowerCase(),
      k = "account:" + email,
      account = JSON.parse(localStorage[k] || "null"),
      error = form.querySelector("p");
    if (!crypto.subtle)
      return (error.textContent = "Open on localhost or HTTPS.");
    if (register && account)
      return (error.textContent = "Email already registered.");
    let salt = account?.salt || crypto.randomUUID(),
      hash = await derive(form[1].value, salt);
    if (!modal.open || !form.isConnected) return;
    if (register) localStorage[k] = JSON.stringify({ salt, hash });
    else if (hash !== account?.hash)
      return (error.textContent = "Incorrect email or password.");
    localStorage.nixUser = who = email;
    route();
    toast("Signed in");
  };
}
async function find(q, rev) {
  let a = token
    ? (await api("search/multi", { query: q })).results
        .filter((y) => y.poster_path && ["movie", "tv"].includes(y.media_type))
        .map((y) => normalize(y, y.media_type))
    : sample.filter((x) => x.title.toLowerCase().includes(q.toLowerCase()));
  if (revision === rev)
    main.innerHTML =
      group("Results for “" + q + "”", a, 0) ||
      '<div class="empty">No matching titles</div>';
}
// Replace only previous factory links once. Preserve custom provider URLs.
function migratePlayerLinks() {
  if (localStorage.nixProviderVersion === "6") return;
  localStorage.removeItem("nixUntil");
  const old = JSON.parse(localStorage.nixTemplates || "{}");
  for (const pair of Object.values(old)) {
    let changed = false;
    for (const type of ["movie", "tv"]) {
      if (
        ["vidstuck.st", "keepfast.st"].some(
          (host) =>
            pair[type] ===
            config.templates[type].replace("web.nxsha.app", host),
        )
      ) {
        pair[type] = config.templates[type];
        changed = true;
      }
    }
    if (changed) pair.standard = false;
  }
  localStorage.nixTemplates = JSON.stringify(old);
  localStorage.nixProviderVersion = "6";
}
migratePlayerLinks();
function templates(slot = "all") {
  const saved = JSON.parse(localStorage.nixTemplates || "{}");
  return {
    ...config.templates,
    ...saved.all,
    ...config.servers[slot],
    ...saved[slot],
  };
}
function cleanTemplate(raw) {
  return raw
    .trim()
    .replace(/%7b/gi, "{")
    .replace(/%7d/gi, "}")
    .replace(/&amp;/g, "&")
    .replace(
      /[{](tmdb_id|tmdbid|tmdb|id|season|episode)[}]/gi,
      (_, n) =>
        "{" +
        (n.toLowerCase().startsWith("tmdb") ? "id" : n.toLowerCase()) +
        "}",
    );
}
function playerUrl(t, id, season, episode) {
  const url = cleanTemplate(t)
    .replaceAll("{id}", id)
    .replaceAll("{season}", season)
    .replaceAll("{episode}", episode);
  const parsed = new URL(url);
  if (
    (parsed.protocol !== "https:" &&
      !(
        parsed.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(parsed.hostname)
      )) ||
    parsed.username ||
    parsed.password ||
    parsed.origin === location.origin ||
    /[{}]/.test(url)
  )
    throw Error("Use an external HTTPS embed URL.");
  return parsed.href;
}
function playerSettings() {
  popup(`<div class="settings"><h2>TMDB & player</h2><p>Set the iframe links for every title on this browser.</p>
 <form id="templates">
 <label>Apply to<select id="scope"><option value="all">All servers</option>${config.servers.map((_, i) => `<option value="${i}">Server ${i + 1} only</option>`).join("")}</select></label>
 <label>Movie URL template<input required id="movieURL" autocomplete="off" spellcheck="false" placeholder="https://player.example/movie/{id}"></label><small>Use <code>{id}</code> for the TMDB movie ID.</small>
 <label>Series episode URL template<input required id="tvURL" autocomplete="off" spellcheck="false" placeholder="https://player.example/tv/{id}/{season}/{episode}"></label><small>Include <code>{id}</code>, <code>{season}</code> and <code>{episode}</code>.</small>
 <label class="trust"><input type="checkbox" id="standard"> Standard iframe for a trusted provider</label><small>Allows provider scripts to run without the extra sandbox restrictions. Only enable for trusted links.</small><p id="validation" role="alert"></p><button class="pill primary">Save templates</button><button type="button" id="reset">Restore defaults</button>
 </form><small>${token ? "Live TMDB" : "Local TMDB catalog"} · JustWatch · ${config.region}<br>This product uses the TMDB API but is not endorsed or certified by TMDB.</small></div>`);
  const scope = $("#scope"),
    movie = $("#movieURL"),
    tv = $("#tvURL");
  function load() {
    const v = templates(scope.value);
    $("#standard").checked = !!v.standard;
    movie.value = v.movie;
    tv.value = v.tv;
    $("#validation").textContent = "";
  }
  scope.onchange = load;
  $("#templates").oninput = () => ($("#validation").textContent = "");
  load();
  $("#reset").onclick = () => {
    const v = scope.value === "all" ? config.templates : templates();
    $("#standard").checked = !!v.standard;
    movie.value = v.movie;
    tv.value = v.tv;
  };
  $("#templates").onsubmit = (ev) => {
    ev.preventDefault();
    const pair = {
      movie: cleanTemplate(movie.value),
      tv: cleanTemplate(tv.value),
    };
    try {
      for (let [kind, url] of Object.entries(pair)) {
        const fields =
          kind === "movie" ? ["{id}"] : ["{id}", "{season}", "{episode}"];
        if (
          !fields.every((f) => url.includes(f)) ||
          (kind === "movie" && /\{season\}|\{episode\}/.test(url))
        )
          throw Error(
            (kind === "movie" ? "Movie" : "Series") +
              " URL requires " +
              fields.join(", "),
          );
        playerUrl(url, 123, 1, 2);
      }
      const saved =
        scope.value === "all"
          ? {}
          : JSON.parse(localStorage.nixTemplates || "{}");
      saved[scope.value] = { ...pair, standard: $("#standard").checked };
      if (scope.value !== "all") localStorage.activeServer = scope.value;
      localStorage.nixTemplates = JSON.stringify(saved);
      modal.close();
      window.dispatchEvent(new Event("templatesaved"));
      toast("Player links saved");
    } catch (err) {
      $("#validation").textContent = err.message;
    }
  };
};