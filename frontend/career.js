window.PAGES = window.PAGES || {};
PAGES.career = async function () {
  const { API, careerMatches, esc } = window.TEC, $ = id => document.getElementById(id);
  let all = []; try { all = await API.students(); } catch (e) { UI.toast("Could not load students: " + e.message, true); }
  $("pick").innerHTML = UI.pickerOptions(all); $("print").onclick = () => window.print();
  const want = UI.query().get("id"); if (want && all.some(s => s.id == want)) $("pick").value = want;

  const card = (c, i) => `<div class="career ${i === 0 ? "top" : ""}">
    <div class="toolbar" style="margin-bottom:4px"><div class="grow"><h4>${i === 0 ? "⭐ " : ""}${esc(c.title)}</h4><span class="muted small">${esc(c.desc)}</span></div><div class="right"><div class="match">${c.fit}%</div><span class="muted small">match</span></div></div>
    <div class="bar" style="margin:8px 0 12px"><i style="width:${c.fit}%"></i></div>
    ${c.strengths.length ? `<div class="small muted">Strengths</div>${c.strengths.map(x => `<span class="tag good">${esc(x.sub)} · ${x.mark}%</span>`).join("")}` : ""}
    ${c.gaps.length ? `<div class="small muted" style="margin-top:8px">Skill gaps (target ${c.gaps[0].need}%)</div>${c.gaps.map(x => `<span class="tag bad">${esc(x.sub)} · ${x.mark}% <b>▲${x.need - x.mark}</b></span>`).join("")}` : `<div class="small" style="margin-top:8px;color:var(--excellent)"><b>No academic gaps for this path.</b></div>`}
    <div class="small muted" style="margin-top:8px">Skills &amp; tools to learn</div>${c.skills.map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>`;

  function render() {
    const s = all.find(x => x.id == $("pick").value); if (!s) return ($("out").innerHTML = '<div class="card empty">No students available.</div>');
    const m = careerMatches(s);
    $("out").innerHTML = `
      <div class="card" style="margin-bottom:18px"><div class="toolbar" style="margin:0">${UI.who(s)}<div class="grow"></div>${UI.badge(s.category)}</div>
        ${Object.keys(s.subjects).length ? "" : '<div class="alert amber" style="margin-top:12px">No subject marks on record — matches use overall previous marks. Add subject marks for more accurate guidance.</div>'}
        <p style="margin-top:12px"><b>Top recommendation:</b> ${esc(m[0].title)} (${m[0].fit}% match).
        ${s.category === "Poor" ? "Focus first on clearing backlogs and fundamentals; career paths below show what to strengthen." : "Build the listed skills over the next semester to improve readiness."}</p></div>
      <div class="grid g-2">${m.map(card).join("")}</div>
      <p class="hint" style="margin-top:14px">Match = weighted subject performance (85%) + attendance (5%) + assignments (10%). Guidance is advisory; discuss with the student before deciding.</p>`;
  }
  $("pick").onchange = () => { UI.setId($("pick").value); render(); }; render();
};
