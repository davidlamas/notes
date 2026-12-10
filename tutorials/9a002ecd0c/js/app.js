"use strict";

const main = document.querySelector("#main");
const storageKey = "lusofona-thesis-planning-checklist-v1";
const completed = new Set(loadChecks());
const roleNotes = {};
let activeRole = "presenter";
let filter = "All";
let query = "";

function loadChecks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveChecks() {
  try { localStorage.setItem(storageKey, JSON.stringify([...completed])); } catch {}
}
function list(items) {
  return "<ul>" + items.map(item => "<li>" + item + "</li>").join("") + "</ul>";
}
function routeUrl(view, selection = "") {
  const params = new URLSearchParams({ view });
  if (selection) params.set("sel", selection);
  return "?" + params.toString();
}
function navigateLink(view, label, selection = "", className = "") {
  return '<a href="' + routeUrl(view, selection) + '"' +
    (className ? ' class="' + className + '"' : "") + ">" + label + "</a>";
}
function readRoute() {
  const params = new URLSearchParams(location.search);
  const view = params.get("view");
  const selection = params.get("sel") || "";
  const stage = stages.find(entry => entry.id === selection);
  if (view === "activity" && stage) return { view, selection, stage };
  if (["explore", "sources", "irp", "assessment"].includes(view)) return { view, selection };
  return { view: "timeline", selection: "" };
}
function markNavigation(view) {
  document.querySelectorAll("#view-switch a, #sources-link").forEach(link => {
    const target = new URL(link.href).searchParams.get("view");
    if (target === (view === "activity" ? "timeline" : view)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
function header(title, eyebrow, lead, isHome = false, actions = "") {
  return '<header class="hero">' +
    (eyebrow ? '<p class="notes-label">' + eyebrow + "</p>" : "") +
    '<h1 class="' + (isHome ? "notes-display-title" : "notes-title") + '">' + title + "</h1>" +
    (lead ? '<p class="lead">' + lead + "</p>" : "") + actions + "</header>";
}
function overview() {
  const rows = stages.flatMap(stage => {
    const status = stage.check.every((_, index) => completed.has(stage.id + ":" + index));
    const label = stage.name + (status ? ' <span aria-label="Checklist complete">✓</span>' : "");
    const row = (week, activity, hours) => '<tr' + (stage.id === "peer" ? ' class="peer-row"' : '') +
      "><td>" + week + '</td><th scope="row">' + activity + "</th><td>" + hours + "</td></tr>";
    if (stage.id === "peer") return [
      row("Week 12", navigateLink("activity", "Share the complete IRP", "peer"), "Independent work"),
      row("Week 13", navigateLink("activity", label, "peer"), "2 × 3 h"),
      row("Week 14", navigateLink("activity", "Revise the IRP", "peer"), "Independent work")
    ];
    return [row(stage.week, navigateLink("activity", label, stage.id), stage.hours)];
  });
  return header("Thesis Planning", "Year 1 · Semester 2 · 20 ECTS",
    "Develop your Individual Research Plan (IRP) from the first pitch to the Scientific Committee seminar.",
    true, '<div class="actions">' + navigateLink("activity", "Open peer review", "peer", "notes-button primary") +
    navigateLink("irp", "IRP structure") + navigateLink("assessment", "Assessment") + "</div>") +
    '<section class="schedule" aria-labelledby="route-title"><h2 id="route-title">Semester timeline</h2>' +
    '<div class="notes-scroll"><table class="notes-table"><thead><tr><th scope="col">Week</th><th scope="col">Activity</th>' +
    '<th scope="col">Academic hours</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div>" +
    '<p class="fine">Ten contact blocks of three academic hours. The Easter break falls between teaching weeks 6 and 7.</p></section>';
}
function readingLinks(ids) {
  return list(readings.filter(reading => ids.includes(reading[0])).map(reading =>
    '<a href="' + reading[4] + '">' + reading[2] + '</a> — ' + reading[5]
  ));
}
function diagramNode(diagram, node, selected) {
  const [id, label, x, y] = node;
  const position = x == null ? "" : ' style="left:' + x + "%;top:" + y + '%"';
  const foundation = id === "literature" ? " foundation-node" : "";
  return '<a class="notes-button diagram-node' + foundation + '" href="' + routeUrl("explore", diagram + "-" + id) +
    '" data-diagram="' + diagram + '" data-concept="' + id + '" aria-controls="concept-detail"' +
    (diagram + "-" + id === selected ? ' aria-current="true"' : "") + position + ">" + label + "</a>";
}
function diagramFigure(id, selected) {
  const diagram = researchDiagrams[id];
  const credit = '<figcaption>Adapted from Ellis and Levy (2008), Figure ' + diagram.figure +
    (id === "scope" ? ", which they adapted from Creswell (2005)" : "") +
    '. <a href="' + readings[0][6] + "#page=" + diagram.page + '">Open the original figure</a>.</figcaption>';
  const diagramNotes = id === "cycle"
    ? 'Questions follow from the goals and address the research problem. Methods generate results, which support conclusions and answer the questions. Literature informs every part.'
    : 'Narrow the topic into a research problem. State a goal that addresses it and turn that goal into an answerable research question.';
  const drawing = '<svg viewBox="0 0 560 348" aria-hidden="true" focusable="false"><defs>' +
    '<marker id="cycle-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">' +
    '<path d="M0 0 L6 3 L0 6" fill="none" stroke="currentColor"/></marker></defs>' +
    '<g fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#cycle-arrow)">' +
    '<path d="M322 34 Q382 39 404 60"/><path d="M479 109 Q504 151 476 198"/>' +
    '<path d="M416 251 Q375 294 318 300"/><path d="M242 300 Q171 292 141 251"/>' +
    '<path d="M89 194 Q46 95 161 59 Q262 16 373 62"/><path d="M377 105 L338 141"/>' +
    '<path d="M347 153 L389 113"/></g></svg>';
  const diagramContent = id === "cycle"
    ? '<div class="cycle-track">' + drawing + diagram.nodes.slice(0, -1).map(node => diagramNode(id, node, selected)).join("") +
      '</div>' + diagramNode(id, diagram.nodes.at(-1), selected)
    : '<ol class="scope-flow">' + diagram.nodes.map(node => "<li>" + diagramNode(id, node, selected) + "</li>").join("") + "</ol>";
  return '<figure class="' + id + '-figure" aria-labelledby="' + id + '-title">' +
    '<h2 id="' + id + '-title">' + diagram.title + '</h2><p class="fine">' + diagramNotes + "</p>" +
    diagramContent + credit + "</figure>";
}
function selectionFor(value) {
  const [diagram, concept] = value.split("-");
  if (Object.hasOwn(researchDiagrams, diagram) && researchDiagrams[diagram].nodes.some(node => node[0] === concept)) {
    return diagram + "-" + concept;
  }
  return "cycle-problem";
}
function updateConcept(value) {
  const selected = selectionFor(value);
  const [, id] = selected.split("-");
  const concept = concepts[id];
  const stage = stages.find(entry => entry.id === concept.stage);
  main.querySelectorAll("[data-concept]").forEach(link => {
    if (link.dataset.diagram + "-" + link.dataset.concept === selected) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  main.querySelector("#concept-detail").innerHTML =
    "<h2>" + concept.label + "</h2><p>" + concept.purpose + "</p><p><strong>Example.</strong> " + concept.example +
    "</p><p><strong>For your IRP.</strong> " + concept.prompt + '</p><div class="actions">' +
    navigateLink("activity", "Open " + stage.name + " (" + stage.week + ")", stage.id) + "</div>";
}
function explore(selection) {
  const selected = selectionFor(selection);
  return header("Explore the research framework", "", "Choose a concept to see how it shapes the Individual Research Plan.") +
    '<section class="framework" aria-label="Problem-based research diagrams"><div class="framework-grid">' +
    diagramFigure("cycle", selected) + diagramFigure("scope", selected) +
    '</div><section id="concept-detail" class="concept-detail" aria-live="polite"></section></section>';
}
function activity(stage) {
  const next = stages[stages.indexOf(stage) + 1];
  const content =
    '<div class="activity-grid">' +
    [["Before the session", stage.before], ["In the session", stage.during], ["After the session", stage.after]].map(([label, items]) =>
      '<div><h2 class="activity-heading">' + label + "</h2>" + list(items) + "</div>"
    ).join("") +
    '<div class="deliverable"><h2 class="activity-heading">What you should have</h2><p>' + stage.output + "</p></div></div>" +
    (stage.id === "peer" ? peerWorkspace() : "") +
    '<fieldset class="checks"><legend>Before you move on</legend>' + stage.check.map((item, index) => {
      const key = stage.id + ":" + index;
      return '<label><input type="checkbox" data-check="' + key + '"' +
        (completed.has(key) ? " checked" : "") + "><span>" + item + "</span></label>";
    }).join("") + '</fieldset><div class="actions"><button type="button" class="notes-button" data-template="' + stage.id +
    '">Download activity template</button>' +
    (next ? navigateLink("activity", "Next activity: " + next.name, next.id) : navigateLink("irp", "Review the IRP structure")) +
    "</div>" +
    (stage.diagram ? '<p>' + navigateLink("explore", stage.diagram === "cycle" ? "Explore the problem-based research cycle" :
      "Explore the path from topic to research question", stage.diagram === "cycle" ? "cycle-methods" : "scope-problem") + "</p>" : "") +
    '<section class="support-section"><h2>Read for this stage</h2>' + readingLinks(stage.reading) + "</section>";
  return header(stage.name, stage.week + " · " + stage.hours, stage.lead) +
    '<div class="notes-split"><div>' + content + '</div><aside class="notes-sidebar"><h2>Activities</h2>' +
    '<nav aria-label="Course activities" class="activity-nav">' + stages.map(item =>
      '<a href="' + routeUrl("activity", item.id) + '"' + (item.id === stage.id ? ' aria-current="page"' : '') + ">" +
      item.week + " · " + item.name + "</a>"
    ).join("") + '</nav><p>' + navigateLink("timeline", "Full timeline") + "</p></aside></div>";
}
function peerWorkspace() {
  return '<section class="workspace" aria-labelledby="peer-title"><h2 id="peer-title">Peer review workspace</h2>' +
    '<p>Choose your role. Prepare each contribution before the feedback session.</p>' +
    '<div class="choices" role="group" aria-label="Peer review roles">' +
    Object.entries(roles).map(([id, role]) => '<button class="notes-button" type="button" data-role="' + id +
      '" aria-pressed="' + (id === activeRole) + '" aria-controls="role-work">' + role.title + "</button>").join("") +
    '</div><div id="role-work"></div>' +
    '<details><summary>Worked example: a proposal about interface error messages</summary>' +
    '<p><strong>Presenter.</strong> “I want to understand which messages help first-time users recover from a failed form submission. I will compare recovery steps across two message designs.”</p>' +
    '<p><strong>Reviewer 1.</strong> The question is precise. Define recovery in observable terms and explain why it represents success for the user.</p>' +
    '<p><strong>Reviewer 2.</strong> The timeline assumes access to first-time users. State how you will recruit them and what you will do if recruitment takes longer.</p>' +
    '<p><strong>Author.</strong> Specify the recovery measure and revise the recruitment milestone before presenting to the Committee.</p></details></section>';
}
function updateRole() {
  document.querySelectorAll("[data-role]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.role === activeRole)));
  const work = document.querySelector("#role-work");
  if (!work) return;
  const role = roles[activeRole];
  const notes = roleNotes[activeRole] || [];
  work.innerHTML = "<p>" + role.task + "</p>" + role.fields.map(([label, hint], index) =>
    '<label for="role-field-' + index + '">' + label + '</label><textarea id="role-field-' + index +
    '" data-note="' + index + '" aria-describedby="role-hint-' + index + '"></textarea><p class="fine" id="role-hint-' +
    index + '">' + hint + "</p>"
  ).join("") +
    '<p class="fine">Drafts are kept in this tab while it is open. Download a copy before closing it. Use the course submission process for sharing.</p>' +
    '<div class="actions"><button class="notes-button primary" type="button" data-export-role>Download ' +
    (activeRole === "author" ? "revision notes" : activeRole === "presenter" ? "presentation notes" : "review") +
    '</button></div>';
  work.querySelectorAll("[data-note]").forEach(field => { field.value = notes[Number(field.dataset.note)] || ""; });
}
function bibliography() {
  return header("Sources", "", "Find readings by author, title or the kind of research decision you are making.") +
    '<label for="reading-search">Search readings</label><input type="search" class="reading-search" id="reading-search">' +
    '<div class="choices" role="group" aria-label="Filter readings">' +
    ["All", "Core", "Further"].map(label => '<button class="notes-button" type="button" data-filter="' + label +
      '" aria-pressed="' + (label === "All") + '">' + label + "</button>").join("") +
    '</div><p id="reading-count" class="fine" aria-live="polite"></p><div id="reading-results"></div>';
}
function updateBibliography() {
  const results = document.querySelector("#reading-results");
  if (!results) return;
  const items = readings.filter(reading => (filter === "All" || reading[1] === filter) &&
    [reading[2], reading[3], reading[5]].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  items.sort((a, b) => citationDetails[a[0]][0].localeCompare(citationDetails[b[0]][0], "en"));
  document.querySelector("#reading-count").textContent = items.length + (items.length === 1 ? " reading" : " readings");
  document.querySelectorAll("[data-filter]").forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
  results.innerHTML = items.length ? '<ul class="reference-list" role="list">' +
    items.map(([id, , , , url, use, pdf]) => {
      const [authors, year, title, journal, volume, issue, pages] = citationDetails[id];
      const punctuation = title.endsWith("?") ? "" : ".";
      return '<li><p>' + authors.replaceAll("&", "&amp;") + " (" + year + "). " + title + punctuation +
        " <em>" + journal + ", " + volume + "</em>" + (issue ? "(" + issue + ")" : "") +
        ', ' + pages + '. <a href="' + url + '">' + url + '</a></p><p class="reading-use">' + use +
        (pdf ? ' <a href="' + pdf + '">Full text (PDF)</a>.' : "") + "</p></li>";
    }).join("") + "</ul>" : "<p>No readings match your search.</p>";
}
function irp() {
  const sections = [
    ["Identification", "Give the project title, your details and your supervisors."],
    ["Abstract", "Summarise the problem, objectives, approach and expected contribution."],
    ["Introduction", "Describe the context, define the problem and justify why it matters."],
    ["Literature review", "Compare relevant work and explain which gaps, limitations or opportunities motivate the study."],
    ["Objectives and research questions", "State the objectives, questions or hypotheses the plan will address."],
    ["Methodology", "Justify the method and planned evidence. Address data collection, analysis, artefact evaluation, ethics and data handling as applicable."],
    ["Expected results and contributions", "State what the study is expected to produce and what original knowledge it could contribute."],
    ["Work plan", "Identify tasks, dependencies, resources and milestones. Include a timeline with planned submissions and annual progress review points."],
    ["Publication plan", "For each planned publication, identify the focus, its link to the research and the expected submission period."],
    ["References", "List the works cited in the plan in APA style."]
  ];
  return header("IRP structure", "", "Use these sections to assemble the draft shared in Week 12 and the version discussed with the Scientific Committee.") +
    '<div class="actions"><button type="button" class="notes-button" id="irp-download">Download IRP outline</button></div><section aria-label="IRP sections">' +
    sections.map(([title, detail], index) => "<details" + (index === 0 ? " open" : "") + "><summary>" + title +
      "</summary><p>" + detail + "</p></details>").join("") +
    '<p class="fine">Based on the PhD in Informatics programme regulations, Annex II, section 3.</p></section>' +
    '<p>' + navigateLink("explore", "Explore the research framework") + "</p>";
}
function assessment() {
  const rows = [
    ["Four interim presentations", "20%", "5% each in Weeks 3, 6, 9 and 10. The criteria follow the focus of each activity."],
    ["Peer review work", "15%", "5% for presenting a peer’s proposal and 5% for each of two independent reviews."],
    ["Written IRP", "40%", "Problem and contribution, methodological coherence, feasibility and revision in light of feedback."],
    ["Final presentation", "10%", "Clear, well-structured account of the research plan."],
    ["Discussion with the Scientific Committee", "15%", "Ability to answer questions and justify the choices and limitations of the research."]
  ];
  return header("Assessment", "", "Proposed weighting, subject to confirmation in the course specification.") +
    '<div class="notes-scroll"><table class="notes-table"><thead><tr><th scope="col">Component</th><th scope="col">Weight</th><th scope="col">Criteria</th></tr></thead><tbody>' +
    rows.map(([name, weight, criteria]) => '<tr><th scope="row">' + name + "</th><td>" + weight + "</td><td>" +
      criteria + "</td></tr>").join("") +
    '</tbody><tfoot><tr><th scope="row">Total</th><td>100%</td><td></td></tr></tfoot></table></div>' +
    '<section><p>After successful completion of the course unit, the IRP is submitted to the Scientific Committee for formal approval under the applicable programme procedures.</p></section>';
}
function render(focus = false) {
  const { view, selection, stage } = readRoute();
  const pages = { timeline: overview, explore, sources: bibliography, irp, assessment };
  markNavigation(view);
  main.innerHTML = stage ? activity(stage) : pages[view](selection);
  if (view === "explore") updateConcept(selection);
  if (stage?.id === "peer") updateRole();
  if (view === "sources") {
    document.querySelector("#reading-search").value = query;
    updateBibliography();
  }
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({preventScroll: true});
  }
}
function download(name, content) {
  const url = URL.createObjectURL(new Blob([content], {type: "text/markdown;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function downloadActivity(stage) {
  const headings = [["Before the session", stage.before], ["In the session", stage.during], ["After the session", stage.after]];
  const sections = headings.map(([label, items]) => "## " + label + "\n\n" + items.map(item => "- [ ] " + item).join("\n")).join("\n\n");
  download(stage.id + "-activity.md", "# " + stage.name + "\n\n" + stage.week + "\n\n" + sections + "\n\n## Notes\n");
}
function downloadRole() {
  const role = roles[activeRole];
  const notes = roleNotes[activeRole] || [];
  const content = role.fields.map(([label, hint], index) => "## " + label + "\n\n" +
    (notes[index]?.trim() || "> " + hint) + "\n").join("\n");
  download(activeRole + "-peer-review.md", "# " + role.title + "\n\n" + content);
}
main.addEventListener("input", event => {
  const field = event.target;
  if (field.id === "reading-search") {
    query = field.value;
    updateBibliography();
  }
  if (field.matches("[data-note]")) {
    (roleNotes[activeRole] ||= [])[Number(field.dataset.note)] = field.value;
  }
});
main.addEventListener("change", event => {
  const field = event.target;
  if (!field.matches("[data-check]")) return;
  if (field.checked) completed.add(field.dataset.check);
  else completed.delete(field.dataset.check);
  saveChecks();
});
main.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.role) {
    activeRole = button.dataset.role;
    updateRole();
  }
  if (button.dataset.filter) {
    filter = button.dataset.filter;
    updateBibliography();
  }
  if (button.dataset.template) downloadActivity(stages.find(stage => stage.id === button.dataset.template));
  if (button.hasAttribute("data-export-role")) downloadRole();
  if (button.id === "irp-download") {
    const headings = [...main.querySelectorAll("details summary")].map(summary => "## " + summary.textContent);
    download("individual-research-plan-outline.md", "# Individual Research Plan\n\n" + headings.join("\n\n\n") + "\n");
  }
});
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="?view="]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const target = new URL(link.href);
  if (location.search !== target.search) history.pushState(null, "", target.search);
  if (link.dataset.concept) updateConcept(target.searchParams.get("sel") || "");
  else render(true);
});
window.addEventListener("popstate", () => render(true));
render();
