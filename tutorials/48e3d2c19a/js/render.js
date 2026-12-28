(function (dsi) {
  "use strict";
  const { timelineGroups, sessions, resources, $, state, viewSection, escape, list, getResource, storedChecks } = dsi;
  const { timerMarkup, worksheet, refreshWorksheet } = dsi.widgets;
  function resourceLink(resource) {
    const title = escape(resource.title);
    if (resource.href) return `<a href="${escape(resource.href)}">${title}</a>`;
    return `<a href="${escape(resource.url)}" target="_blank" rel="noopener noreferrer">${title}<span class="sr-only"> (opens in a new tab)</span></a>`;
  }

  function quickRead(session) {
    return `<ul>${session.read.map((id) => `<li>${resourceLink(getResource(id))}</li>`).join("")}</ul>`;
  }

  function projectView() {
    const { title, subtitle, intro, facts, challenge, model, example } = window.TUT.scenario;
    const doubleDiamond = getResource("design-council");
    const image = escape(model.image);
    const exampleStages = example.stages.map((stage) => {
      const group = timelineGroups.find((item) => item.id === stage.id);
      const first = group.sessions[0];
      const last = group.sessions.at(-1);
      let label = `Work session ${first.num}`;
      if (group.sessions.length === 2) {
        label = `Work sessions ${first.num} and ${last.num}`;
      } else if (group.sessions.length > 2) {
        label = `Work sessions ${first.num} to ${last.num}`;
      }
      return `<h3>${escape(group.title)}</h3>
        ${stage.paragraphs.map((text) => `<p>${escape(text)}</p>`).join("")}
        <p class="sub"><a href="#timeline/${first.id}">${label} on the timeline</a></p>`;
    }).join("");
    viewSection("project").innerHTML = `
      <h1 tabindex="-1">${escape(title)}</h1>
      <p class="notes-subtitle">${escape(subtitle)}</p>
      <p class="lede">${escape(intro)}</p>
      <div class="facts" id="report" tabindex="-1" role="group" aria-label="Submissions and lab time">
        ${facts.map((fact) => `<div class="fact">
          <b>${escape(fact.label)}</b>
          ${fact.title ? `<strong>${escape(fact.title)}</strong><br>` : ""}
          ${fact.items ? list(fact.items) : escape(fact.text)}
        </div>`).join("")}
      </div>
      <p><a class="notes-button secondary-button" href="#timeline/s1">See the timeline</a></p>
      <div class="grid2">
        <section class="card" id="challenge" tabindex="-1" aria-labelledby="challenge-title">
          <h2 id="challenge-title">${escape(challenge.title)}</h2>
          <p>${escape(challenge.intro)}</p>
          ${list(challenge.criteria)}
          <p><a href="#session/s1">Open the first work session</a></p>
        </section>
        <section class="card" id="work" tabindex="-1" aria-labelledby="work-title">
          <h2 id="work-title">${escape(doubleDiamond.title)}</h2>
          <p>${escape(model.intro)}</p>
          <div class="notes-scroll" role="figure" aria-labelledby="diamond-credit">
            <picture>
              <source media="(max-width: 380px)" srcset="${image}" width="236" height="114">
              <source media="(max-width: 479px)" srcset="${image}" width="295" height="143">
              <img src="${image}" width="384" height="186" alt="${escape(model.alt)}">
            </picture>
            <p class="sub" id="diamond-credit"><a href="${escape(doubleDiamond.url)}">${escape(model.credit)}</a>, <a href="${escape(model.licenseUrl)}">${escape(model.license)}</a>.</p>
          </div>
          <p><a href="#project/example">See the four stages in the example</a></p>
        </section>
      </div>
      <details class="rgroup card">
        <summary><strong>${escape(example.title)}</strong></summary>
        <section id="example" tabindex="-1" aria-labelledby="example-title">
          <h2 id="example-title">${escape(example.subject)}</h2>
          <p class="lede">${escape(example.intro)}</p>
          ${exampleStages}
        </section>
      </details>`;
  }

  function pageInfo() {
    const { title, subtitle, about } = dsi.meta;
    document.title = title;
    $(".notes-wordmark").innerHTML = `${escape(title)}<small>${escape(subtitle)}</small>`;
    $("#about-copy").innerHTML = `${about.paragraphs.map((text) => `<p>${escape(text)}</p>`).join("")}
      <p class="sub">Draft updated <time datetime="${escape(about.updated)}">${escape(about.updatedLabel)}</time>.</p>`;
  }

  function directPart(session, index) {
    return `#session/${session.id}/part-${index + 1}`;
  }

  function renderRouteRow(item, label) {
    const time = `${dsi.meta.sessionMinutes} min`;
    return `<div class="block">
      <div class="block-label"><b>${escape(label)}</b><span>${time}</span></div>
      <div class="lanes">
        <button class="station lane-AB" type="button" id="route-${item.id}" data-timeline-session="${item.id}" aria-controls="selected-session" aria-pressed="${item.id === state.session.id}">
          <span class="lane-name">The whole group</span>
          <span class="t">${escape(item.title)}</span>
          <span class="m">${escape(item.lab.handoff)}</span>
        </button>
      </div>
    </div>`;
  }

  function timeline() {
    const { session } = state;
    const { title, subtitle, intro } = dsi.meta.timeline;
    const groups = timelineGroups.map((group) => {
      const presentation = group.id === "presentation-sessions";
      const count = group.sessions.length;
      const rows = group.sessions.map((item) => renderRouteRow(item,
        presentation ? `Presentation session ${item.num}` : `Work session ${item.num}`)).join("");
      return `<section class="sprint" aria-labelledby="${group.id}-heading">
        <div class="sprint-head">
          <div>
            <h2 id="${group.id}-heading">${escape(group.title)}</h2>
            <p>${escape(group.subtitle)}</p>
          </div>
          <span class="minutes">${count} ${count === 1 ? "session" : "sessions"}</span>
        </div>
        ${rows}
      </section>`;
    }).join("");

    viewSection("timeline").innerHTML = `
      <h1 tabindex="-1">${escape(title)}</h1>
      <p class="notes-subtitle">${escape(subtitle)}</p>
      <p class="lede">${escape(intro)} <a href="#project/example">See how the stages connect in the example</a>.</p>
      <div class="layout">
        <div>${groups}</div>
        <aside class="card detail-panel" id="selected-session" aria-labelledby="selected-title">
          <h2 id="selected-title" tabindex="-1">${escape(session.title)}</h2>
          <p class="sub">The whole group, ${dsi.meta.sessionMinutes} min</p>
          <div class="f"><b>Aim</b>${escape(session.aim)}</div>
          <div class="f"><b>Project steps</b>${list(session.agenda.map(([, title]) => title))}</div>
          <div class="f"><b>${session.num < sessions.length ? "Before the next session" : "After the presentations"}</b>${escape(session.next)}</div>
          <div class="f"><b>Resources</b>${quickRead(session)}</div>
          <p><button class="secondary-button" type="button" data-open-session="${session.id}">Open the full session</button></p>
        </aside>
      </div>`;
    if (matchMedia("(max-width: 1000px)").matches) {
      $(`#route-${session.id}`)?.closest(".lanes")?.append($("#selected-session"));
    }
  }

  function fullSession() {
    const { session } = state;
    const group = timelineGroups.find((item) => item.sessions.includes(session));
    const sideLane = { sage: "lane-A", lilac: "lane-B", ochre: "lane-AB" }[group.tone];
    const lab = session.lab;
    const previous = sessions[session.num - 2];
    const next = sessions[session.num];
    const checkRows = session.check.map((item, index) => {
      const key = `${session.id}-${index}`;
      return `<li><label><input type="checkbox" data-check="${key}" ${storedChecks.has(key) ? "checked" : ""}>
        <span>${escape(item)}</span></label></li>`;
    }).join("");

    viewSection("session").innerHTML = `
      <p class="crumbs"><a data-route href="#timeline/${session.id}">Timeline</a> <span>${escape(group.title)}</span></p>
      <h1 tabindex="-1">${escape(session.title)}</h1>
      <p class="notes-subtitle">Session ${session.num} of ${sessions.length} (${dsi.meta.sessionMinutes} min)</p>
      <p class="lede">${escape(session.aim)}</p>
      ${timerMarkup(session)}
      <div class="layout">
        <div class="parts">
          <section aria-labelledby="work-plan">
            <h2 id="work-plan">Work plan</h2>
            <p class="hint">${session.num <= 8 ? "Suggested timings. Adjust them with your lecturer." : "Follow the running order agreed with your lecturers."}</p>
            <nav class="choices" aria-label="Activities in this session">
              ${session.agenda.map(([minutes, heading], i) =>
                `<a class="notes-tab" href="${directPart(session, i)}" data-route ${state.part === i+1 ? 'aria-current="page"' : ""}>${escape(heading)} <span class="sub">${minutes} min</span></a>`).join("")}
            </nav>
            ${session.agenda.map(([minutes, heading, body], i) => `
              <section class="part card" id="part-${i+1}" aria-labelledby="part-title-${i+1}" tabindex="-1">
                <header><h3 id="part-title-${i+1}">${i+1}. ${escape(heading)}</h3><span class="sub">${minutes} min</span></header>
                <p>${escape(body)}</p>
                ${list(lab.expanded[i])}
                ${(lab.help[i] || []).length ? `<p class="help"><strong>Use here</strong> ${lab.help[i].map((id) => resourceLink(getResource(id))).join(" · ")}</p>` : ""}
                ${lab.tool?.at === i ? worksheet(session) : ""}
              </section>`).join("")}
          </section>
          <section class="card" aria-labelledby="session-checks">
            <h2 id="session-checks">Before you finish</h2>
            <p class="note"><strong>Show the group or lecturer</strong> ${escape(lab.gate)}</p>
            <ul class="checklist">${checkRows}</ul>
            <p class="hint sub" id="check-count" role="status"></p>
          </section>
          <section class="card" aria-labelledby="next-heading">
            <h2 id="next-heading">${next ? "Before the next session" : "After the presentations"}</h2><p>${escape(session.next)}</p>
          </section>
        </div>
        <aside class="card side ${sideLane}" aria-labelledby="hand-in">
          <h2 id="hand-in">At a glance</h2>
          <h3>Bring to the lab</h3>${list(lab.bring)}
          <h3>You leave with</h3>${list(session.leave)}
          <h3>Good signs</h3>${list(lab.good)}
          <h3>Watch for</h3>${list(lab.watch)}
          <h3>Resources</h3>${quickRead(session)}
          <p><a data-route href="#resources">All readings and tools</a></p>
          <details><summary>Teaching notes</summary><p>${escape(lab.teaching)}</p></details>
        </aside>
      </div>
      <details class="card">
        <summary>Example</summary>
        <p>${escape(session.example)}</p>
        <p><a href="#project/example" data-route>Read the full example</a></p>
      </details>
      <nav class="pager" aria-label="Adjacent sessions">
        ${previous ? `<a class="notes-button" data-route href="#session/${previous.id}">Previous session</a>` : `<a class="notes-button" data-route href="#timeline/${session.id}">Back to the timeline</a>`}
        ${next ? `<a class="notes-button" data-route href="#session/${next.id}">Next session</a>` : `<a class="notes-button" data-route href="#project">Project brief</a>`}
      </nav>`;
    refreshChecks();
    refreshWorksheet();
  }

  function refreshChecks() {
    const count = $("#check-count");
    if (!count) return;
    const total = state.session.check.length;
    const done = state.session.check.filter((_, i) => storedChecks.has(`${state.session.id}-${i}`)).length;
    count.textContent = `${done} of ${total} checked`;
  }

  function resourceView() {
    const worksheets = sessions.filter((session) => session.lab.tool).map((session) => {
      const { at, title, intro } = session.lab.tool;
      return {
        group: "Templates and worksheets",
        title,
        href: directPart(session, at),
        note: intro,
        provider: `Session ${session.num}`
      };
    });
    const items = [...resources, ...worksheets];
    const groups = new Set(items.map((item) => item.group));
    viewSection("resources").innerHTML = `
      <h1 tabindex="-1">Readings and tools</h1>
      <p class="notes-subtitle">Project guidance, standards, articles, tools and worksheets</p>
      <p class="lede">External links open in a new tab.</p>
      ${[...groups].map((group) => `
        <section class="rgroup card" aria-label="${escape(group)}">
          <h2>${escape(group)}</h2>
          ${items.filter((item) => item.group === group).map((item) => `
            <div class="ritem">
              <div><h3>${resourceLink(item)}</h3><p>${escape(item.note)}</p></div>
              ${item.provider ? `<span class="tag">${escape(item.provider)}</span>` : ""}
            </div>`).join("")}
        </section>`).join("")}`;
  }


  dsi.rendering = { projectView, pageInfo, timeline, fullSession, refreshChecks, resourceView };
})(window.DSI);
