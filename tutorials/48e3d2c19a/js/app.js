(function (dsi) {
  "use strict";
  const { $, views, viewSection, state, routeFromUrl, storedChecks, storageKey } = dsi;
  const { projectView, pageInfo, timeline, fullSession, refreshChecks, resourceView } = dsi.rendering;
  const { syncTimer } = dsi.widgets;
  function render(moveFocus) {
    const old = {...state};
    Object.assign(state, {part:0}, routeFromUrl());
    for (const view of views) viewSection(view).hidden = view !== state.view;
    const tab = state.view === "session" ? "timeline" : state.view;
    document.querySelectorAll(".notes-view-switch a").forEach((a) => {
      if (a.dataset.view === tab) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (state.view === "timeline") timeline();
    if (state.view === "session") fullSession();
    if (state.view === "resources") resourceView();
    syncTimer();
    if (state.view === "session" && state.part) {
      const target = document.getElementById(`part-${state.part}`);
      if (target) { target.focus({preventScroll:true}); target.scrollIntoView({block:"start"}); }
      return;
    }
    if (state.anchor) {
      const target = document.getElementById(state.anchor);
      if (target) {
        const disclosure = target.closest("details");
        if (disclosure) disclosure.open = true;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }
      return;
    }
    if (!moveFocus) return;
    if (old?.view === "timeline" && state.view === "timeline") {
      const narrow = matchMedia("(max-width: 1000px)").matches;
      const focus = narrow ? $("#selected-title") : $(`#route-${state.session.id}`);
      focus?.focus({ preventScroll: true });
      if (narrow) focus?.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
      viewSection(state.view).querySelector("h1")?.focus({ preventScroll: true });
    }
  }

  $(".notes-skip").addEventListener("click", (event) => {
    event.preventDefault();
    const main = $("#main");
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: "start" });
  });
  projectView();
  pageInfo();
  render(false);
  window.addEventListener("hashchange", () => render(true));
  matchMedia("(max-width: 1000px)").addEventListener("change", () => { if (state.view === "timeline") timeline(); });
  document.addEventListener("change", (event) => {
    if (!event.target.matches("input[data-check]")) return;
    const key = event.target.dataset.check;
    if (event.target.checked) storedChecks.add(key);
    else storedChecks.delete(key);
    try { localStorage.setItem(storageKey, JSON.stringify([...storedChecks])); } catch {}
    refreshChecks();
  });
  const about = $("#about-dialog");
  $("#about-open").addEventListener("click", () => about.showModal());
  about.addEventListener("close", () => $("#about-open").focus());
  document.addEventListener("click", (event) => {
    const session = event.target.closest("[data-timeline-session]");
    if (session) location.hash = "timeline/" + session.dataset.timelineSession;
    const open = event.target.closest("[data-open-session]");
    if (open) location.hash = "session/" + open.dataset.openSession;
  });
})(window.DSI);
