"use strict";

const main = document.querySelector("#main");
const sourcesDialog = document.querySelector("#sources-dialog");
const readingSearch = sourcesDialog.querySelector("#reading-search");
const literatureReviewSources = new Set([
  ...concepts.literature.references,
  ...literatureReviewTypes.flatMap(type => type.references)
]);
const storageKey = "lusofona-thesis-planning-checklist-v1";
const completed = new Set(loadChecks());
const roleNotes = {};
const compactTimeline = window.matchMedia("(max-width: 46rem)");
const semesterPhases = [
  { title: "Frame the research problem", first: 1, last: 6 },
  { title: "Design the study and plan the work", first: 7, last: 11 },
  { title: "Review and defend the proposal", first: 12, last: 15 }
];
const timelineWeeks = Array.from({length: 15}, (_, index) => {
  const number = index + 1;
  const week = "Week " + number;
  const stage = stages.find(entry => entry.week === week);
  return {
    id: "week-" + number,
    week,
    stage,
    title: stage ? stage.name : independentWork[week][0],
    timing: stage ? stage.hours : "Independent work"
  };
});
let activeRole = "presenter";
let filter = "All";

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
  if (["timeline", "explore"].includes(view)) return { view, selection };
  const section = view === "goal" ? selection : view;
  return { view: "goal", selection: ["irp", "assessment"].includes(section) ? section : "" };
}
function markNavigation(view) {
  document.querySelectorAll("#view-switch a").forEach(link => {
    const target = new URL(link.href).searchParams.get("view");
    if (target === (view === "activity" ? "timeline" : view)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
function header(title, lead, isHome = false, actions = "", detail = "") {
  return '<header class="hero">' +
    '<h1 class="' + (isHome ? "notes-display-title" : "notes-title") + '">' + title + "</h1>" +
    (detail ? '<p class="notes-subtitle">' + detail + "</p>" : "") +
    (lead ? '<p class="' + (detail ? "lead" : "notes-subtitle") + '">' + lead + "</p>" : "") + actions + "</header>";
}
function timelineCard({id, week, title, timing, stage}) {
  const done = stage?.check.every((_, index) => completed.has(stage.id + ":" + index));
  return `<li class="timeline-week" id="${id}">
    <span class="timeline-week-number">${week}</span>
    <div class="timeline-card${stage ? "" : " independent-week"}">
      <a class="timeline-week-link" href="${routeUrl("timeline", id)}" data-timeline-week="${id}" aria-controls="week-detail">
        <span class="sr-only">${week}. </span><strong>${title}</strong>
        <span class="fine">${timing}${done ? ", Checklist complete" : ""}</span>
      </a>
      ${stage ? "" : `<p class="timeline-task">${independentWork[week][1]}</p>`}
    </div></li>`;
}
function overview() {
  const phases = semesterPhases.map(({title, first, last}) => `<section class="timeline-phase" aria-labelledby="phase-${first}">
    <h2 id="phase-${first}">${title}</h2><p class="fine">Weeks ${first}–${last}</p>
    <ol class="timeline-weeks" role="list" start="${first}">${timelineWeeks.slice(first - 1, last).map(timelineCard).join("")}</ol>
  </section>`).join("");
  return `<section class="schedule" aria-labelledby="route-title"><h1 class="notes-title" id="route-title">Semester timeline</h1>
      <p class="notes-subtitle">30 academic contact hours in ten three-hour blocks</p>
      <div class="timeline-layout"><div>${phases}</div><div id="timeline-preview">
        <aside class="timeline-detail" id="week-detail" aria-labelledby="week-detail-title" aria-live="polite" tabindex="0"></aside>
      </div></div></section>`;
}
function updateTimelineDetails(selection, showPreview = false) {
  const selected = timelineWeeks.find(entry => entry.id === selection) || timelineWeeks[0];
  const {id, week, title, timing, stage} = selected;
  const detail = main.querySelector("#week-detail");
  const destination = main.querySelector(compactTimeline.matches ? "#" + id : "#timeline-preview");
  if (detail.parentElement !== destination) destination.append(detail);
  main.querySelectorAll("[data-timeline-week]").forEach(link => {
    if (link.dataset.timelineWeek === id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  if (stage) {
    detail.innerHTML = `<h2 id="week-detail-title">${title}</h2><p class="fine">${week}, ${timing}</p>
      <p>${stage.lead}</p><p>${navigateLink("activity", "Open the full session", stage.id, "notes-button")}</p>
      <div class="timeline-session-plan">${sessionPlan(stage, "h3")}</div>
      <h3>What you should have</h3><p>${stage.output}</p>
      <h3>Read for this stage</h3>${readingLinks(stage.reading)}`;
  } else {
    const next = timelineWeeks.slice(timelineWeeks.indexOf(selected) + 1).find(entry => entry.stage);
    detail.innerHTML = `<h2 id="week-detail-title">Next session after ${week}</h2>
      <p>${navigateLink("activity", next.week + ", " + next.title, next.stage.id)}</p>`;
  }
  detail.scrollTop = 0;
  if (showPreview && compactTimeline.matches) {
    detail.focus({preventScroll: true});
    detail.scrollIntoView({block: "nearest"});
  }
}
function sessionSections(stage) {
  return [["Before the session", stage.before], ["In the session", stage.during], ["After the session", stage.after]];
}
function sessionPlan(stage, heading) {
  return sessionSections(stage).map(([label, items]) =>
    `<div><${heading} class="activity-heading">${label}</${heading}>${list(items)}</div>`
  ).join("");
}
function readingLinks(ids) {
  return list(readings.filter(reading => ids.includes(reading[0])).map(reading =>
    readingLink(reading) + ' — ' + reading[5]
  ));
}
function readingLink(reading) {
  return '<a href="' + reading[6] + '">' + reading[2] + '</a>';
}
function inlineReadings(ids) {
  return readings.filter(reading => ids.includes(reading[0])).map(readingLink).join(', ');
}
function diagramNode(diagram, node) {
  const [id, label, x, y] = node;
  const position = x == null ? "" : ' style="left:' + x + "%;top:" + y + '%"';
  const foundation = id === "literature" ? " foundation-node" : "";
  return '<a class="notes-button diagram-node' + foundation + '" href="' + routeUrl("explore", diagram + "-" + id) +
    '" data-diagram="' + diagram + '" data-concept="' + id + '" aria-controls="concept-detail" aria-expanded="false"' +
    position + ">" + label + "</a>";
}
function diagramFigure(id) {
  const diagram = researchDiagrams[id];
  const credit = '<figcaption>Adapted from Ellis and Levy (2008), Figure ' + diagram.figure +
    (id === "scope" ? ", which they adapted from Creswell (2005)" : ", with Discussion added for this tutorial") +
    '. <a href="' + readings[0][6] + "#page=" + diagram.page + '">Open the original figure</a>.</figcaption>';
  const diagramNotes = id === "cycle"
    ? 'Goals guide questions that address the research problem. Methods produce results. Discussion interprets those results, and conclusions answer the research questions. Literature informs every part.'
    : 'Narrow the topic into a research problem. State a goal that addresses it and turn that goal into an answerable research question.';
  const drawing = '<svg viewBox="0 0 560 400" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>' +
    '<marker id="cycle-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">' +
    '<path d="M0 0 L6 3 L0 6" fill="none" stroke="currentColor"/></marker></defs>' +
    '<g fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#cycle-arrow)">' +
    '<path d="M270 65 V95"/><path d="M290 95 V65"/>' +
    '<path d="M270 153 V183"/><path d="M290 183 V153"/>' +
    '<path d="M365 130 Q445 152 454 222"/><path d="M450 286 Q439 316 408 325"/>' +
    '<path d="M308 356 H254"/><path d="M156 325 Q112 313 108 287"/>' +
    '<path d="M99 223 Q83 151 195 130"/></g></svg>';
  const diagramContent = id === "cycle"
    ? '<div class="cycle-track">' + drawing + diagram.nodes.slice(0, -1).map(node => diagramNode(id, node)).join("") +
      '</div>' + diagramNode(id, diagram.nodes.at(-1))
    : '<div class="scope-steps"><ol class="scope-flow">' +
      diagram.nodes.map(node => "<li>" + diagramNode(id, node) + "</li>").join("") +
      '</ol><div class="scope-scale"><span>General</span><span class="scope-scale-line" aria-hidden="true"></span>' +
      '<span>Specific</span></div></div>';
  return '<figure class="' + id + '-figure" aria-labelledby="' + id + '-title">' +
    '<h2 id="' + id + '-title">' + diagram.title + '</h2><p class="fine">' + diagramNotes + "</p>" +
    diagramContent + credit + "</figure>";
}
function selectionFor(value) {
  const [diagram, concept] = value.split("-");
  if (Object.hasOwn(researchDiagrams, diagram) && researchDiagrams[diagram].nodes.some(node => node[0] === concept)) {
    return diagram + "-" + concept;
  }
  return "";
}
function literatureReviewGuide() {
  return '<h3>Read about searching and reviewing the literature</h3>' + readingLinks(concepts.literature.references) +
    '<h3>Types of literature review</h3>' +
    '<p>Use this list when planning a fuller review. The examples share one topic, error recovery in online public-service forms, to show how the review changes with its purpose.</p>' +
    '<ol class="literature-review-types">' + literatureReviewTypes.map(({name, purpose, example, references}) => {
      return '<li><h4>' + name + '</h4><p>' + purpose + '</p><p><strong>Example.</strong> ' + example +
        '</p><p class="fine">Read ' + inlineReadings(references) + '</p></li>';
    }).join("") + '</ol>';
}
function guideSections(concept) {
  return (concept.sections || []).map(([title, items]) => '<h3>' + title + '</h3>' + list(items)).join("");
}
function workedProblemExamples(examples) {
  return '<h3>Worked examples</h3>' +
    '<p>These hypothetical problem statements draw on Ellis and Levy’s framework. Each note explains what the paragraph establishes and what evidence you would need to make the case in an IRP.</p>' +
    '<ol class="concept-examples">' + examples.map(({name, blocks}) =>
      '<li><h4>' + name + '</h4>' + blocks.map(([criterion, statement, note]) =>
        '<p>' + statement + '</p><p class="fine"><strong>' + criterion + '.</strong> ' + note + '</p>'
      ).join("") + '</li>'
    ).join("") + '</ol>';
}
function conceptGuide(concept) {
  const examples = concept.examples ? '<h3>' + (concept.examplesHeading || 'Worked examples') +
    '</h3><ol class="concept-examples">' + concept.examples.map(([name, statement, annotation, references]) =>
      '<li><h4>' + name + '</h4><p>' + statement + '</p><p class="fine">' + annotation + '</p>' +
      (references ? '<p class="fine">Read ' + inlineReadings(references) + '</p>' : '') + '</li>'
    ).join("") + '</ol>' : '';
  const guidelines = concept.guidelines ? '<h3>Guidelines</h3>' + list(concept.guidelines) : '';
  const problems = concept.workedExamples ? workedProblemExamples(concept.workedExamples) : '';
  return guidelines + guideSections(concept) + examples + problems + '<h3>References</h3>' + readingLinks(concept.references);
}
function updateConcept(value, moveToDetail = false) {
  const [, id] = selectionFor(value).split("-");
  main.querySelectorAll("[data-concept]").forEach(link => {
    link.setAttribute("aria-expanded", String(link.dataset.concept === id));
  });
  const detail = main.querySelector("#concept-detail");
  detail.hidden = !id;
  if (!id) {
    detail.innerHTML = "";
    return;
  }
  const concept = concepts[id];
  const stage = stages.find(entry => entry.id === concept.stage);
  detail.innerHTML = '<div class="concept-heading"><h2 id="concept-title" tabindex="-1">' + concept.label + '</h2>' +
    '<button class="notes-button" type="button" id="close-concept">Close</button></div><p>' + concept.purpose + '</p>' +
    (id === "literature" ? guideSections(concept) + literatureReviewGuide() : conceptGuide(concept)) +
    '<p><strong>For your IRP.</strong> ' + concept.prompt + '</p><div class="actions">' +
    navigateLink("activity", "Open " + stage.name + " (" + stage.week + ")", stage.id) + "</div>";
  if (moveToDetail) {
    detail.querySelector("h2").focus({preventScroll: true});
    detail.scrollIntoView({block: "start"});
  }
}
function explore() {
  return header("Explore the research framework", "Select a concept to open its guide for the Individual Research Plan") +
    '<section class="framework" aria-label="Problem-based research diagrams"><div class="framework-grid">' +
    diagramFigure("scope") + diagramFigure("cycle") +
    '</div><section id="concept-detail" class="concept-detail" aria-labelledby="concept-title" hidden></section></section>';
}
function activity(stage) {
  const next = stages[stages.indexOf(stage) + 1];
  const content =
    '<div class="activity-grid">' + sessionPlan(stage, "h2") +
    '<div class="deliverable"><h2 class="activity-heading">What you should have</h2><p>' + stage.output + "</p></div></div>" +
    (stage.id === "peer" ? peerWorkspace() : "") +
    '<fieldset class="checks"><legend>Before you move on</legend>' + stage.check.map((item, index) => {
      const key = stage.id + ":" + index;
      return '<label><input type="checkbox" data-check="' + key + '"' +
        (completed.has(key) ? " checked" : "") + "><span>" + item + "</span></label>";
    }).join("") + '</fieldset><div class="actions"><button type="button" class="notes-button" data-template="' + stage.id +
    '">Download activity template</button>' +
    (next ? navigateLink("activity", "Next activity: " + next.name, next.id) : navigateLink("goal", "Review the IRP structure", "irp")) +
    "</div>" +
    (stage.diagram ? '<p>' + navigateLink("explore", stage.diagram === "cycle" ? "Explore the problem-based research cycle" :
      "Explore the path from topic to research question", stage.diagram === "cycle" ? "cycle-methods" : "scope-problem") + "</p>" : "") +
    '<section class="support-section"><h2>Read for this stage</h2>' + readingLinks(stage.reading) + "</section>";
  return header(stage.name, stage.lead, false, "", stage.week + ", " + stage.hours) +
    '<div class="notes-split"><div>' + content + '</div><aside class="notes-sidebar"><h2>Activities</h2>' +
    '<nav aria-label="Course activities" class="activity-nav">' + stages.map(item =>
      '<a href="' + routeUrl("activity", item.id) + '"' + (item.id === stage.id ? ' aria-current="page"' : '') + ">" +
      item.week + ", " + item.name + "</a>"
    ).join("") + '</nav><p>' + navigateLink("timeline", "Full timeline", timelineWeeks.find(entry => entry.stage === stage).id) + "</p></aside></div>";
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
function updateBibliography() {
  const results = sourcesDialog.querySelector("#reading-results");
  const query = readingSearch.value.trim().toLowerCase();
  const items = readings.filter(([id, category, author, title, , note]) => {
    const matchesFilter = filter === "Literature reviews" ? literatureReviewSources.has(id) : filter === "All" || category === filter;
    return matchesFilter && [author, title, note].join(" ").toLowerCase().includes(query);
  });
  items.sort((a, b) => citationDetails[a[0]][0].localeCompare(citationDetails[b[0]][0], "en"));
  sourcesDialog.querySelector("#reading-count").textContent = items.length + (items.length === 1 ? " reading" : " readings");
  sourcesDialog.querySelectorAll("[data-filter]").forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
  results.innerHTML = items.length ? '<ul class="reference-list" role="list">' +
    items.map(([id, , , , url, use, fullText]) => {
      const [authors, year, title, journal, volume, issue, pages, publisher] = citationDetails[id];
      const punctuation = title.endsWith("?") ? "" : ".";
      const publication = publisher ? "In <em>" + journal + "</em> (pp. " + pages + "). " + publisher :
        "<em>" + journal + ", " + volume + "</em>" + (issue ? "(" + issue + ")" : "") + ", " + pages;
      return '<li><p>' + authors.replaceAll("&", "&amp;") + " (" + year + "). " + title + punctuation +
        ' ' + publication + '. ' + url + '</p><p class="reading-use">' + use +
        ' <a href="' + fullText + '">Full text</a>.</p></li>';
    }).join("") + "</ul>" : "<p>No readings match your search.</p>";
}
function goal() {
  const phases = [
    ["Start with your proposal and MII work", "Revisit the preliminary proposal from your application and the methodological framework you developed in Research and Innovation Methodologies (MII). Use them to prepare your initial pitch."],
    ["Develop a feasible research plan", "Work independently in consultation with your supervisors. Use the contact sessions to get feedback on the research problem and contribution, the evidence needed to answer your questions, and the feasibility of the work and publication plans."],
    ["Review and revise", "Share your complete IRP with three peers. One presents it as if it were their own, and two assess it independently against shared criteria. Use their feedback to revise the plan."],
    ["Present and defend", "Present the revised IRP at the final seminar. Explain your scientific and methodological choices and discuss the plan’s limitations with the Scientific Committee."]
  ];
  return header("Thesis planning", "Develop your Individual Research Plan (IRP) from the first pitch to the Scientific Committee seminar", true,
    '<div class="actions">' + navigateLink("goal", "IRP structure", "irp") + navigateLink("goal", "Assessment", "assessment") + "</div>") +
    '<div class="goal-content"><section class="goal-section" aria-labelledby="goal-process-title">' +
    '<h2 id="goal-process-title">How the course works</h2><ol class="goal-process">' +
    phases.map(([title, detail]) => '<li><h3>' + title + '</h3><p>' + detail + '</p></li>').join("") +
    '</ol><p>' + navigateLink("timeline", "Open the semester timeline", "", "notes-button") + '</p></section>' +
    irp() + assessment() + '</div>';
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
  return '<section class="goal-section" id="goal-irp" aria-labelledby="goal-irp-title">' +
    '<h2 id="goal-irp-title" tabindex="-1">IRP structure</h2>' +
    '<p>Use these sections to assemble the draft shared in Week 12 and the version discussed with the Scientific Committee.</p>' +
    '<div class="actions"><button type="button" class="notes-button" id="irp-download">Download IRP outline</button></div>' +
    sections.map(([title, detail], index) => "<details" + (index === 0 ? " open" : "") + "><summary>" + title +
      "</summary><p>" + detail + "</p></details>").join("") +
    '<p class="fine">Based on the Doctoral Programme in Informatics regulations, Annex II, section 3.</p>' +
    '<p>' + navigateLink("explore", "Explore the research framework") + '</p></section>';
}
function assessment() {
  const rows = [
    ["Initial pitch", "5%", "Clarity of the research intentions and their connection to the application proposal and MII work."],
    ["Problem and contribution", "5%", "Justification of the research problem and clarity of the research questions and intended contribution."],
    ["Method and evidence", "5%", "Justification of the methodology and suitability of the planned evidence for answering the research questions."],
    ["Feasibility and work plan", "5%", "Feasibility of the work plan, timeline and proposed publications."],
    ["Peer review work", "15%", "5% for accurately and clearly presenting a peer’s proposal as your own. Each independent review is worth 5%, based on how it applies the shared criteria, supports its judgements and offers actionable suggestions."],
    ["Written IRP", "40%", "Justification of the problem and contribution, coherence between questions, methodology and evidence, feasibility of the work and publication plans, and quality of revisions in light of feedback."],
    ["Final seminar presentation", "10%", "Clarity, structure and ability to summarise the problem, contribution and research design."],
    ["Discussion with the Scientific Committee", "15%", "Ability to answer questions, justify scientific and methodological choices, and discuss limitations and their implications for the plan."]
  ];
  return '<section class="goal-section" id="goal-assessment" aria-labelledby="goal-assessment-title">' +
    '<h2 id="goal-assessment-title" tabindex="-1">Assessment</h2>' +
    '<p>Assessment is individual. The weights below are proposed in the course specification.</p>' +
    '<div class="notes-scroll"><table class="notes-table"><thead><tr><th scope="col">Component</th><th scope="col">Weight</th><th scope="col">Criteria</th></tr></thead><tbody>' +
    rows.map(([name, weight, criteria]) => '<tr><th scope="row">' + name + "</th><td>" + weight + "</td><td>" +
      criteria + "</td></tr>").join("") +
    '</tbody><tfoot><tr><th scope="row">Total</th><td>100%</td><td></td></tr></tfoot></table></div></section>';
}
function render(focus = false) {
  const { view, selection, stage } = readRoute();
  const pages = { goal, timeline: overview, explore };
  markNavigation(view);
  main.innerHTML = stage ? activity(stage) : pages[view](selection);
  if (view === "timeline") updateTimelineDetails(selection);
  if (stage?.id === "peer") updateRole();
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({preventScroll: true});
  }
  if (view === "timeline" && selection) {
    main.querySelector('[data-timeline-week][aria-current="true"]').scrollIntoView({block: "nearest"});
  }
  if (view === "explore") updateConcept(selection, Boolean(selection));
  if (view === "goal" && selection) {
    const section = main.querySelector("#goal-" + selection);
    if (focus) section.querySelector("h2").focus({preventScroll: true});
    section.scrollIntoView({block: "start"});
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
  const sections = sessionSections(stage).map(([label, items]) =>
    "## " + label + "\n\n" + items.map(item => "- [ ] " + item).join("\n")
  ).join("\n\n");
  download(stage.id + "-activity.md", "# " + stage.name + "\n\n" + stage.week + "\n\n" + sections + "\n\n## Notes\n");
}
function downloadRole() {
  const role = roles[activeRole];
  const notes = roleNotes[activeRole] || [];
  const content = role.fields.map(([label, hint], index) => "## " + label + "\n\n" +
    (notes[index]?.trim() || "> " + hint) + "\n").join("\n");
  download(activeRole + "-peer-review.md", "# " + role.title + "\n\n" + content);
}
const sourcesButton = document.querySelector("#sources-open");
sourcesButton.addEventListener("click", () => sourcesDialog.showModal());
sourcesDialog.addEventListener("close", () => sourcesButton.focus({preventScroll: true}));
readingSearch.addEventListener("input", updateBibliography);
sourcesDialog.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    updateBibliography();
  });
});
main.addEventListener("input", ({target: field}) => {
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
  if (button.dataset.template) downloadActivity(stages.find(stage => stage.id === button.dataset.template));
  if (button.hasAttribute("data-export-role")) downloadRole();
  if (button.id === "close-concept") {
    const selection = selectionFor(readRoute().selection);
    const opener = main.querySelector('[href="' + routeUrl("explore", selection) + '"][data-concept]');
    history.pushState(null, "", routeUrl("explore"));
    updateConcept("");
    opener?.focus();
  }
  if (button.id === "irp-download") {
    const headings = [...main.querySelectorAll("#goal-irp details summary")].map(summary => "## " + summary.textContent);
    download("individual-research-plan-outline.md", "# Individual Research Plan\n\n" + headings.join("\n\n\n") + "\n");
  }
});
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="?view="]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const target = new URL(link.href);
  if (link.dataset.concept) {
    const open = link.getAttribute("aria-expanded") === "true";
    history.pushState(null, "", open ? routeUrl("explore") : target.search);
    updateConcept(open ? "" : target.searchParams.get("sel"), !open);
    return;
  }
  if (location.search !== target.search) history.pushState(null, "", target.search);
  if (link.dataset.timelineWeek) updateTimelineDetails(link.dataset.timelineWeek, true);
  else render(true);
});
window.addEventListener("popstate", () => {
  const {view, selection} = readRoute();
  if (view === "timeline" && main.querySelector("#week-detail")) updateTimelineDetails(selection);
  else render(true);
});
compactTimeline.addEventListener("change", () => {
  if (main.querySelector("#week-detail")) updateTimelineDetails(readRoute().selection);
});
render();
updateBibliography();
if (new URLSearchParams(location.search).get("view") === "sources") sourcesDialog.showModal();
