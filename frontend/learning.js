window.PAGES = window.PAGES || {};
PAGES.learning = async function () {
  const { API, SUBJECTS, MATERIALS, TOPICS, esc } = window.TEC, $ = id => document.getElementById(id);
  let all = []; try { all = await API.students(); } catch (e) { UI.toast("Could not load students: " + e.message, true); }
  all.sort((a, b) => a.score - b.score);   // weakest first
  $("pick").innerHTML = UI.pickerOptions(all); $("print").onclick = () => window.print();
  const want = UI.query().get("id"); if (want && all.some(s => s.id == want)) $("pick").value = want;
  const ic = { video: "play", course: "book", practice: "file" };

  function render() {
    const s = all.find(x => x.id == $("pick").value); if (!s) return ($("out").innerHTML = '<div class="card empty">No students available.</div>');
    const ranked = SUBJECTS.filter(k => s.subjects[k] != null).sort((a, b) => s.subjects[a] - s.subjects[b]);
    const weak = ranked.filter(k => s.subjects[k] < 50), borderline = ranked.filter(k => s.subjects[k] >= 50 && s.subjects[k] < 65);
    const focus = weak.length ? weak : borderline.slice(0, 2), hours = Math.min(14, 4 + weak.length * 3 + borderline.length);
    $("out").innerHTML = `
      <div class="grid g-learn">
        <div class="card">${UI.who(s)}<div style="margin:12px 0">${UI.badge(s.category)} ${UI.riskBadge(s)}</div>
          <h3 style="font-size:14px;margin:14px 0 6px">Subject strength</h3>
          ${ranked.length ? ranked.map(k => `<div style="margin:8px 0"><div class="small" style="margin-bottom:3px">${k}</div>${UI.meter(s.subjects[k])}</div>`).join("") : '<p class="muted">No subject marks recorded for this student.</p>'}
        </div>
        <div>
          ${!ranked.length ? '<div class="alert amber">Add subject-wise marks for this student to generate a personalized plan.</div>'
            : weak.length ? `<div class="alert red"><div><b>${weak.length} weak subject${weak.length > 1 ? "s" : ""}:</b> ${weak.map(esc).join(", ")}. Suggested study time: <b>${hours} hrs/week</b>.</div></div>`
            : `<div class="alert green"><div><b>No weak subjects.</b> ${borderline.length ? "Strengthen borderline subjects below to move up a category." : "Excellent base — try advanced material and projects."}</div></div>`}
          ${focus.map(k => `<div class="card" style="margin-top:16px"><div class="toolbar" style="margin-bottom:4px"><h3>${k}</h3><span class="tag ${s.subjects[k] < 50 ? "bad" : "warn"}">${s.subjects[k]}%</span></div>
            <div class="sub">Focus topics: ${TOPICS[k].map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
            ${MATERIALS[k].map(m => `<a class="res-item" href="${m.url}" target="_blank" rel="noopener"><div class="t">${UI.icon(ic[m.type])}</div><div><b>${esc(m.title)}</b><span class="muted small">${esc(m.meta)}</span></div></a>`).join("")}</div>`).join("")}
          ${ranked.length && !focus.length ? `<div class="card" style="margin-top:16px"><h3>Enrichment suggestions</h3><ul class="list" style="margin-top:8px"><li>Take an NPTEL / Coursera certification in your strongest subject</li><li>Join a mini-project or paper presentation</li><li>Begin GATE / placement aptitude practice</li></ul></div>` : ""}
        </div>
      </div>`;
  }
  $("pick").onchange = () => { UI.setId($("pick").value); render(); }; render();
};
