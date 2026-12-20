"use strict";
$("#random").onclick = () => {
  const types = ["Movie", "TV Show", "Anime"];
  const pools = searchTypes
    .slice(1)
    .map((t) =>
      inType([...db.values()], t).filter(
        (x) => x.poster && x.back && key(x) !== location.hash.split("/")[1],
      ),
    );
  popup(`<section class="shuffleBox">
    <h2><span>${icon("shuffle")}</span>Surprise me</h2>
    <p>Pick a category and let NixHD choose for you.</p>
    <div class="choices">${types.map((t, i) => `<button aria-pressed="false" ${pools[i].length ? "" : "disabled"}>${t}</button>`).join("")}</div>
    <div class="reel">
      <div class="stack">${pools.map((pool, i) => `<img src="${esc((pick(pool) || pick(inType(sample, searchTypes[i + 1]))).poster)}" alt="">`).join("")}</div>
      <div class="pickStatus" role="status"></div>
      <div class="pickCaption"></div>
      <div id="result"></div>
    </div>
  </section>`);
  const box = $(".shuffleBox"),
    reel = box.querySelector(".reel"),
    status = box.querySelector(".pickStatus"),
    caption = box.querySelector(".pickCaption"),
    actions = box.querySelector("#result"),
    buttons = box.querySelectorAll(".choices button");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let run = 0,
    last = "";
  async function roll(i) {
    const id = ++run;
    const active = () => modal.open && box.isConnected && id === run;
    const pool = pools[i].filter((x) => key(x) !== last);
    if (!pool.length) pool.push(...pools[i]);
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    reel.classList.remove("picked");
    actions.replaceChildren();
    caption.replaceChildren();
    status.textContent = "Shuffling…";
    const frames = [];
    for (let n = 0; n < (reduced ? 1 : 8); n++) {
      const index = Math.floor(Math.random() * pool.length);
      const x = pool.splice(index, 1)[0];
      frames.push(x);
      if (!pool.length) break;
    }
    const photos = frames.map((x) => {
      const image = new Image();
      image.className = "scene";
      image.src = x.back;
      image.onerror = () => {
        image.onerror = null;
        image.src = x.poster;
      };
      return image;
    });
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    for (const [n, image] of photos.entries()) {
      if (!active()) return;
      const final = n === photos.length - 1;
      if (!image.complete)
        await Promise.race([
          image.decode().catch(() => {}),
          wait(final ? 800 : 90),
        ]);
      if (!active()) return;
      if (!final && !image.naturalWidth) continue;
      const old = Array.from(reel.querySelectorAll(".stack,.scene")).at(-1);
      old.after(image);
      if (!reduced) {
        const fade = image.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: final ? 200 : 100,
        });
        fade.finished.then(() => old.remove());
      } else old.remove();
      if (!final) await wait(105 + n * n * 5);
    }
    if (!active()) return;
    const x = frames.at(-1);
    last = key(x);
    status.textContent = "Your pick";
    caption.innerHTML = `<h3>${esc(x.title)}</h3><small><b>★ ${esc(x.rating || "—")}</b> · ${types[i]} · ${esc(x.year || "—")}</small>`;
    actions.innerHTML = `<a class="pill primary" href="#watch/${last}/play">${icon("play")} Play</a><a class="pill" href="#watch/${last}">${icon("info")} Details</a><button class="pill">${icon("shuffle")} Another</button>`;
    actions.querySelector("button").onclick = () => roll(i);
    reel.classList.add("picked");
    if (!reduced)
      for (const element of [caption, actions])
        element.animate(
          [
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          220,
        );
  }
  buttons.forEach((b, i) => (b.onclick = () => roll(i)));
};
$("#coffee").onclick = () => {
  const address = "LUa1Q9VsQ9yY7vQ1GpyayccGBG3GAGivRR";
  popup(`<section class="brew"><div class="cup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M3 22h16M7 5V3m4 2V2m4 3V3"/></svg></div><h2>Buy us a coffee</h2>
 <p>Enjoying NixHD? Treat us to a coffee and help keep your favorite stories on screen.</p>
 <div class="choices">${[1, 2, 3, 4, 5].map((n) => `<button>$${n}</button>`).join("")}</div>
 <div class="quote"><b id="amount" aria-live="polite"></b><button id="rate"></button></div>
 <div class="wallet"><img src="coffee.png" alt="Litecoin address QR code"><div><strong>Litecoin · LTC</strong><code>${address}</code><button id="copyLtc">${icon("copy")} Copy address</button></div></div>
 <small>Litecoin network only. The QR contains the address only.</small></section>`);
  const buttons = document.querySelectorAll(".brew .choices button");
  const amount = $("#amount"),
    rate = $("#rate");
  let usd = 1,
    price = 0,
    stamp = "";
  function update() {
    amount.textContent = price
      ? "$" + usd + " ≈ " + (usd / price).toFixed(8) + " LTC"
      : "$" + usd + " USD";
  }
  async function refresh() {
    rate.disabled = true;
    rate.textContent = "Fetching LTC price…";
    price = 0;
    update();
    for (const url of [
      ...(location.host === "127.0.0.1:8787" ? ["/ltc-price"] : []),
      "https://api.coinbase.com/v2/prices/LTC-USD/spot",
      "https://api.exchange.coinbase.com/products/LTC-USD/ticker",
    ]) {
      try {
        const r = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
          referrerPolicy: "no-referrer",
        });
        if (!r.ok) continue;
        const data = await r.json();
        const value = Number(data.data?.amount ?? data.price);
        if (!Number.isFinite(value) || value <= 0) continue;
        price = value;
        stamp = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        break;
      } catch {}
    }
    rate.disabled = false;
    rate.textContent = price
      ? "Coinbase · $" + price + " / LTC · " + stamp + " ↻"
      : "Rate unavailable · Retry ↻";
    update();
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((a) => a.setAttribute("aria-pressed", a === b));
        usd = i + 1;
        update();
      }),
  );
  buttons[0].click();
  rate.onclick = refresh;
  refresh();
  $("#copyLtc").onclick = async function () {
    try {
      await navigator.clipboard.writeText(address);
      this.textContent = "Copied ✓";
    } catch {
      getSelection().selectAllChildren($(".wallet code"));
      this.textContent = "Selected · copy manually";
    }
  };
};
document.querySelectorAll("[data-policy]").forEach(
  (b) =>
    (b.onclick = () => {
      location.hash = "policy/" + b.dataset.policy;
      scrollTo(0, 0);
    }),
);
function policyPage(tab) {
  const sections = {
    Terms: `<h3>Using NixHD</h3><p>NixHD is an academic project for discovering movies and series. Only access content you have permission to watch. Respect copyright and the rules of each provider.</p>
 <h3>External services</h3><p>Videos load from third-party players. Availability and playback quality depend on those services. Support &amp; play opens a sponsor link in a separate tab.</p>
 <h3>Community and support</h3><p>Use community spaces respectfully. Coffee contributions are voluntary and do not unlock paid features.</p>`,
    Privacy: `<h3>On this device</h3><p>This demo stores account information, saved titles, viewing history, reports and preferences in your browser. Use a unique demo password. Clearing site data removes local records.</p>
 <h3>Third-party requests</h3><p>Catalog searches, images and video playback may send your IP address, search terms or title identifiers to the services that handle them. External players, community sites and sponsor pages use their own privacy policies.</p>
 <h3>Coffee contributions</h3><p>The QR code is stored locally. Your wallet handles transfers. Litecoin transactions are public.</p>`,
    DMCA: `<h3>Copyright notice</h3><p>NixHD respects creators’ rights. The site indexes links to external players and does not store the videos they stream.</p>
 <h3>Report a copyright issue</h3><p>If you own the rights or represent the owner, please include the following in your notice.</p>
 <ul><li>Identify the protected work and the specific NixHD page or link at issue.</li><li>Include your name, mailing address, phone number and email.</li><li>Confirm your good faith belief that the use is not authorized by the owner, their agent or the law.</li><li>Confirm the information is accurate and, under penalty of perjury, that you are authorized to act for the rights holder.</li><li>Add your physical or electronic signature.</li></ul>
 <h3>Contact</h3><p>${config.contact ? `<a href="mailto:${esc(config.contact)}">${esc(config.contact)}</a>` : "Please contact the project owner directly."} NixHD can remove links from its index. For removal of a hosted file, contact the hosting provider.</p><a href="https://www.copyright.gov/512/" target="_blank" rel="noopener">U.S. Copyright Office · Section 512 ↗</a>`,
  };
  if (!Object.hasOwn(sections, tab)) tab = "Terms";
  main.innerHTML = `<section class="policies"><div class="choices">${Object.keys(
    sections,
  )
    .map((t) => `<a aria-current="${tab === t}" href="#policy/${t}">${t}</a>`)
    .join(
      "",
    )}</div><h1>${tab === "Terms" ? "Terms of Use" : tab === "Privacy" ? "Privacy Policy" : tab}</h1><article>${sections[tab]}</article></section>`;
}
route();

function domainPage(){
  const networks = ["Discord","Facebook","Telegram"];
  const posters = [0,14,7,38,4,25,2,54,19,9,1,32,20,6,22,13,36,8,10,30,11,26,24,5,3,15,27,31,12,40,18,23];
  const tile = posters.map(i=>`<img src="${esc(sample[i].poster)}" alt="">`).join("");
  main.innerHTML = `<div class="gateway">
    <div class="wall" aria-hidden="true"><div class="posterFlow"><div>${tile}</div><div>${tile}</div></div></div>
    <div class="gateInner">
      <img class="gateBrand" src="brand.webp" alt="NixHD">
      <h1>Your way into <span>NixHD</span></h1>
      <p>Find movies, TV shows and anime in one place.<br>Choose a link below to get started.</p>
      <a class="gateEnter" href="#home" target="_blank" rel="noopener noreferrer">${icon("play")} Enter NixHD</a>
      <h2>Official domains</h2>
      <div class="gateList">${["com","pw","to","pk","cc"].map((ext,i)=>`<a class="${ext==="cc"?"offline":"online"}" href="https://nixhd.${ext}/" target="_blank" rel="noopener noreferrer">
        <img src="icon.svg" alt=""><strong>NixHD.${ext}</strong><small>${i?"Mirror 0"+i:"Main domain"}</small>
        <em>${ext==="cc"?"Inactive":"Active"}</em><span>Open <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M6 5h13v13"/></svg></span></a>`).join("")}</div>
      <p class="gateHint">Bookmark this page to keep the official links handy.</p>
      <div class="gateButtons"><button id="bookmarkGate">${icon("Watchlist")} Bookmark this page</button>
      ${networks.map((name,i)=>`<button data-join="${name}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${socialPaths[[2,0,1][i]]}"/></svg>Join ${name}</button>`).join("")}</div>
    </div></div>`;
  $("#bookmarkGate").onclick=()=>{
    const mobile=matchMedia("(pointer:coarse)").matches;
    popup(`<div class="gateHelp"><h2>Bookmark this page</h2><p>${mobile?"Open your browser’s Share or menu button and choose Add Bookmark or the star icon.":"Press "+(/Mac/.test(navigator.platform)?"⌘ + D":"Ctrl + D")+" in your browser, then save this page to your bookmarks."}</p></div>`);
  };
  main.querySelectorAll("[data-join]").forEach(button=>button.onclick=()=>{
    const name=button.dataset.join, url=config.community[name];
    if(/^https:\/\//i.test(url))window.open(url,"_blank","noopener,noreferrer");
    else toast(name+" invite link is not available yet.");
  });
}
