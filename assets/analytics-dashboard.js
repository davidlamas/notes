import { createAnalyticsKeyStore } from "./analytics-keystore.js?v=1";

(() => {
  "use strict";

  const goatApi = "https://davidlamas.goatcounter.com/api/v0/stats/";
  const githubApi = "https://api.github.com/repos/davidlamas/notes/traffic/";
  const notesPath = "/notes/";
  const pageNames = new Map([
    ["/notes/", "Maps for thinking"],
    ["/notes/hidden.html", "Unlisted pages"],
    ["/notes/designerly-ways-of-knowing/", "Designerly Ways of Knowing"],
    ["/notes/designerly-ways-of-knowing/reading.html", "Designerly Ways of Knowing: Reading edition"],
    ["/notes/digital-transformation-of-higher-education/", "Digital Transformation of Higher Education"],
    ["/notes/ways-of-knowing-in-hci/", "Ways of Knowing in HCI"],
    ["/notes/proposals/6bf2bd8d7b/", "MOZBEATS"],
    ["/notes/proposals/e30d2e8679/", "DARAJA"],
    ["/notes/tutorials/303a77ca38/", "Evaluation project"],
    ["/notes/tutorials/7ba3806ee6/", "Evaluation sprints"],
    ["/notes/tutorials/950c718fbe/", "Research Proposal"],
    ["/notes/tutorials/9a002ecd0c/", "Thesis Planning"]
  ]);
  const screenSizes = new Map([
    ["phone", "Phone-sized screen"],
    ["tablet", "Tablet-sized screen"],
    ["desktop", "Desktop-sized screen"],
    ["desktophd", "Large desktop screen"],
    ["unknown", "Unknown screen size"]
  ]);
  const number = new Intl.NumberFormat("en");
  const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const dayMs = 86400000;
  const $ = id => document.getElementById(id);
  const credentials = { site: "", repo: "" };
  const controllers = { site: null, repo: null };
  let siteData = null;
  let repoData = null;
  let nextGoatRequest = 0;
  const keyStore = createAnalyticsKeyStore();
  let managingKeys = false;

  function updateKeyControls() {
    if (!keyStore) return;
    const saved = keyStore.hasSaved();
    const connected = Boolean(credentials.site || credentials.repo);
    $("saved-keys").hidden = !saved && !connected;
    $("save-keys").hidden = !connected;
    $("unlock-keys").hidden = !saved;
    $("forget-keys").hidden = !saved;
    for (const id of ["save-keys", "unlock-keys", "forget-keys"]) $(id).disabled = managingKeys;
  }

  async function manageKeys(action, success) {
    managingKeys = true;
    updateKeyControls();
    const message = $("saved-keys-status");
    message.hidden = false;
    message.dataset.error = false;
    message.textContent = "Waiting for your passkey…";
    try {
      await action();
      message.textContent = success;
    } catch (error) {
      message.dataset.error = true;
      if (error.name === "NotAllowedError" || error.name === "AbortError") {
        message.textContent = "The passkey request was cancelled or timed out.";
      } else if (error.name === "OperationError") {
        message.textContent = "These saved keys could not be decrypted. Reconnect and forget the saved copy before saving again.";
      } else {
        message.textContent = error.message || "The passkey request did not complete.";
      }
    } finally {
      managingKeys = false;
      updateKeyControls();
    }
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function displayDate(day, format = shortDate) {
    return format.format(new Date(day + "T00:00:00Z"));
  }

  function daysEndingToday(length) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return Array.from({ length }, (_, i) =>
      new Date(today.getTime() - (length - i - 1) * dayMs).toISOString().slice(0, 10));
  }

  function status(source, message, error = false) {
    for (const suffix of ["-status", "-connection-status"]) {
      const node = $(source + suffix);
      node.textContent = message;
      node.dataset.error = error;
    }
  }

  function setControls(source, busy = false) {
    const connected = Boolean(credentials[source]);
    const hasData = !$(source + "-data").hidden;
    const form = $(source + "-form");
    form.querySelector('button[type="submit"]').disabled = busy;
    $(source + "-key").disabled = busy;
    $(source + "-disconnect").hidden = !connected;
    $(source + "-refresh").disabled = busy || !hasData;
    if (source === "repo") $("repo-refresh").hidden = !hasData;
    if (source === "site") {
      $("site-controls").hidden = !hasData;
      $("site-period").disabled = busy || !hasData;
      $("site-page").disabled = busy || !hasData;
    }
    updateKeyControls();
  }

  class AnalyticsResponseError extends Error {
    constructor(problem) {
      super("The analytics service returned " + problem + ".");
      this.problem = problem;
    }
  }

  async function getJson(url, secret, headers, signal) {
    let response;
    try {
      response = await fetch(url, {
        headers: { ...headers, Authorization: "Bearer " + secret },
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer"
      });
    } catch (error) {
      if (signal.aborted) throw error;
      throw new Error("Could not reach the analytics service. Check your connection and try again.");
    }
    if (response.status === 401) throw new Error("The service rejected this key or token. Check it and reconnect.");
    if (response.status === 403) throw new Error("The key or token lacks access to these statistics. Check its permissions.");
    if (response.status === 429) throw new Error("The service is temporarily limiting requests. Try again in a minute.");
    if (!response.ok) {
      const error = new Error("The analytics service returned HTTP " + response.status + ".");
      error.status = response.status;
      throw error;
    }
    let body;
    try {
      body = await response.text();
    } catch {
      signal.throwIfAborted();
      throw new AnalyticsResponseError("an interrupted response");
    }
    signal.throwIfAborted();
    if (!body.trim()) {
      throw new AnalyticsResponseError("an empty response (HTTP " + response.status + ")");
    }
    let result;
    try {
      result = JSON.parse(body);
    } catch {
      throw new AnalyticsResponseError("incomplete or invalid JSON");
    }
    if (!result || typeof result !== "object") {
      throw new AnalyticsResponseError("an unexpected response format");
    }
    return result;
  }

  async function goatRequest(url, key, signal) {
    // GoatCounter allows four API requests per second.
    const now = Date.now();
    const start = Math.max(now, nextGoatRequest);
    nextGoatRequest = start + 280;
    if (start > now) await new Promise(resolve => setTimeout(resolve, start - now));
    signal.throwIfAborted();
    return getJson(url, key, { "Content-Type": "application/json", Accept: "application/json" }, signal);
  }

  async function goat(endpoint, params, key, signal) {
    const url = new URL(endpoint, goatApi);
    for (const [name, value] of Object.entries(params)) {
      if (Array.isArray(value) && !value.length) continue;
      url.searchParams.set(name, Array.isArray(value) ? value.join(",") : value);
    }
    for (let attempt = 0; ; attempt++) {
      try {
        const result = await goatRequest(url, key, signal);
        if (endpoint === "hits" && result.hits !== null && !Array.isArray(result.hits)) {
          throw new AnalyticsResponseError("an unexpected page-view response");
        }
        return result;
      } catch (error) {
        if (signal.aborted || !(error instanceof AnalyticsResponseError)) throw error;
        if (attempt > 0) {
          const label = { hits: "page views", "../paths": "the path list", total: "totals" }[endpoint] || endpoint;
          error.message = "GoatCounter returned " + error.problem + " for " + label + " after a retry.";
          throw error;
        }
        // Keep the filters and pagination cursor while requesting fewer rows.
        if (endpoint === "hits" && params.limit > 25) url.searchParams.set("limit", "25");
      }
    }
  }

  function canonicalPath(path) {
    return path.split(/[?#]/, 1)[0].replace(/\/index\.html$/, "/").replace(/^\/notes$/, notesPath);
  }

  function pageForEvent(path) {
    const match = path.match(/^\/?notes\/(.+)\/[^/]+$/);
    if (!match) return "";
    const slug = match[1];
    if (slug === "home") return notesPath;
    return notesPath + slug + (slug.endsWith(".html") ? "" : "/");
  }

  function pageLabel(path, title) {
    return pageNames.get(path) || title || path.slice(notesPath.length);
  }

  function refreshOptions(paths) {
    const select = $("site-page");
    const previous = select.value;
    const pages = new Map(pageNames);
    for (const page of paths) pages.set(canonicalPath(page.path), pageLabel(canonicalPath(page.path), page.title));
    select.replaceChildren(new Option("All notes", ""));
    for (const [path, title] of [...pages].sort((a, b) => a[1].localeCompare(b[1]))) {
      select.add(new Option(title, path));
    }
    select.value = pages.has(previous) ? previous : "";
  }

  function mergeDaily(rows) {
    const totals = new Map();
    for (const row of rows) {
      for (const entry of row.stats || []) {
        totals.set(entry.day, (totals.get(entry.day) || 0) + entry.daily);
      }
    }
    return totals;
  }

  function total(rows) {
    return rows.reduce((sum, row) => sum + row.count, 0);
  }

  function combineRows(rows, key, label) {
    const grouped = new Map();
    for (const row of rows) {
      const id = key(row);
      const current = grouped.get(id) || { id, name: label(row), count: 0 };
      current.count += row.count;
      grouped.set(id, current);
    }
    return [...grouped.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  async function siteHits(params, key, signal) {
    const rows = [];
    let more = false;
    do {
      const result = await goat("hits", {
        ...params, limit: 100, exclude_paths: rows.map(row => row.path_id)
      }, key, signal);
      const batch = result.hits || [];
      const ids = new Set(rows.map(row => row.path_id));
      const newRows = batch.filter(row => !ids.has(row.path_id));
      rows.push(...newRows);
      more = result.more && newRows.length > 0;
    } while (more);
    return rows;
  }

  function siteScope(rows, selection) {
    const allPages = rows.filter(row => !row.event && canonicalPath(row.path).startsWith(notesPath));
    const pages = allPages.filter(row => !selection || canonicalPath(row.path) === selection);
    const events = rows.filter(row => row.event && pageForEvent(row.path) &&
      (!selection || pageForEvent(row.path) === selection));
    return { allPages, pages, events };
  }

  async function listSitePaths(key, signal) {
    const rows = [];
    let after = 0;
    for (;;) {
      const result = await goat("../paths", { limit: 100, after }, key, signal);
      if (result.paths !== null && !Array.isArray(result.paths)) {
        throw new Error("GoatCounter returned an unexpected path list.");
      }
      const batch = result.paths || [];
      const next = batch.at(-1)?.id;
      if (result.more && !(next > after)) throw new Error("GoatCounter did not finish listing paths.");
      rows.push(...batch.map(row => ({ ...row, path_id: row.id })));
      if (!result.more) return rows;
      after = next;
    }
  }

  async function totalSeries(params, rows, key, signal) {
    if (!rows.length) return new Map();
    const result = await goat("total", { ...params, include_paths: rows.map(row => row.path_id) }, key, signal);
    if (result.stats !== null && !Array.isArray(result.stats)) {
      throw new Error("GoatCounter returned unexpected daily totals.");
    }
    return mergeDaily([result]);
  }

  async function siteOverview(params, selection, key, signal) {
    let rows;
    try {
      rows = await siteHits(params, key, signal);
    } catch (error) {
      if (signal.aborted || !(error instanceof AnalyticsResponseError)) throw error;
      const scope = siteScope(await listSitePaths(key, signal), selection);
      const views = await totalSeries(params, scope.pages, key, signal);
      const events = await totalSeries(params, scope.events, key, signal);
      const sum = series => [...series.values()].reduce((count, value) => count + value, 0);
      return {
        allPages: scope.allPages,
        pageIds: scope.pages.map(row => row.path_id),
        pages: [],
        events: [],
        totals: { views: sum(views), events: sum(events) },
        series: { views, events },
        totalsOnly: true
      };
    }

    const { allPages, pages, events } = siteScope(rows, selection);
    return {
      allPages,
      pageIds: pages.map(row => row.path_id),
      pages: combineRows(pages, row => canonicalPath(row.path), row => pageLabel(canonicalPath(row.path), row.title)),
      events: combineRows(events, row => row.path.split("/").at(-1),
        row => row.title?.split(" · ")[0] || row.path.split("/").at(-1)),
      totals: { views: total(pages), events: total(events) },
      series: { views: mergeDaily(pages), events: mergeDaily(events) },
      totalsOnly: false
    };
  }

  async function readDimension(name, params, key, signal) {
    const rows = [];
    let more = false;
    do {
      const result = await goat(name, { ...params, limit: 100, offset: rows.length }, key, signal);
      const batch = result.stats || [];
      rows.push(...batch);
      more = name === "locations" && result.more && batch.length > 0;
    } while (more);
    return rows;
  }

  function shortenReferrer(name) {
    try { return new URL(name).hostname || name; } catch { return name; }
  }

  async function loadSite(key = credentials.site) {
    if (!key) return;
    controllers.site?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    controllers.site = controller;
    setControls("site", true);
    status("site", "Loading site usage…");

    try {
      const days = daysEndingToday(Number($("site-period").value));
      const params = { start: days[0] + "T00:00:00Z", end: days.at(-1) + "T23:00:00Z" };
      const selection = $("site-page").value;
      const { allPages, pageIds, ...overview } = await siteOverview(params, selection, key, signal);

      const dimensions = {};
      const unavailable = [];
      if (pageIds.length && overview.totals.views > 0) {
        const scope = { ...params, include_paths: pageIds };
        for (const name of ["locations", "toprefs", "sizes", "browsers", "systems", "campaigns"]) {
          try {
            dimensions[name] = await readDimension(name, scope, key, signal);
          } catch (error) {
            if (signal.aborted) throw error;
            if (name === "campaigns" && dimensions.toprefs && [400, 404].includes(error.status)) {
              dimensions.campaigns = dimensions.toprefs.filter(row => row.ref_scheme === "c");
            } else {
              unavailable.push(name);
            }
          }
        }
      }
      signal.throwIfAborted();

      credentials.site = key;
      $("site-key").value = "";
      refreshOptions(allPages);
      siteData = { ...overview, days, dimensions, unavailable };
      renderSite();
      $("site-data").hidden = false;
      const range = displayDate(days[0], fullDate) + " – " + displayDate(days.at(-1), fullDate);
      const refreshed = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date());
      status("site", range + " (UTC) · Updated " + refreshed + " UTC" +
        (overview.totalsOnly ? " · Showing totals. GoatCounter page and interaction rankings are unavailable." : "") +
        (unavailable.length ? " · Some other breakdowns could not load." : ""));
    } catch (error) {
      if (!signal.aborted) {
        status("site", error.message + (siteData ? " The previous results are still shown." : ""), true);
      }
    } finally {
      if (controllers.site === controller) {
        controllers.site = null;
        setControls("site");
      }
    }
  }

  function metrics(id, items) {
    const target = $(id);
    target.replaceChildren(...items.map(([name, value]) => {
      const metric = element("div", undefined, "analytics-metric");
      metric.append(element("dt", name), element("dd", value === null ? "—" : number.format(value)));
      return metric;
    }));
  }

  function ranking(id, rows, empty, selectPage) {
    const target = $(id);
    target.replaceChildren();
    if (!rows.length) {
      target.append(element("p", empty, "analytics-empty"));
      return;
    }
    const max = Math.max(1, ...rows.map(row => row.count));
    const list = element("ul", undefined, "analytics-ranking");
    list.setAttribute("role", "list");
    for (const row of rows.slice(0, 10)) {
      const item = element("li");
      item.style.setProperty("--width", (100 * row.count / max) + "%");
      let name = element("span", row.name);
      if (selectPage && $("site-page").value !== row.id) {
        name = element("button", row.name);
        name.type = "button";
        name.addEventListener("click", () => selectPage(row.id));
      }
      item.append(name, element("span", number.format(row.count)));
      list.append(item);
    }
    target.append(list);
  }

  function timeline(id, days, series, label, values) {
    const target = $(id);
    const entries = days.map(day => ({ day, count: values.get(day) || 0 }));
    const max = Math.max(1, ...entries.map(entry => entry.count));
    const figure = element("figure", undefined, "analytics-plot");
    figure.dataset.series = series;
    const peak = Math.max(...entries.map(entry => entry.count));
    const initial = peak ? `Highest day · ${number.format(peak)} ${label.toLowerCase()}` : "No " + label.toLowerCase() + " recorded in this period";
    const caption = element("figcaption", initial);
    const chart = element("div", undefined, "analytics-chart");
    chart.setAttribute("aria-hidden", "true");
    for (const { day, count } of entries) {
      const bar = element("span");
      bar.style.setProperty("--height", (100 * count / max) + "%");
      const description = displayDate(day, fullDate) + " · " + number.format(count) + " " + label.toLowerCase();
      bar.addEventListener("pointerenter", () => { caption.textContent = description; });
      bar.addEventListener("click", () => { caption.textContent = description; });
      chart.append(bar);
    }
    chart.addEventListener("pointerleave", () => { caption.textContent = initial; });

    const axis = element("div", undefined, "analytics-axis");
    axis.setAttribute("aria-hidden", "true");
    for (const index of [0, Math.floor(days.length / 2), days.length - 1]) {
      axis.append(element("span", displayDate(days[index])));
    }
    const actions = element("div", undefined, "analytics-chart-actions");
    const details = element("details");
    const table = element("table");
    const header = table.createTHead().insertRow();
    header.append(element("th", "Date"), element("th", label));
    const body = table.createTBody();
    for (const { day, count } of entries) {
      body.insertRow().append(element("td", displayDate(day, fullDate)), element("td", number.format(count)));
    }
    details.append(element("summary", "Daily figures"), table);
    actions.append(details);
    figure.append(caption, chart, axis, actions);
    target.replaceChildren(figure);
  }

  function drawSiteTimeline() {
    if (!siteData) return;
    const series = $("site-series").value;
    const label = $("site-series").selectedOptions[0].textContent;
    timeline("site-timeline", siteData.days, series, label, siteData.series[series]);
  }

  function renderDimension(id, name, empty) {
    let rows = siteData.dimensions[name] || [];
    if (name === "toprefs") {
      const domain = row => shortenReferrer(row.name) || "Direct / unknown";
      rows = combineRows(rows.filter(row => row.ref_scheme !== "c"), domain, domain);
    }
    if (name === "sizes") {
      rows = rows.filter(row => row.count > 0)
        .map(row => ({ ...row, name: row.name || screenSizes.get(row.id) || "Unknown screen size" }))
        .sort((a, b) => b.count - a.count);
    }
    ranking(id, rows, siteData.unavailable.includes(name) ? "This breakdown could not load." : empty);
  }

  function renderDiscovery() {
    if (!siteData) return;
    const series = $("discovery-series").value;
    renderDimension("discovery-data", series, series === "toprefs" ? "No referrers recorded." : "No tagged campaigns recorded.");
  }

  function renderTechnology() {
    if (siteData) renderDimension("tech-data", $("tech-series").value, "No reading setup recorded.");
  }

  function renderSite() {
    const countries = siteData.dimensions.locations || [];
    const known = countries.filter(row => row.name && !/unknown|unspecified/i.test(row.name));
    metrics("site-metrics", [
      ["Page views", siteData.totals.views],
      ["Countries identified", siteData.unavailable.includes("locations") ? null : known.length],
      ["Pages viewed", siteData.totalsOnly ? null : siteData.pages.length],
      ["Interactions", siteData.totals.events]
    ]);
    drawSiteTimeline();
    renderDimension("countries-data", "locations", "No country data recorded.");
    renderDiscovery();
    renderTechnology();
    ranking("pages-data", siteData.pages,
      siteData.totalsOnly ? "Page rankings are temporarily unavailable." : "No pages viewed in this period.", path => {
        $("site-page").value = path;
        loadSite();
      });
    ranking("events-data", siteData.events,
      siteData.totalsOnly ? "Interaction rankings are temporarily unavailable." : "No tracked interactions in this period.");
  }

  function drawRepoTimeline() {
    if (!repoData) return;
    const series = $("repo-series").value;
    const label = $("repo-series").selectedOptions[0].textContent;
    const rows = repoData[series][series] || [];
    const values = new Map(rows.map(row => [row.timestamp.slice(0, 10), row.count]));
    timeline("repo-timeline", daysEndingToday(14), series, label, values);
  }

  async function loadRepo(key = credentials.repo) {
    if (!key) return;
    controllers.repo?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    controllers.repo = controller;
    setControls("repo", true);
    status("repo", "Loading repository traffic…");
    const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };

    try {
      const results = await Promise.allSettled(["views", "clones", "popular/paths", "popular/referrers"].map(
        path => getJson(githubApi + path, key, headers, signal)
      ));
      signal.throwIfAborted();
      const [views, clones, paths, refs] = results;
      if (views.status === "rejected") throw views.reason;
      if (clones.status === "rejected") throw clones.reason;
      credentials.repo = key;
      $("repo-key").value = "";
      repoData = { views: views.value, clones: clones.value };
      metrics("repo-metrics", [
        ["Repository views", repoData.views.count],
        ["Unique repository visitors", repoData.views.uniques],
        ["Repository clones", repoData.clones.count],
        ["Unique cloners", repoData.clones.uniques]
      ]);
      drawRepoTimeline();
      ranking("repo-paths", (paths.value || []).map(row => ({ name: row.path, count: row.count })),
        paths.status === "rejected" ? "Popular content could not load." : "No popular content reported.");
      ranking("repo-referrers", (refs.value || []).map(row => ({ name: row.referrer, count: row.count })),
        refs.status === "rejected" ? "Referrers could not load." : "No referrers reported.");
      $("repo-data").hidden = false;
      status("repo", "GitHub’s rolling 14-day window (UTC).");
    } catch (error) {
      if (!signal.aborted) {
        status("repo", error.message + (repoData ? " The previous results are still shown." : ""), true);
      }
    } finally {
      if (controllers.repo === controller) {
        controllers.repo = null;
        setControls("repo");
      }
    }
  }

  function disconnect(source) {
    controllers[source]?.abort();
    controllers[source] = null;
    credentials[source] = "";
    $(source + "-key").value = "";
    $(source + "-data").hidden = true;
    if (source === "site") {
      siteData = null;
      $("site-page").value = "";
      for (const id of ["site-metrics", "site-timeline", "countries-data", "discovery-data", "pages-data", "events-data", "tech-data"]) {
        $(id).replaceChildren();
      }
    } else {
      repoData = null;
      for (const id of ["repo-metrics", "repo-timeline", "repo-paths", "repo-referrers"]) $(id).replaceChildren();
    }
    setControls(source);
    status(source, source === "site" ? "Connect GoatCounter to load site usage." : "Connect GitHub to load repository traffic.");
  }

  $("connections-open").hidden = false;

  for (const [source, load] of [["site", loadSite], ["repo", loadRepo]]) {
    $(source + "-form").addEventListener("submit", event => {
      event.preventDefault();
      const input = $(source + "-key");
      const key = input.value.trim();
      input.value = "";
      if (source === "site" && (key.includes("://") || key.includes("access-token="))) {
        status("site", "Use a statistics API key from the GoatCounter account menu. A dashboard access URL cannot connect this form.", true);
      } else if (key) {
        load(key);
      }
    });
    $(source + "-refresh").addEventListener("click", () => load());
    $(source + "-disconnect").addEventListener("click", () => disconnect(source));
  }
  $("site-period").addEventListener("change", () => loadSite());
  $("site-page").addEventListener("change", () => loadSite());
  $("site-series").addEventListener("change", drawSiteTimeline);
  $("discovery-series").addEventListener("change", renderDiscovery);
  $("tech-series").addEventListener("change", renderTechnology);
  $("repo-series").addEventListener("change", drawRepoTimeline);
  refreshOptions([]);

  if (keyStore) {
    $("save-keys").addEventListener("click", () => manageKeys(
      () => keyStore.save(credentials),
      "Connected keys saved on this browser."
    ));
    $("unlock-keys").addEventListener("click", () => manageKeys(async () => {
      const saved = await keyStore.unlock();
      if (saved.site) loadSite(saved.site);
      if (saved.repo) loadRepo(saved.repo);
    }, "Saved keys unlocked. See the connection status below."));
    $("forget-keys").addEventListener("click", () => {
      const message = $("saved-keys-status");
      message.hidden = false;
      try {
        keyStore.forget();
        message.dataset.error = false;
        message.textContent = "Saved keys removed from this browser.";
      } catch {
        message.dataset.error = true;
        message.textContent = "Could not remove the saved keys from this browser.";
      }
      updateKeyControls();
    });
    window.addEventListener("storage", updateKeyControls);
    updateKeyControls();
  }

  setInterval(() => {
    if (document.visibilityState === "visible" && credentials.site && !controllers.site) loadSite();
  }, 300000);
})();
