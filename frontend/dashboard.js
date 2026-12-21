window.PAGES = window.PAGES || {};
PAGES.dashboard = async function () {
  const { API, CATS, CAT_COLORS, SUBJECTS, esc } = window.TEC, $ = id => document.getElementById(id);
  let all = [], charts = {};
  try { all = await API.students(); } catch (e) { UI.toast("Could not load students: " + e.message, true); }
  [...new Set(all.map(s => s.section))].sort().forEach(x => $("sec").insertAdjacentHTML("beforeend", `<option>${esc(x)}</option>`));
  $("sec").onchange = render;
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  function render() {
    const f = $("sec").value, d = f ? all.filter(s => s.section === f) : all;
    const risk = d.filter(s => s.risk), top = d.filter(s => s.category === "Good" || s.category === "Excellent").length;
    $("stats").innerHTML = [
      ["blue", "users", d.length, "Total students"],
      ["red", "alert", risk.length, `At risk (${d.length ? Math.round(risk.length / d.length * 100) : 0}%)`],
      ["teal", "pct", Math.round(avg(d.map(s => s.attendance))) + "%", "Average attendance"],
      ["green", "star", d.length ? Math.round(top / d.length * 100) + "%" : "0%", "Good or Excellent"]
    ].map(([c, i, v, l]) => `<div class="card stat"><div class="ico ${c}">${UI.icon(i)}</div><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`).join("");

    const order = { High: 0, Medium: 1 };
    const list = risk.slice().sort((a, b) => order[a.riskLevel] - order[b.riskLevel] || a.score - b.score).slice(0, 6);
    $("riskBody").innerHTML = list.length ? list.map(s => `<tr><td>${UI.who(s)}</td><td>${esc(s.section)}</td><td style="min-width:140px">${UI.meter(s.attendance)}</td><td>${UI.badge(s.category)}</td><td>${UI.riskBadge(s)}</td><td class="muted">${esc(s.reasons[0] || "")}</td></tr>`).join("")
      : `<tr><td colspan="6" class="empty">🎉 No at-risk students in this selection.</td></tr>`;

    if (!window.Chart) return;
    Object.values(charts).forEach(c => c.destroy());
    const subAvg = SUBJECTS.map(k => Math.round(avg(d.map(s => s.subjects[k]).filter(v => v != null))));
    charts.sub = new Chart($("cSub"), { type: "bar",
      data: { labels: SUBJECTS, datasets: [{ data: subAvg, borderRadius: 8, maxBarThickness: 46, backgroundColor: subAvg.map(v => v < 55 ? "#e5484d" : v < 65 ? "#f5a524" : "#2f5bea") }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100, grid: { color: "#eef1f7" } }, x: { grid: { display: false }, ticks: { font: { size: 11 } } } } } });
    charts.cat = new Chart($("cCat"), { type: "doughnut",
      data: { labels: CATS, datasets: [{ data: CATS.map(c => d.filter(s => s.category === c).length), backgroundColor: CATS.map(c => CAT_COLORS[c]), borderWidth: 3, borderColor: "#fff" }] },
      options: { maintainAspectRatio: false, cutout: "66%", plugins: { legend: { position: "bottom", labels: { usePointStyle: true, padding: 16 } } } } });
  }
  UI.onLeave(() => Object.values(charts).forEach(c => c.destroy()));
  render();
};
