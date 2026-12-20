"use strict";
const genreNames = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
};
const genres = Object.values(genreNames).sort();
const genreCodes = Object.fromEntries(
  Object.entries(genreNames).map(([k, v]) => [v, k]),
);
const kind = (x) => (x.anime ? "anime" : x.type);
const languageName = (c) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(c);
  } catch {
    return "";
  }
};
const split = (s) => (s ? s.split(", ").filter(Boolean) : []);
const linkTo = (attr, value) =>
  "#explore/" + attr + "/" + encodeURIComponent(value);
const short = {
  movie: "Movies",
  tv: "TV Shows",
  anime: "Anime",
  trending: "Trending",
};
const newest = (a, b) =>
  String(b.date || b.year).localeCompare(String(a.date || a.year));
const scoreSort = (a, b) =>
  Number(b.rating) - Number(a.rating) || (b.votes || 0) - (a.votes || 0);
const index10 = new Map(sample.map((x) => [key(x), x]));
const labels = {
  Loved: "Favorite",
  Watchlist: "Watchlist",
  Watched: "Watched",
};
function highlight(cat) {
  document.querySelectorAll("nav a").forEach((a) => {
    const on = a.hash === "#" + cat;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
function actions(x, full = false) {
  const state = lists();
  return `<div class="${full ? "detailActions" : "cardActions"}">${(full
    ? ["Watchlist", "Loved", "Watched"]
    : ["Watchlist", "Loved"]
  )
    .map((t) => {
      const on = state[t].some((y) => key(y) === key(x));
      return `<button type="button" data-save="${t}" data-key="${key(x)}" aria-pressed="${on}" title="${labels[t]}" aria-label="${labels[t]} · ${esc(x.title)}">${icon(t)}${full ? labels[t] : ""}</button>`;
    })
    .join("")}</div>`;
}
main.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-save]");
  if (!b) return;
  const { save: tab, key: k } = b.dataset,
    x = db.get(k);
  if (!x) return;
  save(tab, x);
  const on = lists()[tab].some((a) => key(a) === k);
  document
    .querySelectorAll(`[data-save="${tab}"][data-key="${k}"]`)
    .forEach((el) => el.setAttribute("aria-pressed", String(on)));
  toast(
    (on ? "Added to " : "Removed from ") +
      (tab === "Loved" ? "Favorites" : labels[tab]),
  );
  if (page === "library" && location.hash.endsWith("/" + tab)) library(tab);
});
const regions = [
  "All",
  "Latest",
  "Hollywood",
  "Bollywood",
  "Hindi",
  "Tamil",
  "Korean",
  "Telugu",
  "Japanese",
  "English",
  "Malayalam",
];
const shelfTags = {
  movie: [
    "All",
    "Action",
    "Thriller",
    "Comedy",
    "Drama",
    "Romance",
    "Horror",
    "Adventure",
    "Science Fiction",
    "Crime",
    "Fantasy",
    "Family",
  ],
  tv: [
    "All",
    "Action & Adventure",
    "Crime",
    "Mystery",
    "Drama",
    "Comedy",
    "Sci-Fi & Fantasy",
    "Family",
    "Animation",
    "Documentary",
  ],
  anime: [
    "All",
    "Action",
    "Adventure",
    "Fantasy",
    "Comedy",
    "Drama",
    "Mystery",
    "Science Fiction",
    "Romance",
  ],
  trending: regions,
};
const moods = {
  Happy: ["Comedy", "Family"],
  Sad: ["Drama", "War"],
  Romantic: ["Romance"],
  Adventurous: ["Adventure", "Action & Adventure"],
  Thrilled: ["Thriller", "Action", "Crime"],
  Cozy: ["Family", "Animation"],
  Curious: ["Mystery", "Science Fiction"],
  Scared: ["Horror"],
  Inspired: ["History", "Music", "Adventure"],
  Dreamy: ["Fantasy", "Sci-Fi & Fantasy"],
};
const sets = [
  ["The Avengers", 86311, [24428, 99861, 299536, 299534]],
  ["Harry Potter", 1241, [671, 672, 673, 674, 675, 767, 12444, 12445]],
  ["Dune", 726871, [438631, 693134]],
  ["Toy Story", 10194, [862, 863, 10193, 301528]],
  ["Spider-Man", 531241, [315635, 429617, 634649]],
  ["The Matrix", 2344, [603, 604, 605, 624860]],
  ["Avatar", 87096, [19995, 76600]],
  ["John Wick", 404609, [245891, 324552, 458156, 603692]],
  ["The Lord of the Rings", 119, [120, 121, 122]],
  ["Star Wars", 10, [11, 1891, 1892, 1893, 1894, 1895]],
  ["Mission: Impossible", 87359, [954, 955, 56292]],
  ["Ocean’s", 304, [161, 163, 298]],
  ["Iron Man", 131292, [1726, 10138, 68721]],
  ["How to Train Your Dragon", 89137, [10191, 82702, 166428]],
];
function family(ids) {
  return ids.map((id) => index10.get("movie-" + id)).filter(Boolean);
}
function hasGenre(x, g) {
  return split(x.genres).some(
    (n) =>
      n === g ||
      (n === "Action & Adventure" && ["Action", "Adventure"].includes(g)) ||
      (n === "Sci-Fi & Fantasy" && ["Science Fiction", "Fantasy"].includes(g)),
  );
}
function matches(x, tag) {
  if (["All", "Latest"].includes(tag)) return true;
  if (tag === "Hollywood")
    return (
      x.language === "English" &&
      (x.country?.includes("United States") || x.origin?.includes("US"))
    );
  if (tag === "Bollywood") return x.type === "movie" && x.language === "Hindi";
  if (regions.includes(tag)) return x.language === tag;
  return hasGenre(x, tag);
}
function chips(names, sel = "All") {
  return names
    .map(
      (n) =>
        `<button aria-pressed="${n === sel}" data-chip="${esc(n)}">${esc(n)}</button>`,
    )
    .join("");
}
function shelf(cat, items, home) {
  if (!items.length) return "";
  return `<section class="shelf" data-cat="${cat}"><div class="bar"><h2>${short[cat]}</h2><div class="chips">${chips(shelfTags[cat])}</div><a class="more" href="${linkTo(cat, "All")}">View all ›</a></div><div class="results">${cards(items, home ? 2 : 0)}</div></section>`;
}
const languages = {
  Hindi: "hi",
  Tamil: "ta",
  Telugu: "te",
  Korean: "ko",
  English: "en",
  Japanese: "ja",
  Malayalam: "ml",
  Bollywood: "hi",
  Hollywood: "en",
};
async function filtered(cat, tag, src) {
  let pool = provider ? src : unique([...src, ...sample]);
  let local = pool.filter(
    (x) => (cat === "trending" || kind(x) === cat) && matches(x, tag),
  );
  if (tag === "Latest")
    local = local
      .filter((x) => !x.date || x.date <= new Date().toISOString().slice(0, 10))
      .sort(newest);
  if (!token || tag === "All") return tag === "All" ? src : local;
  const types =
    cat === "movie" || tag === "Bollywood"
      ? ["movie"]
      : cat === "tv"
        ? ["tv"]
        : ["movie", "tv"];
  const remote = await Promise.all(
    types.map(async (t) => {
      const p = { sort_by: "popularity.desc" };
      if (languages[tag]) p.with_original_language = languages[tag];
      if (tag === "Hollywood") p.with_origin_country = "US";
      if (genreCodes[tag]) p.with_genres = genreCodes[tag];
      if (cat === "anime") {
        p.with_original_language = "ja";
        p.with_genres =
          "16," +
          (t === "tv"
            ? {
                Action: 10759,
                Adventure: 10759,
                Fantasy: 10765,
                "Science Fiction": 10765,
              }[tag] || genreCodes[tag]
            : genreCodes[tag]);
      }
      if (provider)
        Object.assign(p, {
          watch_region: config.region,
          with_watch_providers: provider,
        });
      if (tag === "Latest") {
        let f = t === "movie" ? "primary_release_date" : "first_air_date";
        p.sort_by = f + ".desc";
        p[f + ".lte"] = new Date().toISOString().slice(0, 10);
        p["vote_count.gte"] = 20;
      }
      return (await api("discover/" + t, p)).results
        .filter((d) => d.poster_path)
        .map((d) => normalize(d, t))
        .filter((x) => cat === "trending" || kind(x) === cat);
    }),
  );
  let result = unique([...remote.flat(), ...local]);
  return tag === "Latest" ? result.sort(newest) : result;
}
const empty10 = '<p class="noHits">No matching titles in this catalog.</p>';
function bindDiscovery(cats, data, home) {
  document.querySelectorAll(".shelf").forEach((sec) => {
    const cat = sec.dataset.cat,
      src = data[cats.indexOf(cat)],
      target = sec.querySelector(".results");
    let seq = 0;
    sec.querySelector(".chips").onclick = async (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const n = ++seq,
        tag = b.dataset.chip;
      sec
        .querySelectorAll("[data-chip]")
        .forEach((z) => z.setAttribute("aria-pressed", String(b === z)));
      sec.querySelector(".more").href = linkTo(cat, tag);
      target.innerHTML = '<p class="noHits">Loading titles…</p>';
      try {
        const a = await filtered(cat, tag, src);
        if (n === seq)
          target.innerHTML = a.length ? cards(a, home ? 2 : 0) : empty10;
      } catch {
        if (n === seq)
          target.innerHTML =
            '<p class="noHits">Could not load titles. Try again.</p>';
      }
    };
  });
  const rail = $(".franchises");
  if (rail)
    document.querySelectorAll("[data-scroll]").forEach(
      (b) =>
        (b.onclick = () =>
          rail.scrollBy({
            left: rail.clientWidth * 0.85 * Number(b.dataset.scroll),
            behavior: "smooth",
          })),
    );
  if ($(".moods"))
    $(".moods").onclick = (e) => {
      let tag = e.target.closest("button")?.dataset.chip;
      if (tag) location.hash = linkTo("mood", tag);
    };
}
function ranked(cat, pool) {
  const list = pool
    .filter((x) => kind(x) === cat && x.votes >= 100)
    .sort(scoreSort)
    .slice(0, 10);
  return `<div><div class="rankHead"><h3>Top rated ${short[cat].toLowerCase()}</h3><a href="${linkTo("rank", cat)}">See all ›</a></div>${list
    .map((x, i) => {
      db.set(key(x), x);
      return `<div class="rankItem"><a href="#watch/${key(x)}"><em>${i + 1}</em><img loading="lazy" src="${esc(x.poster)}" alt=""><div><strong>${esc(x.title)}</strong><small>${x.year} · ${esc(split(x.genres)[0])}</small></div><b>★ ${x.rating}</b></a>${actions(x)}</div>`;
    })
    .join("")}</div>`;
}
function franchises() {
  return sets
    .map(([name, id, ids]) => {
      let list = family(ids);
      if (!list.length) return "";
      return `<a class="franchise" href="${linkTo("collection", id)}"><img loading="lazy" src="${list[0].poster}" alt=""><strong>${esc(name)}</strong><small>${list.length} films in catalog</small></a>`;
    })
    .join("");
}
function discovery(all) {
  const pool = unique([...all, ...sample]);
  const tags = genres;
  return `<section class="rankGrid">${["movie", "tv", "anime"].map((c) => ranked(c, pool)).join("")}</section>
 <section><div class="bar"><h2>Genres</h2></div><div class="genreGrid">${tags
   .map((g, i) => {
     let match = pool.filter((x) => hasGenre(x, g));
     let pic = match[i % match.length] || pool[i];
     return `<a href="${linkTo("genre", g)}"><img loading="lazy" src="${esc(pic.back)}" alt=""><b>${esc(g)}</b></a>`;
   })
   .join("")}</div></section>
 <section><div class="bar"><h2>Collections</h2><div class="row"><button class="round" data-scroll="-1" aria-label="Previous collections">‹</button><button class="round" data-scroll="1" aria-label="Next collections">›</button><a class="more" href="#explore/sets/all">View all ›</a></div></div><div class="franchises">${franchises()}</div></section>
 <section class="engine"><small>MOOD ENGINE</small><h2>What are you in the mood for?</h2><p>Pick a feeling to find movies, shows and anime.</p><div class="chips moods">${chips(Object.keys(moods), "")}</div></section>`;
}
// Brand marks from Simple Icons. Audience data is the Rotten Tomatoes Popcornmeter.
const audienceByPage = {
  "https://www.rottentomatoes.com/m/dune_part_two": "95%",
  "https://www.rottentomatoes.com/m/interstellar_2014": "87%",
  "https://www.rottentomatoes.com/m/inception": "91%",
  "https://www.rottentomatoes.com/m/avengers_infinity_war": "92%",
  "https://www.rottentomatoes.com/m/oppenheimer_2023": "91%",
  "https://www.rottentomatoes.com/m/avatar_the_way_of_water": "92%",
  "https://www.rottentomatoes.com/m/dune_2021": "90%",
  "https://www.rottentomatoes.com/m/the_dark_knight": "94%",
  "https://www.rottentomatoes.com/m/matrix": "85%",
  "https://www.rottentomatoes.com/m/spider_man_across_the_spider_verse": "95%",
  "https://www.rottentomatoes.com/m/top_gun_maverick": "99%",
  "https://www.rottentomatoes.com/m/everything_everywhere_all_at_once": "79%",
  "https://www.rottentomatoes.com/m/parasite_2019": "90%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_philosophers_stone":
    "82%",
  "https://www.rottentomatoes.com/m/barbie": "83%",
  "https://www.rottentomatoes.com/m/spider_man_no_way_home": "97%",
  "https://www.rottentomatoes.com/m/marvels_the_avengers": "91%",
  "https://www.rottentomatoes.com/m/fight_club": "96%",
  "https://www.rottentomatoes.com/m/guardians_of_the_galaxy": "92%",
  "https://www.rottentomatoes.com/m/spirited_away": "99%",
  "https://www.rottentomatoes.com/tv/stranger_things": "83%",
  "https://www.rottentomatoes.com/tv/game_of_thrones": "85%",
  "https://www.rottentomatoes.com/tv/the_last_of_us": "62%",
  "https://www.rottentomatoes.com/tv/house_of_the_dragon": "73%",
  "https://www.rottentomatoes.com/tv/breaking_bad": "97%",
  "https://www.rottentomatoes.com/tv/the_mandalorian": "78%",
  "https://www.rottentomatoes.com/tv/wednesday": "81%",
  "https://www.rottentomatoes.com/tv/squid_game": "67%",
  "https://www.rottentomatoes.com/tv/the_walking_dead": "78%",
  "https://www.rottentomatoes.com/tv/better_call_saul": "96%",
  "https://www.rottentomatoes.com/tv/the_boys_2019": "69%",
  "https://www.rottentomatoes.com/tv/wandavision": "88%",
  "https://www.rottentomatoes.com/tv/rick_and_morty": "83%",
  "https://www.rottentomatoes.com/tv/loki": "87%",
  "https://www.rottentomatoes.com/tv/lucifer": "73%",
  "https://www.rottentomatoes.com/tv/succession": "88%",
  "https://www.rottentomatoes.com/tv/arcane": "87%",
  "https://www.rottentomatoes.com/tv/the_queens_gambit": "94%",
  "https://www.rottentomatoes.com/tv/the_white_lotus": "78%",
  "https://www.rottentomatoes.com/tv/attack_on_titan": "95%",
  "https://www.rottentomatoes.com/tv/peaky_blinders": "93%",
  "https://www.rottentomatoes.com/tv/marvels_iron_fist": "66%",
  "https://www.rottentomatoes.com/tv/my_hero_academia": "88%",
  "https://www.rottentomatoes.com/tv/chainsaw_man": "91%",
  "https://www.rottentomatoes.com/tv/hawkeye": "88%",
  "https://www.rottentomatoes.com/tv/death_note": "96%",
  "https://www.rottentomatoes.com/tv/frieren_beyond_journeys_end": "92%",
  "https://www.rottentomatoes.com/tv/severance": "80%",
  "https://www.rottentomatoes.com/tv/ted_lasso": "81%",
  "https://www.rottentomatoes.com/tv/the_morning_show": "43%",
  "https://www.rottentomatoes.com/tv/silo": "70%",
  "https://www.rottentomatoes.com/m/avengers_endgame": "96%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_prisoner_of_azkaban":
    "86%",
  "https://www.rottentomatoes.com/m/the_lord_of_the_rings_the_return_of_the_king":
    "86%",
  "https://www.rottentomatoes.com/m/star_wars_episode_i_the_phantom_menace":
    "59%",
  "https://www.rottentomatoes.com/m/pulp_fiction": "96%",
  "https://www.rottentomatoes.com/m/the_lord_of_the_rings_the_fellowship_of_the_ring":
    "95%",
  "https://www.rottentomatoes.com/m/shrek": "90%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_order_of_the_phoenix":
    "81%",
  "https://www.rottentomatoes.com/m/shining": "93%",
  "https://www.rottentomatoes.com/m/the_lord_of_the_rings_the_two_towers":
    "95%",
  "https://www.rottentomatoes.com/m/spider_man_far_from_home": "95%",
  "https://www.rottentomatoes.com/m/rrr": "94%",
  "https://www.rottentomatoes.com/m/the_dark_knight_rises": "90%",
  "https://www.rottentomatoes.com/m/spider_man_homecoming": "87%",
  "https://www.rottentomatoes.com/m/forrest_gump": "95%",
  "https://www.rottentomatoes.com/m/avatar": "82%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_deathly_hallows_part_2":
    "89%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_deathly_hallows_part_1":
    "85%",
  "https://www.rottentomatoes.com/m/john_wick": "82%",
  "https://www.rottentomatoes.com/m/salaar_part_1_ceasefire": "86%",
  "https://www.rottentomatoes.com/m/titanic": "69%",
  "https://www.rottentomatoes.com/m/oceans_eleven": "80%",
  "https://www.rottentomatoes.com/m/get_out": "86%",
  "https://www.rottentomatoes.com/m/mission_impossible_ghost_protocol": "76%",
  "https://www.rottentomatoes.com/m/john_wick_chapter_3_parabellum": "95%",
  "https://www.rottentomatoes.com/m/toy_story_2": "87%",
  "https://www.rottentomatoes.com/m/3_idiots": "93%",
  "https://www.rottentomatoes.com/m/the_matrix_resurrections": "63%",
  "https://www.rottentomatoes.com/m/la_la_land": "82%",
  "https://www.rottentomatoes.com/m/free_guy": "94%",
  "https://www.rottentomatoes.com/m/dilwale_dulhania_le_jayenge": "94%",
  "https://www.rottentomatoes.com/m/your_name_2017": "95%",
  "https://www.rottentomatoes.com/m/oceans_thirteen": "75%",
  "https://www.rottentomatoes.com/m/star_trek_v_the_final_frontier": "25%",
  "https://www.rottentomatoes.com/m/iron_man_3": "78%",
  "https://www.rottentomatoes.com/m/inside_out_2015": "89%",
  "https://www.rottentomatoes.com/m/john_wick_chapter_2": "85%",
  "https://www.rottentomatoes.com/m/puss_in_boots_the_last_wish": "94%",
  "https://www.rottentomatoes.com/m/1000013_12_angry_men": "97%",
  "https://www.rottentomatoes.com/m/amelie": "95%",
  "https://www.rottentomatoes.com/m/the_empire_strikes_back": "97%",
  "https://www.rottentomatoes.com/m/oceans_twelve": "60%",
  "https://www.rottentomatoes.com/m/mission_impossible_2": "42%",
  "https://www.rottentomatoes.com/m/toy_story_4": "94%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_chamber_of_secrets":
    "80%",
  "https://www.rottentomatoes.com/m/star_wars": "96%",
  "https://www.rottentomatoes.com/m/toy_story": "92%",
  "https://www.rottentomatoes.com/m/avengers_age_of_ultron": "82%",
  "https://www.rottentomatoes.com/m/bird_box": "58%",
  "https://www.rottentomatoes.com/m/matrix_reloaded": "72%",
  "https://www.rottentomatoes.com/m/iron_man_2": "71%",
  "https://www.rottentomatoes.com/m/the_green_mile": "94%",
  "https://www.rottentomatoes.com/m/iron_man": "91%",
  "https://www.rottentomatoes.com/m/spider_man_into_the_spider_verse": "93%",
  "https://www.rottentomatoes.com/m/toy_story_3": "90%",
  "https://www.rottentomatoes.com/m/batman_begins": "94%",
  "https://www.rottentomatoes.com/m/hamnet": "93%",
  "https://www.rottentomatoes.com/m/bangalore_days": "89%",
  "https://www.rottentomatoes.com/m/mission_impossible": "71%",
  "https://www.rottentomatoes.com/m/matrix_revolutions": "60%",
  "https://www.rottentomatoes.com/m/john_wick_chapter_4": "93%",
  "https://www.rottentomatoes.com/m/up": "90%",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_goblet_of_fire": "74%",
  "https://www.rottentomatoes.com/m/pk": "85%",
  "https://www.rottentomatoes.com/m/captain_marvel": "45%",
  "https://www.rottentomatoes.com/tv/black_mirror": "80%",
  "https://www.rottentomatoes.com/tv/friends": "93%",
  "https://www.rottentomatoes.com/tv/chernobyl": "97%",
};
const ratingPaths = [
  "M6.62 12a2.291 2.291 0 0 1 2.292-2.295h-.013A2.291 2.291 0 0 1 11.189 12a2.291 2.291 0 0 1-2.29 2.291h.013A2.291 2.291 0 0 1 6.62 12zm10.72-4.062h4.266a2.291 2.291 0 0 0 2.29-2.291 2.291 2.291 0 0 0-2.29-2.296H17.34a2.291 2.291 0 0 0-2.291 2.296 2.291 2.291 0 0 0 2.29 2.29zM2.688 20.645h8.285a2.291 2.291 0 0 0 2.291-2.292 2.291 2.291 0 0 0-2.29-2.295H2.687a2.291 2.291 0 0 0-2.291 2.295 2.291 2.291 0 0 0 2.29 2.292zm10.881-6.354h.81l1.894-4.586H15.19l-1.154 3.008h-.013l-1.135-3.008h-1.154zm4.208 0h1.011V9.705h-1.011zm2.878 0h3.235v-.93h-2.223v-.933h1.99v-.934h-1.99v-.855h2.107v-.934h-3.112zM1.31 7.941h1.01V4.247h1.31v-.895H0v.895h1.31zm3.747 0h1.011V5.959h1.958v1.984h1.011v-4.59h-1.01v1.711H6.061V3.351H5.057zm5.348 0h3.242v-.933H11.41v-.934h1.99v-.933h-1.99v-.856h2.107v-.934h-3.112zM.162 14.296h1.005v-3.52h.013l1.167 3.52h.765l1.206-3.52h.013v3.52h1.011v-4.59H3.82L2.755 12.7h-.013L1.686 9.705H.156zm14.534 6.353h1.641a3.188 3.188 0 0 0 .98-.149 2.531 2.531 0 0 0 .824-.437 2.123 2.123 0 0 0 .567-.713 2.193 2.193 0 0 0 .223-.983 2.399 2.399 0 0 0-.218-1.07 1.958 1.958 0 0 0-.586-.716 2.405 2.405 0 0 0-.873-.392 4.349 4.349 0 0 0-1.046-.13h-1.519zm1.013-3.656h.596a2.26 2.26 0 0 1 .606.08 1.514 1.514 0 0 1 .503.244 1.167 1.167 0 0 1 .34.412 1.28 1.28 0 0 1 .13.587 1.546 1.546 0 0 1-.13.658 1.127 1.127 0 0 1-.347.433 1.41 1.41 0 0 1-.518.238 2.797 2.797 0 0 1-.649.07h-.538zm4.686 3.656h1.88a2.997 2.997 0 0 0 .613-.064 1.735 1.735 0 0 0 .554-.214 1.221 1.221 0 0 0 .402-.39 1.105 1.105 0 0 0 .155-.606 1.188 1.188 0 0 0-.071-.415 1.01 1.01 0 0 0-.204-.34 1.087 1.087 0 0 0-.317-.24 1.297 1.297 0 0 0-.413-.13v-.012a1.203 1.203 0 0 0 .575-.366.962.962 0 0 0 .216-.648 1.081 1.081 0 0 0-.149-.603 1.022 1.022 0 0 0-.389-.354 1.673 1.673 0 0 0-.54-.169 4.463 4.463 0 0 0-.6-.041h-1.712zm1.011-3.734h.687a1.4 1.4 0 0 1 .24.022.748.748 0 0 1 .22.075.432.432 0 0 1 .16.147.418.418 0 0 1 .061.236.47.47 0 0 1-.055.233.433.433 0 0 1-.146.156.62.62 0 0 1-.204.084 1.058 1.058 0 0 1-.23.026h-.745zm0 1.835h.765a1.96 1.96 0 0 1 .266.02 1.015 1.015 0 0 1 .26.07.519.519 0 0 1 .204.152.406.406 0 0 1 .08.26.481.481 0 0 1-.06.253.519.519 0 0 1-.16.168.62.62 0 0 1-.217.09 1.155 1.155 0 0 1-.237.027H21.4z",
  "M22.3781 0H1.6218C.7411.0583.0587.7437.0018 1.5953l-.001 20.783c.0585.8761.7125 1.543 1.5559 1.6191A.337.337 0 0 0 1.6016 24h20.7971a.4579.4579 0 0 0 .0437-.002c.8727-.0768 1.5568-.8271 1.5568-1.7085V1.7098c0-.8914-.696-1.6416-1.584-1.7078A.3294.3294 0 0 0 22.3781 0zm0 .496a1.2144 1.2144 0 0 1 1.1252 1.2139v20.5797c0 .6377-.4875 1.1602-1.1045 1.2145H1.6016c-.5967-.0543-1.0645-.5297-1.1053-1.1258V1.6284C.5371 1.0185 1.0184.5364 1.6217.496h20.7564zM4.7954 8.2603v7.3636H2.8899V8.2603h1.9055zm6.5367 0v7.3636H9.6707v-4.9704l-.6711 4.9704H7.813l-.6986-4.8618-.0066 4.8618h-1.668V8.2603h2.468c.0748.4476.1492.9694.2307 1.5734l.2712 1.8713.4407-3.4447h2.4817zm2.9772 1.3289c.0742.0404.122.108.1417.2034.0279.0953.0345.3118.0345.6442v2.8548c0 .4881-.0345.7867-.0955.8954-.0609.1152-.2304.1695-.5018.1695V9.5211c.204 0 .3457.0205.4211.0681zm-.0211 6.0347c.4543 0 .8006-.0265 1.0245-.0742.2304-.0477.4204-.1357.5694-.2648.1556-.1218.2642-.298.3251-.5219.0611-.2238.1021-.6648.1021-1.3224v-2.5832c0-.6986-.0271-1.1668-.0742-1.4039-.041-.237-.1431-.4543-.3126-.6437-.1695-.1973-.4198-.3324-.7456-.421-.3191-.0808-.8542-.1285-1.7694-.1285h-1.4244v7.3636h2.3051zm5.14-1.7827c0 .3523-.0199.5762-.0544.6708-.033.0947-.1894.1424-.3046.1424-.1086 0-.19-.0477-.2238-.1351-.041-.0887-.0609-.2986-.0609-.6238v-1.9469c0-.3324.0199-.5423.0543-.6237.0338-.0808.1086-.122.2171-.122.1153 0 .2709.0412.3114.1425.041.0947.0609.2986.0609.6032v1.8926zm-2.4747-5.5809v7.3636h1.7157l.1152-.4675c.1556.1894.3251.3324.5152.4271.1828.0881.4608.1357.678.1357.3047 0 .5629-.0748.7802-.237.2165-.1562.3589-.3462.4198-.5628.0543-.2173.0887-.543.0887-.9841v-2.0675c0-.4409-.0139-.7324-.0344-.8681-.0199-.1357-.0742-.2781-.1695-.4204-.1021-.1425-.2437-.251-.4272-.3325-.1834-.0742-.3999-.1152-.6576-.1152-.2172 0-.4952.0477-.6846.1285-.1835.0887-.353.2238-.5086.4007V8.2603h-1.8309z",
  "M5.866 0L4.335 1.262l2.082 1.8c-2.629-.989-4.842 1.4-5.012 2.338 1.384-.323 2.24-.422 3.344-.335-7.042 4.634-4.978 13.148-1.434 16.094 5.784 4.612 13.77 3.202 17.91-1.316C27.26 13.363 22.993.65 10.86 2.766c.107-1.17.633-1.503 1.243-1.602-.89-1.493-3.67-.734-4.556 1.374C7.52 2.602 5.866 0 5.866 0zM4.422 7.217H6.9c2.673 0 2.898.012 3.55.202 1.06.307 1.868.973 2.313 1.904.05.106.092.206.13.305l7.623.008.027 2.912-2.745-.024v7.549l-2.982-.016v-7.522l-2.127.016a2.92 2.92 0 0 1-1.056 1.134c-.287.176-.3.19-.254.264.127.2 2.125 3.642 2.125 3.659l-3.39.019-2.013-3.376c-.034-.047-.122-.068-.344-.084l-.297-.02.037 3.48-3.075-.038zm3.016 2.288l.024.338c.014.186.024.729.024 1.206v.867l.582-.025c.32-.013.695-.049.833-.078.694-.146 1.048-.478 1.087-1.018.027-.378-.063-.636-.303-.87-.318-.309-.761-.416-1.733-.418Z",
  "M13.664 6.956L8.05 8.496 9.19 12.72l5.615-1.54L15.95 15.4l-5.615 1.49 1.093 4.224-5.615 1.49L4.42 17.54c.846-.995 1.194-2.386.846-3.728-.398-1.342-1.392-2.385-2.584-2.832L1.29 5.763 12.57 2.78zm7.106-.198L18.932.05 0 5.068l1.838 6.758c1.093.2 2.087 1.043 2.385 2.236.348 1.193-.1 2.385-.944 3.18l1.788 6.708L24 18.882l-1.79-6.708c-1.142-.2-2.086-1.043-2.434-2.236-.298-1.193.1-2.435.994-3.18z",
];
function ratingMark(i, name) {
  const box = ["0 3 24 18", "0 6 24 12", "0 0 24 24", "0 0 24 24"][i];
  return `<svg role="img" aria-label="${name}" viewBox="${box}"><path fill="currentColor" d="${ratingPaths[i]}"/></svg>`;
}
function detailCard(x) {
  const local = index10.get(key(x)) || {};
  const y = { ...local, ...x, people: { ...local.people, ...x.people } };
  const tv = x.type === "tv";
  const entry = (name, values, attr) =>
    values
      ? `<dt>${name}</dt><dd>${split(values)
          .map((v) => {
            let code =
              attr === "country"
                ? y.countryCodes?.[v] || ""
                : y.people?.[v] || "";
            return `<a class="${attr === "genre" ? "genreLink" : ""}" href="${linkTo(attr, v + (code ? "|" + code : ""))}">${esc(v)}</a>`;
          })
          .join(" ")}</dd>`
      : "";
  return `<div class="identity"><img class="poster" src="${esc(x.poster)}" alt=""><div><h2 id="detailTitle"></h2>${x.tagline?`<em class="tagline">${esc(x.tagline)}</em>`:""}<div class="dateLine"><a href="${linkTo("year", x.year)}">${esc(x.year)}</a> · ${tv ? Object.keys(x.seasons || {}).length + " seasons" : "Movie"} · HD</div>
 <div class="ratings"><a title="TMDB · User score" target="_blank" rel="noopener" href="https://www.themoviedb.org/${x.type}/${x.id}">${ratingMark(0, "TMDB")}${x.rating}</a>
 <a title="IMDb · User rating" target="_blank" rel="noopener" href="https://www.imdb.com/${y.imdb ? "title/" + y.imdb : "find/?q=" + encodeURIComponent(x.title)}">${ratingMark(1, "IMDb")}<span id="imdb">${local.imdbScore || "—"}</span></a>
 <a target="_blank" rel="noopener" title="Rotten Tomatoes · Tomatometer" href="${esc(local.rtPage || "https://www.rottentomatoes.com/search?search=" + encodeURIComponent(x.title))}">${ratingMark(2, "Rotten Tomatoes critics")}<span id="rotten">${local.rtScore || "—"}</span></a>
 <a target="_blank" rel="noopener" title="Fandango · Audience score via Rotten Tomatoes Popcornmeter" href="${esc(local.rtPage || "https://www.fandango.com/search?q=" + encodeURIComponent(x.title))}">${ratingMark(3, "Fandango · Rotten Tomatoes audience score")}<span>${audienceByPage[local.rtPage] || "—"}</span></a>
 </div><small id="watching"></small></div></div>${actions(x, true)}
 <p>${esc(x.overview)}</p><dl>${entry("Genres", x.genres, "genre")}${entry("Country", x.country, "country")}${x.date || x.year ? `<dt>${tv ? "First aired" : "Released"}</dt><dd><a href="${linkTo("year", x.year)}">${esc(dateLabel(x.date) || x.year)}</a></dd>` : ""}
 ${entry(tv ? "Created by" : "Director", x.creator, tv ? "creator" : "director")}${entry("Cast", x.cast, "cast")}
 ${x.production ? "<dt>Production</dt><dd>" + esc(x.production) + "</dd>" : ""}
 ${x.status ? "<dt>Status</dt><dd>" + esc(x.status) + "</dd>" : ""}</dl>`;
}
async function bindDetails(x, rev) {
  let id = x.imdb || index10.get(key(x))?.imdb;
  if (!id || location.port !== "8787") return;
  try {
    const d = await (await fetch("/ratings/" + id)).json();
    if (revision !== rev || d.imdbID !== id) return;
    if (d.imdbRating && d.imdbRating !== "N/A")
      $("#imdb").textContent = d.imdbRating;
    const rt = d.Ratings?.find((r) => r.Source === "Rotten Tomatoes");
    if (rt) $("#rotten").textContent = rt.Value;
  } catch {}
}
async function explore(attr, value, rev) {
  const [name, code] = decodeURIComponent(value || "").split("|");
  let pool = unique([...sample, ...db.values()]),
    titles = [],
    heading = name,
    note = "";
  let offline = () => {
    note = "Showing matching titles in this catalog.";
  };
  if (attr === "sets") {
    main.innerHTML = `<section><div class="bar"><h2>Collections</h2></div><div class="allSets">${franchises()}</div></section>`;
    return;
  }
  if (attr in short) {
    highlight(attr);
    heading = short[attr] + (name === "All" ? "" : " · " + name);
    let src = await collection(attr);
    titles = await filtered(
      attr,
      name,
      src.filter((x) => attr === "trending" || kind(x) === attr),
    );
  } else if (attr === "rank") {
    highlight(name);
    heading = "Top rated " + short[name];
    titles = pool
      .filter((x) => kind(x) === name && x.votes >= 100)
      .sort(scoreSort);
  } else if (attr === "mood") {
    heading = name + " picks";
    titles = pool
      .filter((x) => moods[name]?.some((g) => hasGenre(x, g)))
      .sort(scoreSort);
  } else if (attr === "collection") {
    const set = sets.find((c) => c[1] === +name);
    if (!set) return;
    heading = set[0] + " Collection";
    titles = family(set[2]);
    if (token)
      try {
        let d = await api("collection/" + name);
        titles = unique([
          ...d.parts
            .filter(
              (y) =>
                y.poster_path &&
                y.release_date &&
                y.release_date <= new Date().toISOString().slice(0, 10),
            )
            .map((y) => normalize(y, "movie")),
          ...titles,
        ]);
      } catch {
        offline();
      }
    titles.sort((a, b) => newest(b, a));
  } else if (["cast", "director", "creator"].includes(attr)) {
    const field = attr === "cast" ? "cast" : "creator";
    titles = pool.filter(
      (x) =>
        (split(x[field]).includes(name) ||
          (attr === "cast" && x.castNames?.includes(name))) &&
        (attr === "cast" || x.type === (attr === "director" ? "movie" : "tv")),
    );
    heading =
      name +
      " · " +
      { cast: "Acting", director: "Directing", creator: "Created by" }[attr];
    if (token)
      try {
        const id =
          code ||
          (await api("search/person", { query: name })).results.find(
            (p) => p.name === name,
          )?.id;
        if (!id) throw Error();
        const d = await api("person/" + id + "/combined_credits");
        const credits =
          attr === "cast"
            ? d.cast
            : d.crew.filter((c) =>
                attr === "director"
                  ? c.job === "Director"
                  : ["Creator", "Original Concept", "Series Creator"].includes(
                      c.job,
                    ),
              );
        titles = unique([
          ...toTitles(credits.filter((c) => !c.adult)),
          ...titles,
        ]);
      } catch {
        offline();
      }
    else offline();
    titles.sort(newest);
  } else {
    const field = attr === "genre" ? "genres" : attr;
    titles = pool.filter((x) => split(x[field]).includes(name));
    if (token)
      try {
        let cc =
          code || pool.find((x) => x.countryCodes?.[name])?.countryCodes[name];
        if (attr === "country" && !cc) {
          const display = new Intl.DisplayNames(["en"], { type: "region" });
          for (let a = 65; a <= 90 && !cc; a++)
            for (let b = 65; b <= 90; b++) {
              const c = String.fromCharCode(a, b);
              if (display.of(c) === name) {
                cc = c;
                break;
              }
            }
          if (!cc) throw Error();
        }
        async function fetchPage(p) {
          const res = await Promise.all(
            ["movie", "tv"].map(async (t) => {
              const filters =
                attr === "genre"
                  ? { with_genres: genreCodes[name] }
                  : attr === "country"
                    ? { with_origin_country: cc }
                    : {
                        [t === "movie"
                          ? "primary_release_year"
                          : "first_air_date_year"]: name,
                      };
              const d = await api("discover/" + t, { ...filters, page: p });
              return d.results
                .filter((z) => z.poster_path)
                .map((z) => normalize(z, t));
            }),
          );
          return res.flat();
        }
        titles = unique([...(await fetchPage(1)), ...titles]);
      } catch {
        offline();
      }
  }
  if (rev !== revision) return;
  main.innerHTML = `<section class="listing"><div class="bar"><h2>${esc(heading)}</h2><a href="#home">Home ›</a></div><div class="chips">${chips(["All", "Movies", "TV Shows", "Anime"])}</div><small>${esc(note)}</small><div class="results"></div></section>`;
  const root = $(".listing"),
    results = root.querySelector(".results");
  function show(t) {
    const list =
      t === "All" ? titles : titles.filter((x) => short[kind(x)] === t);
    results.innerHTML = list.length ? cards(list) : empty10;
    root
      .querySelectorAll("[data-chip]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.chip === t)),
      );
  }
  root.querySelector(".chips").onclick = (e) => {
    if (e.target.dataset.chip) show(e.target.dataset.chip);
  };
  show("All");
}