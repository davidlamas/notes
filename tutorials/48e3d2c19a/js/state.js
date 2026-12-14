(function () {
  "use strict";
  const { phases, timeline: timelineGroups, resources, tools } = window.TUT;
  const sessions = window.TUT.sessions.map((session) => ({...session, lab: {...session.lab, tool:tools[session.id]}}));
  const $ = (selector) => document.querySelector(selector);
  const views = ["project", "timeline", "session", "resources"];
  const viewSection = (view) => $(`[data-section="${view}"]`);
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const list = (items) => `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;
  const getSession = (id) => sessions.find((session) => session.id === id);
  const getResource = (id) => resources.find((resource) => resource.id === id);
  const storageKey = "notes-interaction-design-project-2026-27-checklist";
  const state = {};
  let storedChecks = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) storedChecks = new Set(saved);
  } catch {
    // The checklist can still be used when storage is disabled.
  }

  function routeFromUrl() {
    const [part, selection, targetPart] = location.hash.slice(1).split("/");
    const query = new URLSearchParams(location.search);
    const aliases = { brief: "project", route: "timeline", station: "session" };
    const raw = part || query.get("view") || "project";
    const view = aliases[raw] || raw;
    const session = getSession(selection || query.get("sel")) || sessions[0];
    if (!views.includes(view)) return { view: "project", session, anchor: part };
    const activity = /^part-[1-5]$/.test(targetPart || "") ? Number(targetPart.slice(-1)) : 0;
    const anchor = view === "project" && ["challenge", "work", "example", "report"].includes(selection) ? selection : "";
    return { view, session, part: activity, anchor };
  }

  const lane = (phase) => ({sage:'lane-A', blue:'lane-A', peach:'lane-B', lilac:'lane-B', ochre:'lane-AB'})[phase.tone];
  window.DSI = { phases, timelineGroups, sessions, resources, $, views, viewSection, escape, list, getSession, getResource, storageKey, state, storedChecks, routeFromUrl, lane, meta:window.TUT.meta };
})();
