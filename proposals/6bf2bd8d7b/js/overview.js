/* Overview mode: the project on a page, with layers that switch on and off. */
(function () {
  const A = window.App, esc = A.esc;
  const MONTHS = 36;
  const QUARTERS = Array.from({ length: MONTHS / 3 }, (_, i) => i + 1);
  const STREAMS = ["WP1", "WP2", "WP3"];
  const SHARED = ["WP4", "WP5"];
  const scheduled = A.nodes.filter(n => (n.type === "deliverable" || n.type === "milestone") && Number.isInteger(n.month) && n.month >= 1 && n.month <= MONTHS);

  function scheduleSummary() {
    const rows = [...STREAMS, ...SHARED].map(id => {
      const counts = Array(QUARTERS.length).fill(0);
      for (const { wp, month } of scheduled) {
        if (wp === id) counts[Math.floor((month - 1) / 3)]++;
      }
      const cells = counts.map(count => `<td data-density="${Math.min(count, 4)}">${count || "<span aria-hidden=\"true\">–</span><span class=\"sr-only\">0</span>"}</td>`).join("");
      return `<tr class="wp-${id}"><th scope="row">${id}</th>${cells}</tr>`;
    }).join("");
    return `<table class="schedule-summary"><caption>2026 baseline · Deliverables and milestones per quarter</caption><thead><tr><th scope="col">WP</th>${QUARTERS.map(q => `<th scope="col">Q${q}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  /* The due-date grid uses a new lane only when two records share a month. */
  A.timeline = function () {
    const assemblies = [[1, "Maputo"], [12, "Tallinn"], [24, "Lisbon"], [35, "Maputo"]];
    const rows = A.byType("wp").map(w => {
      const counts = Array(MONTHS).fill(0);
      const items = scheduled.filter(n => n.wp === w.id).sort((a, b) => a.month - b.month || A.num(a, b));
      const markers = items.map(n => {
        const lane = ++counts[n.month - 1] + 1;
        const weakness = A.wc[n.id] > 0;
        const label = esc(`${n.id} · ${n.title} · ${n.type} · Month ${n.month}${weakness ? " · Linked to reviewer weaknesses" : ""}`);
        return `<button type="button" class="nd gantt-due ${n.type}${weakness ? " has-weakness" : ""}" data-id="${n.id}" style="grid-column:${n.month};grid-row:${lane}" title="${label}" aria-label="${label}"></button>`;
      }).join("");
      const [, first, last] = w.duration?.match(/^M(\d+)\s*[–-]\s*M(\d+)$/) || [];
      const hasSpan = Number(first) >= 1 && Number(last) <= MONTHS && Number(first) <= Number(last);
      const span = hasSpan ? `<span class="gantt-span" aria-hidden="true" style="grid-column:${first}/${Number(last) + 1}"></span>` : "";
      return `<div class="gantt-row wp-${w.id}"><div class="gantt-label"><button type="button" class="nd gantt-package" data-id="${w.id}" aria-label="${esc(`${w.id} · ${w.title}${hasSpan ? ` · Months ${first} to ${last}` : ""}`)}">${w.id}</button></div><div class="gantt-track" style="--lanes:${Math.max(1, ...counts)}">${span}${markers}</div></div>`;
    }).join("");
    const quarters = QUARTERS.map(q => `<span>Q${q}</span>`).join("");
    const meetings = assemblies.map(([month, city], i) => `<span style="grid-column:${month}" title="Month ${month} · ${city}">GA${i + 1}</span>`).join("");
    return `<div class="notes-scroll gantt-scroll" role="region" aria-label="2026 schedule, months 1 to 36" tabindex="0"><div class="gantt"><div class="gantt-row gantt-axis" aria-hidden="true"><div class="gantt-label">WP</div><div class="gantt-quarters">${quarters}</div></div><div class="gantt-row gantt-axis" aria-hidden="true"><div class="gantt-label">GA</div><div class="gantt-meetings">${meetings}</div></div>${rows}</div></div><div class="gantt-legend"><span><b aria-hidden="true">━</b> Work-package duration</span><span><b aria-hidden="true">■</b> Deliverable</span><span><b aria-hidden="true">◆</b> Milestone</span><span><b class="gantt-weakness-key" aria-hidden="true">■</b> Linked to reviewer weaknesses</span></div><p class="sub gantt-assemblies">General assemblies · ${assemblies.map(([month, city], i) => `GA${i + 1} M${month} ${city}`).join(" · ")}</p>`;
  };

  document.getElementById("ov-schedule").innerHTML = scheduleSummary();

  A.views.overview = function () {
    const S = A.state, on = k => S.layers.includes(k), N = A.N;
    /* layer bar */
    const same = (a, b) => a.slice().sort().join() === b.slice().sort().join();
    document.getElementById("ov-layers").innerHTML =
      `<fieldset class="layer-set"><legend>Layers</legend>` +
      A.LAYERS.map(l => `<label class="layer"><input type="checkbox" data-layer="${l.k}"${on(l.k) ? " checked" : ""}><span>${l.label}</span></label>`).join("") + `</fieldset>` +
      `<div class="preset-set" role="group" aria-label="Layer presets">` +
      `<span class="preset-label" aria-hidden="true">Presets</span>` +
      A.PRESETS.map(p => `<button type="button" class="notes-tab" data-preset="${p.k}" aria-pressed="${same(p.layers, S.layers)}">${p.label}</button>`).join("") + `</div>`;

    const list = (label, items, mk) => items.length ? `<div class="ov-sec"><p class="ov-lab">${label}</p><ul class="ov-list">${items.map(x => `<li>${mk(x)}</li>`).join("")}</ul></div>` : "";
    const item = (x, extra) => `<button type="button" class="nd item${(on("status") && x.disposition === "new") ? " new" : ""}" data-id="${x.id}"><b>${x.id.startsWith("NT-") ? "New" : x.id}</b> ${esc(x.title)}${extra || ""}</button>`;

    const block = id => {
      const w = N[id], mem = A.members(id).map(x => x.id || x).join(" ");
      let h = `<article class="wpblock wp-${id}" data-has="${mem}"><header class="wp-top"><span class="wp-id" id="overview-${id}">${id}</span><span class="wp-meta">${on("status") ? A.dtag(w) : ""}${A.dot(id)}</span></header><h3 class="wp-title"><button type="button" class="nd wp-head" data-id="${id}" aria-describedby="overview-${id}">${esc(w.title)}<span aria-hidden="true">↗</span></button></h3><p class="wp-blurb">${esc(w.blurb || "")}</p>`;
      if (on("partners")) {
        const contrib = [...new Set(A.nodes.filter(n => n.wp === id && n.lead).map(n => n.lead))].filter(x => x !== w.lead2027);
        h += `<p class="sub wp-lead">Lead: ${w.lead2026} in 2026, ${w.lead2027} proposed for 2027${contrib.length ? `. Also lead deliverables or milestones: ${contrib.join(", ")}` : ""}.</p>`;
      }
      if (on("tasks")) h += list("Tasks", A.nodes.filter(n => n.type === "task" && n.wp === id).sort((a, b) => (a.disposition === "new") - (b.disposition === "new") || A.num(a, b)), x => item(x, on("status") ? " " + A.dtag(x) : ""));
      if (on("decisions")) h += list("2027 decisions", A.reach(id, x => x.type === "decision"), x => item(x));
      if (on("weak")) h += list("2026 reviewer weaknesses", A.reach(id, A.isW), x => item(x, ` ${A.ptag(x)}`));
      if (on("evid")) h += list("Documents to secure", A.reach(id, x => x.type === "evidence"), x => item(x, ` <span class="tag">${x.held === "none" ? "not held" : "partly held"}</span>`));
      return h + `</article>`;
    };
    document.getElementById("ov-map").innerHTML =
      `<h2 class="overview-band">Three work streams</h2><div class="ov-streams">${STREAMS.map(block).join("")}</div>` +
      `<h2 class="overview-band">Across all three streams</h2><div class="ov-shared">${SHARED.map(block).join("")}</div>`;
    const timeline = document.getElementById("ov-timeline");
    timeline.hidden = !on("time");
    timeline.innerHTML = on("time") ? `<h2 class="overview-band">2026 schedule · 36 months</h2>${A.timeline()}` : "";
  };
})();
