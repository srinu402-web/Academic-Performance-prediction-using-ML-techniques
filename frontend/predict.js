window.PAGES = window.PAGES || {};
PAGES.predict = async function () {
  const { API, CATS, CAT_COLORS, SUBJECTS, esc } = window.TEC, $ = id => document.getElementById(id);
  let students = []; try { students = await API.students(); } catch (e) {}
  $("pick").insertAdjacentHTML("beforeend", UI.pickerOptions(students));
  $("subs").innerHTML = SUBJECTS.map((k, i) => `<div class="field" style="margin:0"><label class="f">${k}</label><input class="input" type="number" min="0" max="100" id="s${i}"></div>`).join("");
  const sliders = { attendance: "vA", prev: "vP", assignment: "vS" };
  Object.entries(sliders).forEach(([id, out]) => $(id).oninput = () => ($(out).textContent = $(id).value));

  $("pick").onchange = () => {
    const s = students.find(x => x.id == $("pick").value); if (!s) return;
    $("name").value = s.name; $("regd").value = s.regd;
    Object.entries(sliders).forEach(([id, out]) => { $(id).value = s[id]; $(out).textContent = Math.round(s[id]); });
    SUBJECTS.forEach((k, i) => ($("s" + i).value = s.subjects[k] ?? ""));
  };

  function advice(r) {
    const a = [];
    if (r.attendance < 75) a.push("Attendance is below the 75% requirement — arrange counselling and inform parents.");
    if (r.assignment < 60) a.push("Assignment completion is weak — set weekly submission targets and mentor follow-up.");
    if (r.prev < 50) a.push("Previous marks are low — schedule remedial classes on fundamentals.");
    if (r.weak.length) a.push("Focus subjects: " + r.weak.join(", ") + ".");
    if (!a.length) a.push(r.category === "Excellent" ? "Encourage advanced projects, certifications and GATE / placement preparation." : "Keep up the current pattern; small gains in assignments will lift the category.");
    return a;
  }

  $("form").addEventListener("submit", async e => {
    e.preventDefault(); $("go").disabled = true; $("go").textContent = "Analysing…";
    const input = { name: $("name").value.trim(), regd: $("regd").value.trim(), attendance: +$("attendance").value, prev: +$("prev").value, assignment: +$("assignment").value, subjects: {} };
    SUBJECTS.forEach((k, i) => { const v = $("s" + i).value; if (v !== "") input.subjects[k] = +v; });
    try { show(await API.predict(input), input); } catch (ex) { UI.toast("Prediction failed: " + ex.message, true); }
    $("go").disabled = false; $("go").textContent = "Predict performance";
  });

  function show(r, input) {
    const conf = Math.round(r.probs[r.category] * 100);
    $("out").innerHTML = `
      <div class="card">
        <div class="result-hero">
          <div class="ring" style="--p:${conf};--c:${CAT_COLORS[r.category]}"><div><span><b>${conf}%</b><small>confidence</small></span></div></div>
          <div><div class="muted small">${esc(r.name || "Student")} ${r.regd ? "· " + esc(r.regd) : ""}</div>
            <div class="cat-big c-${r.category}">${r.category}</div><div style="margin-top:6px">${UI.riskBadge(r)}</div></div>
        </div>
        <h3 style="margin:22px 0 4px;font-size:14px">Probability by category</h3>
        ${CATS.map(c => `<div class="prob"><span>${c}</span><div class="bar"><i style="width:${Math.round(r.probs[c] * 100)}%;background:${CAT_COLORS[c]}"></i></div><b>${Math.round(r.probs[c] * 100)}%</b></div>`).join("")}
      </div>
      ${r.risk ? `<div class="alert red" style="margin-top:16px"><div><b>⚠ Academic risk detected (${r.riskLevel}).</b><ul style="margin:6px 0 0 18px">${r.reasons.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`
        : `<div class="alert green" style="margin-top:16px"><div><b>✓ On track.</b> No academic risk factors detected.</div></div>`}
      <div class="card" style="margin-top:16px"><h3>Recommended actions for staff</h3><ul class="list" style="margin-top:8px">${advice(r).map(x => `<li><span>${esc(x)}</span></li>`).join("")}</ul>
        <div class="toolbar" style="margin:14px 0 0">${r.weak.length || Object.keys(r.subjects).length ? "" : `<span class="hint">Add subject marks to unlock learning &amp; career guidance.</span>`}
          <button class="btn sm" id="save" type="button">Save to student records</button></div></div>`;
    const sv = $("save"); if (sv) sv.onclick = async () => {
      if (!input.name || !input.regd) return UI.toast("Enter name and reg. number to save", true);
      try { await API.addStudent({ ...input, section: "A", branch: "ECE", year: "IV" }); UI.toast("Saved to student records"); sv.disabled = true; } catch (e) { UI.toast(e.message, true); }
    };
  }
};
