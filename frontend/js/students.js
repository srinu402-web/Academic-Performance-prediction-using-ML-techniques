window.PAGES = window.PAGES || {};
PAGES.students = async function () {
  const { API, SUBJECTS, esc } = window.TEC, $ = id => document.getElementById(id);
  let all = [], sortK = "name", sortDir = 1, shown = 30;
  document.querySelector(".table-wrap").insertAdjacentHTML("afterend", '<div class="more"><button class="btn" id="more" type="button"></button></div>');
  $("btnImport").insertAdjacentHTML("afterbegin", UI.icon("up")); $("btnExport").insertAdjacentHTML("afterbegin", UI.icon("down"));
  $("btnAdd").insertAdjacentHTML("afterbegin", UI.icon("plus")); document.querySelector(".search").insertAdjacentHTML("afterbegin", UI.icon("search"));

  async function load() {
    try { all = await API.students(); } catch (e) { UI.toast("Could not load students: " + e.message, true); }
    const cur = $("fSec").value; $("fSec").innerHTML = '<option value="">All sections</option>' + [...new Set(all.map(s => s.section))].sort().map(x => `<option>${esc(x)}</option>`).join(""); $("fSec").value = cur;
    render();
  }
  function filtered() {
    const q = $("q").value.toLowerCase().trim(), sec = $("fSec").value, cat = $("fCat").value, risk = $("fRisk").checked;
    return all.filter(s => (!q || s.name.toLowerCase().includes(q) || s.regd.toLowerCase().includes(q)) && (!sec || s.section === sec) && (!cat || s.category === cat) && (!risk || s.risk))
      .sort((a, b) => (typeof a[sortK] === "string" ? a[sortK].localeCompare(b[sortK]) : a[sortK] - b[sortK]) * sortDir);
  }
  function render() {
    const full = filtered(), d = full.slice(0, shown); $("count").textContent = `${full.length} of ${all.length} students`;
    $("more").parentNode.classList.toggle("hidden", full.length <= shown); $("more").textContent = `Show more (${full.length - shown} remaining)`;
    $("body").innerHTML = d.length ? d.map(s => `<tr data-id="${s.id}" style="cursor:pointer"><td>${UI.who(s)}</td><td>${esc(s.section)}</td><td style="min-width:130px">${UI.meter(s.attendance)}</td><td>${Math.round(s.prev)}%</td><td>${Math.round(s.assignment)}%</td><td>${UI.badge(s.category)}</td><td>${UI.riskBadge(s)}</td></tr>`).join("")
      : `<tr><td colspan="7" class="empty">No students match your filters.</td></tr>`;
  }
  ["q", "fSec", "fCat", "fRisk"].forEach(id => $(id).addEventListener("input", () => { shown = 30; render(); }));
  $("more").onclick = () => { shown += 30; render(); };
  document.querySelectorAll("th.sortable").forEach(th => th.onclick = () => { const k = th.dataset.k; sortDir = sortK === k ? -sortDir : 1; sortK = k; render(); });
  $("body").onclick = e => { const tr = e.target.closest("tr[data-id]"); if (tr) profile(all.find(s => s.id == tr.dataset.id)); };

  function profile(s) {
    UI.modal(s.name, `
      <div class="who" style="margin-bottom:16px">${UI.badge(s.category)} ${UI.riskBadge(s)}<span class="muted small">${esc(s.regd)} · ${esc(s.branch)}-${esc(s.section)} · Year ${esc(s.year)}</span></div>
      <div class="row r3" style="margin-bottom:18px">
        <div><div class="muted small">Attendance</div>${UI.meter(s.attendance)}</div><div><div class="muted small">Previous marks</div>${UI.meter(s.prev)}</div><div><div class="muted small">Assignments</div>${UI.meter(s.assignment)}</div></div>
      <h3 style="font-size:14px;margin-bottom:8px">Subject marks</h3>
      ${SUBJECTS.map(k => `<div class="subrow"><span class="small">${k}</span>${UI.meter(s.subjects[k] ?? 0)}</div>`).join("")}
      ${s.risk ? `<div class="alert red" style="margin-top:16px"><div><b>Why flagged:</b> ${s.reasons.map(esc).join(" · ")}</div></div>` : `<div class="alert green" style="margin-top:16px">On track — no risk factors detected.</div>`}`,
      `<a class="btn" href="#learning?id=${s.id}">Learning plan</a><a class="btn primary" href="#career?id=${s.id}">Career guidance</a>`);
  }

  /* ----- add student ----- */
  $("btnAdd").onclick = () => {
    const m = UI.modal("Add student", `<form id="addF">
      <div class="row"><div class="field"><label class="f">Full name *</label><input class="input" name="name" required></div><div class="field"><label class="f">Reg. number *</label><input class="input" name="regd" required placeholder="23NE1A04xx"></div></div>
      <div class="row r3"><div class="field"><label class="f">Section</label><select class="input" name="section"><option>A</option><option>B</option><option>C</option></select></div>
        <div class="field"><label class="f">Branch</label><input class="input" name="branch" value="ECE"></div><div class="field"><label class="f">Year</label><input class="input" name="year" value="IV"></div></div>
      <div class="row r3"><div class="field"><label class="f">Attendance % *</label><input class="input" type="number" min="0" max="100" name="attendance" required></div>
        <div class="field"><label class="f">Previous marks % *</label><input class="input" type="number" min="0" max="100" name="prev" required></div>
        <div class="field"><label class="f">Assignment % *</label><input class="input" type="number" min="0" max="100" name="assignment" required></div></div>
      <h3 style="font-size:13.5px;margin:6px 0 8px">Subject marks (optional — enables learning &amp; career guidance)</h3>
      <div class="row r3">${SUBJECTS.map((k, i) => `<div class="field"><label class="f">${k}</label><input class="input" type="number" min="0" max="100" name="sub${i}"></div>`).join("")}</div>
    </form>`, `<button class="btn" type="button" id="cx">Cancel</button><button class="btn primary" type="button" id="sv">Save student</button>`);
    m.querySelector("#cx").onclick = m.close;
    m.querySelector("#sv").onclick = async () => {
      const f = m.querySelector("#addF"); if (!f.reportValidity()) return;
      const v = Object.fromEntries(new FormData(f)), subjects = {};
      SUBJECTS.forEach((k, i) => { if (v["sub" + i] !== "") subjects[k] = +v["sub" + i]; });
      try { await API.addStudent({ name: v.name.trim(), regd: v.regd.trim(), section: v.section, branch: v.branch, year: v.year, attendance: +v.attendance, prev: +v.prev, assignment: +v.assignment, subjects });
        m.close(); UI.toast("Student added"); load(); } catch (e) { UI.toast(e.message, true); }
    };
  };

  /* ----- CSV import / export ----- */
  const HEAD = ["regd", "name", "section", "attendance", "prev", "assignment", ...SUBJECTS];
  $("btnExport").onclick = () => {
    const rows = [["regd", "name", "section", "attendance", "prev_marks", "assignment", ...SUBJECTS, "predicted_category", "at_risk"]];
    filtered().forEach(s => rows.push([s.regd, s.name, s.section, s.attendance, s.prev, s.assignment, ...SUBJECTS.map(k => s.subjects[k] ?? ""), s.category, s.risk ? "Yes" : "No"]));
    UI.download("students.csv", rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")); UI.toast("Exported " + (rows.length - 1) + " students");
  };
  function parseCSV(t) {
    const rows = []; let r = [], c = "", q = false;
    for (let i = 0; i < t.length; i++) { const ch = t[i];
      if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { r.push(c); c = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; r.push(c); c = ""; if (r.some(x => x.trim())) rows.push(r); r = []; } else c += ch; }
    r.push(c); if (r.some(x => x.trim())) rows.push(r); return rows;
  }
  $("btnImport").onclick = () => {
    const m = UI.modal("Import students from CSV", `
      <label class="drop" id="drop" style="display:block"><input type="file" id="file" accept=".csv" hidden><b>Click to choose a CSV file</b><br><span class="small">or drag &amp; drop here</span></label>
      <p class="hint" style="margin-top:12px">Required columns: <code>regd, name, section, attendance, prev, assignment</code>. Optional: ${SUBJECTS.map(s => `<code>${s}</code>`).join(", ")}.</p>
      <button class="btn sm" id="tpl" style="margin-top:10px" type="button">Download template</button>`);
    m.querySelector("#tpl").onclick = () => UI.download("student_template.csv", HEAD.join(",") + "\n23NE1A0499,Sample Student,A,82,71,78,70,68,72,65,74,69");
    const file = m.querySelector("#file"), drop = m.querySelector("#drop");
    const handle = async f => {
      if (!f) return; const rows = parseCSV(await f.text()), h = rows.shift().map(x => x.trim().toLowerCase());
      const idx = k => h.indexOf(k.toLowerCase()); const need = ["regd", "name", "section", "attendance", "prev", "assignment"].filter(k => idx(k) < 0);
      if (need.length) return UI.toast("Missing columns: " + need.join(", "), true);
      const list = rows.map(r => { const subjects = {}; SUBJECTS.forEach(k => { const v = r[idx(k)]; if (idx(k) >= 0 && v !== "" && v != null && !isNaN(v)) subjects[k] = +v; });
        return { regd: r[idx("regd")].trim(), name: r[idx("name")].trim(), section: r[idx("section")].trim() || "A", branch: "ECE", year: "IV", attendance: +r[idx("attendance")], prev: +r[idx("prev")], assignment: +r[idx("assignment")], subjects }; })
        .filter(s => s.name && s.regd && [s.attendance, s.prev, s.assignment].every(v => !isNaN(v)));
      if (!list.length) return UI.toast("No valid rows found in the file", true);
      try { const n = await API.addMany(list); m.close(); UI.toast(`Imported ${n} students`); load(); } catch (e) { UI.toast(e.message, true); }
    };
    file.onchange = () => handle(file.files[0]);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add("over"); }; drop.ondragleave = () => drop.classList.remove("over");
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove("over"); handle(e.dataTransfer.files[0]); };
    drop.onclick = e => { if (e.target !== file) { e.preventDefault(); file.click(); } };
  };

  load();
};
