// A manual switch lasts until the next local 7 a.m. or 7 p.m. boundary.
const themeButton = document.querySelector(".theme");
const pageRoot = document.documentElement;
let boundary = 0;
let clockTimer;
function syncClock() {
  clearTimeout(clockTimer);
  const now = new Date();
  const schedule = themeSchedule(now);
  if (boundary !== schedule.next) {
    boundary = schedule.next;
    applyTheme(preferredNight(schedule));
  }
  // Recheck within a minute if the device changes time zones while the page is open.
  clockTimer = setTimeout(syncClock, Math.min(60000, schedule.next - now.getTime()));
}
function applyTheme(night) {
  pageRoot.classList.toggle("night", night);
  themeButton.setAttribute("aria-pressed", String(night));
  themeButton.title =
    night === themeSchedule().night
      ? `Switch to ${night ? "light" : "dark"} mode until ${night ? "7 a.m." : "7 p.m."} local time`
      : "Return to automatic theme";
}
syncClock();
themeButton.onclick = () => {
  const night = !pageRoot.classList.contains("night");
  const schedule = themeSchedule();
  applyTheme(night);
  try {
    if (night === schedule.night) sessionStorage.removeItem("themeOverrideUntil");
    else sessionStorage.setItem("themeOverrideUntil", String(schedule.next));
  } catch {
    // Keep the in-memory choice until the next scheduled switch.
  }
};
document.addEventListener("visibilitychange", syncClock);
window.addEventListener("pageshow", syncClock);

const header = document.querySelector("header");
function updateHeader() {
  header.classList.toggle("at-top", window.scrollY <= 8);
}
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const menu = document.getElementById("menu");
function setMenu(open) {
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => setMenu(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector("nav").addEventListener("focusout", (e) => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});

const filters = document.querySelector(".filters");
const roles = document.querySelectorAll(".entry");
function filterRoles(type) {
  for (const role of roles) role.hidden = type !== "all" && role.dataset.type !== type;
  for (const btn of filters.children) btn.setAttribute("aria-pressed", btn.dataset.filter === type);
}
filters.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  filterRoles(button.dataset.filter);
  document.querySelector("#work").scrollIntoView();
});
function revealRole(hash) {
  const role = document.getElementById(hash.slice(1));
  if (role?.matches(".entry[hidden]")) {
    filterRoles("all");
    role.scrollIntoView();
  }
}
document.querySelectorAll('a[href^="#"]').forEach((link) => (link.onclick = () => revealRole(link.hash)));
window.addEventListener("hashchange", () => revealRole(location.hash));

const dayMs = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const dateLabel = (day) =>
  new Date(day + "T00:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const countLabel = (n) => n.toLocaleString("en-US");
async function historySince(pkg, launch, signal) {
  // Keep each interval within npm's range limit as the packages get older.
  const end = Math.floor(Date.now() / dayMs) * dayMs - dayMs;
  const rows = [];
  for (let start = Date.parse(launch); start <= end; start += 365 * dayMs) {
    const range = iso(start) + ":" + iso(Math.min(start + 364 * dayMs, end));
    const res = await fetch(
      "https://api.npmjs.org/downloads/range/" + range + "/" + encodeURIComponent(pkg),
      { signal },
    );
    if (!res.ok) throw new Error("npm unavailable");
    const result = await res.json();
    if (!Array.isArray(result.downloads)) throw new Error("Missing daily history");
    for (const row of result.downloads) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.day) || row.day < launch || row.day > iso(end)) continue;
      if (!Number.isSafeInteger(row.downloads) || row.downloads < 0) throw new Error("Invalid count");
      rows.push(row);
    }
  }
  return rows;
}
function graph(box, rows, cached = false) {
  const pkg = box.dataset.package;
  const id = pkg.split("/").pop();
  let sum = 0;
  const totals = rows.map((row) => (sum += row.downloads));
  const last = rows.length - 1;
  if (pkg === "pi-mtplx") {
    const label = document.getElementById("launch-count");
    label.textContent =
      "Since its August 2026 launch, it has reached " +
      countLabel(sum) +
      " npm downloads" +
      (cached ? " (as of " + dateLabel(rows[last].day) + ")" : "") +
      ".";
  }
  const points = totals.map((n, i) => [6 + 488 * (last ? i / last : 1), 108 - (99 * n) / Math.max(1, sum)]);
  const path = "M6 108 L" + points.map(([x, y]) => x.toFixed(2) + " " + y.toFixed(2)).join(" L");
  box.innerHTML = `<strong>${countLabel(sum)} npm downloads</strong>
    <div class="report"></div>
    <svg role="slider" tabindex="0" aria-label="${pkg} cumulative npm downloads by date" aria-valuemin="0" aria-valuemax="${last}" viewBox="0 0 500 116" preserveAspectRatio="none">
      <defs><linearGradient id="gradient-${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>
      <path d="M6 108H494M6 58H494M6 9H494" stroke="currentColor" opacity=".18" fill="none"/>
      <path d="${path}V108Z" fill="url(#gradient-${id})"/>
      <path d="${path}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none"/>
      <line stroke="currentColor" stroke-dasharray="4 3" y2="108"/>
      <circle r="4.5" fill="currentColor"/>
    </svg>
    <div class="dates"><time>${dateLabel(rows[0].day)}</time><time>${dateLabel(rows[last].day)}</time></div>`;
  const svg = box.querySelector("svg"),
    rule = svg.querySelector("line"),
    dot = svg.querySelector("circle");
  let index = last;
  function show(value) {
    index = Math.max(0, Math.min(last, value));
    const [x, y] = points[index];
    const row = rows[index];
    const note =
      dateLabel(row.day) +
      " · " +
      countLabel(row.downloads) +
      " that day · " +
      countLabel(totals[index]) +
      " total";
    box.querySelector(".report").textContent = note;
    svg.setAttribute("aria-valuenow", index);
    svg.setAttribute("aria-valuetext", note);
    rule.setAttribute("x1", x);
    rule.setAttribute("x2", x);
    rule.setAttribute("y1", y);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
  }
  show(last);
  svg.onpointermove = svg.onpointerdown = (e) => {
    const bound = svg.getBoundingClientRect();
    show(Math.round(((((e.clientX - bound.x) * 500) / bound.width - 6) / 488) * last));
  };
  svg.onpointerleave = (e) => {
    if (e.pointerType === "mouse" && document.activeElement !== svg) show(last);
  };
  svg.onblur = () => show(last);
  svg.onkeydown = (e) => {
    const keys = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: last,
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      show(keys[e.key]);
    }
  };
}
async function loadPackage(box) {
  const { package: pkg, launch } = box.dataset;
  const key = "daily:" + pkg + ":" + launch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  box.textContent = "Loading npm downloads…";
  try {
    const rows = await historySince(pkg, launch, controller.signal);
    if (!rows.length) throw new Error("No data");
    graph(box, rows);
    try {
      localStorage.setItem(key, JSON.stringify(rows));
    } catch {}
  } catch {
    box.replaceChildren();
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      if (cached?.length) graph(box, cached, true);
    } catch {}
    const status = document.createElement("div");
    status.className = "report";
    status.textContent = box.querySelector("svg")
      ? "Showing saved npm data. "
      : "Couldn’t load npm downloads. ";
    const retry = document.createElement("button");
    retry.textContent = "Try again";
    retry.setAttribute("aria-label", "Retry npm downloads for " + pkg);
    retry.onclick = () => loadPackage(box);
    status.append(retry);
    box.append(status);
  } finally {
    clearTimeout(timeout);
  }
}
document.querySelectorAll(".stats").forEach(loadPackage);
