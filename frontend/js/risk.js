window.PAGES = window.PAGES || {};
PAGES.risk = async function () {
  const { API, esc } = window.TEC, $ = id => document.getElementById(id);
  let all = [], lvl = "";
  const KEY = "tec_counselled", done = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const save = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };
  try { all = (await API.students()).filter(s => s.risk); } catch (e) { UI.toast("Could not load students: " + e.message, true); }
  [...new Set(all.map(s => s.section))].sort().forEach(x => $("sec").insertAdjacentHTML("beforeend", `<option>${esc(x)}</option>`));
  $("sec").onchange = render; $("print").onclick = () => window.print();
  $("lvl").onclick = e => { const b = e.target.closest("button"); if (!b) return; lvl = b.dataset.v; [...$("lvl").children].forEach(x => x.classList.toggle("on", x === b)); render(); };

  function render() {
    const sec = $("sec").value, ids = done(), base = all.filter(s => !sec || s.section === sec);
    const hi = base.filter(s => s.riskLevel === "High").length, md = base.length - hi, cn = base.filter(s => ids.includes(s.id)).length;
    $("sum").innerHTML = [["red", "alert", hi, "High risk"], ["amber", "alert", md, "Medium risk"], ["green", "check", cn, "Counselled"]]
      .map(([c, i, v, l]) => `<div class="card stat"><div class="ico ${c}">${UI.icon(i)}</div><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`).join("");
    const d = base.filter(s => !lvl || s.riskLevel === lvl).sort((a, b) => (a.riskLevel === "High" ? 0 : 1) - (b.riskLevel === "High" ? 0 : 1) || a.score - b.score);
    $("body").innerHTML = d.length ? d.map(s => `<tr><td>${UI.who(s)}</td><td>${esc(s.section)}</td><td style="min-width:130px">${UI.meter(s.attendance)}</td><td>${UI.badge(s.category)}</td><td>${UI.riskBadge(s)}</td>
      <td>${s.reasons.map(r => `<span class="tag ${/Poor|Failing/.test(r) ? "bad" : "warn"}">${esc(r)}</span>`).join("")}</td>
      <td><button class="btn sm ${ids.includes(s.id) ? "" : "primary"}" data-id="${s.id}">${ids.includes(s.id) ? "✓ Done" : "Mark counselled"}</button> <a class="btn sm ghost" href="#learning?id=${s.id}">Plan</a></td></tr>`).join("")
      : `<tr><td colspan="7" class="empty">🎉 No students in this category.</td></tr>`;
  }
  $("body").onclick = e => { const b = e.target.closest("button[data-id]"); if (!b) return; const id = +b.dataset.id, a = done(); save(a.includes(id) ? a.filter(x => x !== id) : [...a, id]); render(); };
  render();
};
