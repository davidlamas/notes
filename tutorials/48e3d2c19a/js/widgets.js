(function (dsi) {
  "use strict";
  const { $, state, escape } = dsi;
  const notebook = new Map();
  const timers = new Map();
  let activeTimer = null;

  function timerMarkup(session) {
    if (session.num > 8) return "";
    const timer = timers.get(session.id);
    return `<section class="timer" aria-label="Activity timer">
      <label for="timer-part">Activity timer</label>
      <select id="timer-part">${session.agenda.map(([minutes, heading], index) =>
        `<option value="${index}" ${timer?.part === index ? "selected" : ""}>${escape(heading)} (${minutes} min)</option>`).join("")}</select>
      <output class="clock" id="timer-clock" aria-label="Time remaining"></output>
      <span class="choices">
        <button type="button" class="notes-button" data-timer="toggle" id="timer-toggle">Start</button>
        <button type="button" class="notes-button" data-timer="reset">Reset</button>
      </span>
      <span id="timer-state" class="sub" role="status"></span>
    </section>`;
  }

  function timerState(session) {
    if (!timers.has(session.id)) timers.set(session.id, {part:0, remaining:session.agenda[0][0]*60, deadline:null, started:false});
    return timers.get(session.id);
  }

  function syncTimer() {
    if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
    if (state.view !== "session" || state.session.num > 8) return;
    updateTimer();
    activeTimer = setInterval(updateTimer, 250);
  }

  function updateTimer() {
    const display = $("#timer-clock");
    if (!display || state.view !== "session") return;
    const t = timerState(state.session);
    const remaining = t.deadline ? Math.max(0, Math.ceil((t.deadline - Date.now()) / 1000)) : t.remaining;
    if (t.deadline && !remaining) {
      t.deadline = null;
      t.remaining = 0;
      $("#timer-state").textContent = "Time is up.";
    }
    const label = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
    if (display.value !== label) display.value = label;
    const button = $("#timer-toggle");
    const action = t.deadline ? "Pause" : !remaining ? "Restart" : t.started ? "Resume" : "Start";
    if (button.textContent !== action) button.textContent = action;
  }

  function resetTimer(part) {
    const t = timerState(state.session);
    t.part = part;
    t.remaining = state.session.agenda[part][0]*60;
    t.deadline = null;
    t.started = false;
    $("#timer-state").textContent = "";
    updateTimer();
  }

  function worksheetState(session) {
    if (!notebook.has(session.id)) {
      const fieldCount = session.lab.tool.fields?.length ?? 0;
      notebook.set(session.id, { fields: Array(fieldCount).fill(""), rows: [], scope: "horizontal", fidelity: "low", question: "" });
    }
    return notebook.get(session.id);
  }

  const prototypes = {
    "horizontal-low": ["Broad, low fidelity","Paper or sketched views cover several activities. They show how users reach the right area while simulating only the essentials of each activity.","Sketch search, availability, collection and returns to see where students expect to find an item."],
    "vertical-low": ["Deep, low fidelity","A rough prototype simulates one task in detail, including important decisions, feedback and recovery.","Use paper states to simulate reserving a charger, finding that it is unavailable and choosing an alternative."],
    "horizontal-high": ["Broad, high fidelity","Several areas look and feel close to the intended interface, with only enough behaviour in each to test orientation or navigation.","Create realistic links between search, item details, loans and returns. Connect only the main transitions."],
    "vertical-high": ["Deep, high fidelity","One selected task behaves realistically from start to finish, including relevant conditions and recovery.","Build the reservation flow in Figma through pick-up confirmation, including stock becoming unavailable and an alternative route."]
  };

  function worksheetOutput(session, data, preview = false) {
    const tool = session.lab.tool;
    if (tool.kind === "prototype") {
      const choice = prototypes[`${data.scope}-${data.fidelity}`];
      return `${choice[0]}\nDesign question: ${data.question.trim() || "[Enter your design question]"}\nApproach: ${choice[1]}`;
    }
    if (tool.kind === "log") {
      if (!data.rows.length) return preview ? "Add a row to start the log." : "";
      return data.rows.map((row, i) => `Entry ${i + 1}\n${tool.fields.map(([label], j) => `${label}: ${row[j] || "—"}`).join("\n")}`).join("\n\n");
    }
    const values = tool.fields.map(([label], i) => data.fields[i].trim() || (preview ? `[${label.toLowerCase()}]` : "—"));
    return tool.format
      ? tool.format.replace(/\{(\d+)\}/g, (_, i) => values[Number(i)])
      : tool.fields.map(([label], i) => `${label}: ${values[i]}`).join("\n");
  }

  function worksheet(session) {
    const tool = session.lab.tool;
    const data = worksheetState(session);
    const common = `<div class="choices">
      <button class="notes-button" type="button" data-worksheet-action="copy">Copy ${tool.kind === "log" ? "log" : "worksheet"}</button>
      <button class="notes-button" type="button" data-worksheet-action="download">Download text</button>
    </div><p class="sub" id="worksheet-status" role="status"></p>`;
    let fields = "";
    if (tool.kind === "prototype") {
      fields = `<div class="choices" aria-label="Scope and fidelity">
          ${Object.entries(prototypes).map(([key,[title]]) => {
            const [scope,fidelity] = key.split("-");
            return `<button type="button" class="choice" data-prototype="${key}" aria-pressed="${data.scope === scope && data.fidelity === fidelity}">${escape(title)}</button>`;
          }).join("")}
        </div>
        <p id="prototype-note"></p>
        <p class="hint" id="prototype-example"></p>
        <div class="field"><label for="worksheet-question">Your design question</label>
        <input type="text" id="worksheet-question" data-worksheet-question value="${escape(data.question)}" placeholder="What are we trying to learn?" maxlength="1000"></div>`;
    } else {
      fields = `<div >${tool.fields.map(([label, hint], i) => `
        <div class="field"><label for="worksheet-field-${i}">${escape(label)}</label>
        <input type="text" id="worksheet-field-${i}" data-worksheet-field="${i}" value="${escape(data.fields[i])}" placeholder="${escape(hint)}" maxlength="1000"></div>`).join("")}</div>`;
      if (tool.kind === "log") {
        fields += `<button class="notes-button secondary-button" data-worksheet-action="add" type="button">Add entry</button><div id="worksheet-rows"></div>`;
      }
    }
    return `<section class="widget" id="worksheet" aria-labelledby="worksheet-title">
      <h4 id="worksheet-title">${escape(tool.title)}</h4><p>${escape(tool.intro)}</p>
      ${fields}
      <p id="worksheet-output-label"><strong>${tool.kind === "log" ? "Combined log" : "Your draft"}</strong></p>
      <div id="worksheet-output" class="out" tabindex="0" aria-labelledby="worksheet-output-label" aria-describedby="worksheet-privacy"></div>
      ${common}<p id="worksheet-privacy" class="hint">Copy or download your work before reloading. Use participant codes and remove identifying details.</p>
    </section>`;
  }

  function refreshWorksheet(refreshRows = true) {
    const output = $("#worksheet-output");
    const { session } = state;
    if (!output || !session.lab.tool) return;
    const data = worksheetState(session);
    const tool = session.lab.tool;
    output.replaceChildren(...worksheetOutput(session, data, true).split("\n").map((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      return p;
    }));
    if (tool.kind === "log" && refreshRows) {
      $("#worksheet-rows").innerHTML = data.rows.length ? `<ol >${data.rows.map((row, i) =>
        `<li><div><strong>Entry ${i + 1}</strong><p>${escape(row.find(Boolean))}</p></div>
        <button type="button" class="notes-button" data-remove-entry="${i}" aria-label="Remove entry ${i + 1}">Remove</button></li>`).join("")}</ol>` : "";
    }
    if (tool.kind === "prototype") {
      const key = `${data.scope}-${data.fidelity}`;
      $("#prototype-note").textContent = prototypes[key][1];
      $("#prototype-example").textContent = prototypes[key][2];
      document.querySelectorAll("[data-prototype]").forEach((button) =>
        button.setAttribute("aria-pressed", String(button.dataset.prototype === key)));
    }
  }

  document.addEventListener("input", (event) => {
    const field = event.target;
    if (state.view !== "session" || !state.session.lab.tool) return;
    if (field.matches("[data-worksheet-field]")) {
      worksheetState(state.session).fields[Number(field.dataset.worksheetField)] = field.value;
      refreshWorksheet(false);
    }
    if (field.matches("[data-worksheet-question]")) {
      worksheetState(state.session).question = field.value;
      refreshWorksheet(false);
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.id === "timer-part" && state.view === "session") resetTimer(Number(event.target.value));
  });

  document.addEventListener("click", async (event) => {
    const choice = event.target.closest("button[data-prototype]");
    if (choice) {
      const [scope, fidelity] = choice.dataset.prototype.split("-");
      const draft = worksheetState(state.session);
      Object.assign(draft, {scope, fidelity});
      refreshWorksheet();
      return;
    }
    const timer = event.target.closest("button[data-timer]");
    if (timer) {
      const t = timerState(state.session);
      if (timer.dataset.timer === "reset") { resetTimer(t.part); return; }
      if (t.deadline) {
        t.remaining = Math.max(0, Math.ceil((t.deadline - Date.now()) / 1000));
        t.deadline = null;
        $("#timer-state").textContent = "Paused.";
      } else {
        if (!t.remaining) t.remaining = state.session.agenda[t.part][0]*60;
        t.deadline = Date.now() + t.remaining*1000;
        t.started = true;
        $("#timer-state").textContent = "Running.";
      }
      updateTimer();
      return;
    }
    const button = event.target.closest("button[data-worksheet-action], button[data-remove-entry]");
    if (!button) return;
    const session = state.session;
    const data = worksheetState(session);
    const tool = session.lab.tool;
    const status = $("#worksheet-status");
    if (button.hasAttribute("data-remove-entry")) {
      data.rows.splice(Number(button.dataset.removeEntry), 1);
      refreshWorksheet();
      status.textContent = "Entry removed.";
      $('[data-worksheet-action="add"]')?.focus();
      return;
    }
    if (button.dataset.worksheetAction === "add") {
      const row = data.fields.map((field) => field.trim());
      if (!row.some(Boolean)) { status.textContent = "Enter an observation or decision first."; return; }
      data.rows.push(row);
      data.fields.fill("");
      document.querySelectorAll("[data-worksheet-field]").forEach((field) => { field.value = ""; });
      refreshWorksheet();
      status.textContent = `Entry ${data.rows.length} added.`;
      $("#worksheet-field-0")?.focus();
      return;
    }
    const text = worksheetOutput(session, data);
    if (!text) { status.textContent = "Add an entry first."; return; }
    if (button.dataset.worksheetAction === "copy") {
      try {
        await navigator.clipboard.writeText(`${tool.title}\n\n${text}`);
        status.textContent = "Copied.";
      } catch {
        const output = $("#worksheet-output");
        output.focus();
        const range = document.createRange();
        range.selectNodeContents(output);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Text selected. Copy it using your keyboard.";
      }
      return;
    }
    const url = URL.createObjectURL(new Blob([`${tool.title}\n\n${text}\n`], {type:"text/plain;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = `dsi-${session.id}-worksheet.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });


  dsi.widgets = { timerMarkup, syncTimer, worksheet, refreshWorksheet };
})(window.DSI);
