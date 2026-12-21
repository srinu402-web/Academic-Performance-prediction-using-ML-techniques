/* Shared layout: auth guard, sidebar, topbar, and small UI helpers (toast, modal, badges). */
(function () {
  const { esc } = window.TEC;
  const icon = {
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    brief: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    play: '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>', file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>',
    check: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3"/>', printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',
    pct: '<path d="M19 5 5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>', star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L8 14.2 3 9.3l6.9-1z"/>'
  };
  const svg = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon[n]}</svg>`;

  const NAV = [
    ["Overview", [["dashboard", "Dashboard", "grid"], ["students", "Students", "users"]]],
    ["Analysis", [["predict", "Predict Performance", "bolt"], ["risk", "At-Risk Students", "alert"]]],
    ["Guidance", [["learning", "Personalized Learning", "book"], ["career", "Career Guidance", "brief"]]]
  ];

  const UI = {
    icon: svg,
    toast(msg, err) {
      const box = document.getElementById("toasts"), t = document.createElement("div");
      t.className = "toast" + (err ? " err" : ""); t.textContent = msg; box.appendChild(t);
      setTimeout(() => t.remove(), 3200);
    },
    modal(title, body, footer) {
      const o = document.createElement("div"); o.className = "overlay";
      o.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-h"><h3>${esc(title)}</h3><button class="x" aria-label="Close">&times;</button></div><div class="modal-b">${body}</div>${footer ? `<div class="modal-f">${footer}</div>` : ""}</div>`;
      const close = () => { o.remove(); document.removeEventListener("keydown", key); };
      const key = e => e.key === "Escape" && close();
      o.addEventListener("click", e => { if (e.target === o) close(); });
      o.querySelector(".x").onclick = close; document.addEventListener("keydown", key);
      document.body.appendChild(o); o.close = close; return o;
    },
    badge: c => `<span class="badge b-${esc(c)}">${esc(c)}</span>`,
    riskBadge: s => s.risk ? `<span class="badge ${s.riskLevel === "High" ? "b-risk" : "b-med"}">${s.riskLevel} risk</span>` : `<span class="badge b-ok">On track</span>`,
    initials: n => n.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(-2).map(w => w[0]).join("").toUpperCase(),
    who: s => `<div class="who"><div class="avatar">${esc(UI.initials(s.name))}</div><div><b>${esc(s.name)}</b><small>${esc(s.regd)}</small></div></div>`,
    meter: (v, color) => `<div class="meter"><div class="bar"><i style="width:${Math.round(v)}%;background:${color || (v < 50 ? "var(--poor)" : v < 65 ? "var(--average)" : v < 80 ? "var(--good)" : "var(--excellent)")}"></i></div><span>${Math.round(v)}%</span></div>`,
    pickerOptions: list => list.map(s => `<option value="${s.id}">${esc(s.name)} — ${esc(s.regd)}</option>`).join(""),
    download(name, text, type = "text/csv") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); }
  };
  window.UI = UI;

  /* ================= single-page router ================= */
  window.PAGES = window.PAGES || {};
  const TITLES = { dashboard: "Dashboard", students: "Students", predict: "Predict Performance", risk: "At-Risk Students", learning: "Personalized Learning", career: "Career Guidance" };
  const $ = id => document.getElementById(id);
  const getUser = () => { try { return JSON.parse(sessionStorage.getItem("tec_user")); } catch (e) { return null; } };
  let leave = [], shellBuilt = false, current = "";
  UI.onLeave = fn => leave.push(fn);
  UI.query = () => { const h = location.hash.slice(1), i = h.indexOf("?"); return new URLSearchParams(i < 0 ? "" : h.slice(i + 1)); };
  UI.setId = id => history.replaceState(null, "", "#" + current + "?id=" + id);

  const side = $("sidebar"), top = $("topbar"), bd = $("backdrop");
  const setNav = o => { side.classList.toggle("open", o); bd.classList.toggle("show", o); };
  bd.onclick = () => setNav(false);
  side.addEventListener("click", e => { if (e.target.closest("a")) setNav(false); });

  function buildShell(user) {
    side.innerHTML = `
      <div class="brand"><div class="logo">TEC</div><div><b>Student Insight</b><span>${esc(window.CONFIG.COLLEGE)}</span></div></div>
      <nav class="nav">${NAV.map(([label, items]) => `<div class="nav-label">${label}</div>` + items.map(([id, name, ic]) => `<a href="#${id}" data-nav="${id}">${svg(ic)}${name}</a>`).join("")).join("")}</nav>
      <div class="side-foot">AI-Based Academic Performance Prediction<br>with Adaptive Learning &amp; Career Guidance</div>`;
    top.innerHTML = `
      <button class="burger" aria-label="Menu">${svg("menu")}</button>
      <h1 id="pageTitle"></h1><div class="spacer"></div>
      <div class="user-chip"><div class="avatar">${esc(UI.initials(user.name) || "S")}</div><div><b>${esc(user.name)}</b><small>${esc(user.role)}</small></div></div>
      <button class="btn sm" id="logout">${svg("out")}<span class="lbl">Logout</span></button>`;
    top.querySelector(".burger").onclick = () => setNav(!side.classList.contains("open"));
    $("logout").onclick = () => { sessionStorage.clear(); shellBuilt = false; ROUTER.go("login"); };
    shellBuilt = true;
  }
  /* label every table cell so rows can turn into cards on phones */
  function watchTables(root) {
    const label = t => { t.classList.add("stack"); const h = [...t.querySelectorAll("thead th")].map(x => x.textContent.trim());
      t.querySelectorAll("tbody tr").forEach(tr => [...tr.children].forEach((td, i) => h[i] && td.setAttribute("data-label", h[i]))); };
    root.querySelectorAll("table").forEach(t => { label(t); new MutationObserver(() => label(t)).observe(t.tBodies[0], { childList: true }); });
  }
  const tpl = n => document.getElementById("tpl-" + n).innerHTML;

  function route() {
    leave.forEach(f => { try { f(); } catch (e) {} }); leave = [];
    document.querySelectorAll(".overlay").forEach(o => o.remove());
    const user = getUser(); let name = location.hash.slice(1).split("?")[0] || "dashboard";
    if (!user) {
      current = "login"; $("app").classList.add("hidden"); $("backdrop").classList.remove("show");
      const lr = $("login-root"); lr.classList.remove("hidden"); lr.innerHTML = tpl("login"); document.title = "Staff Login · Student Insight Portal";
      PAGES.login(); return;
    }
    if (!TITLES[name]) name = "dashboard";
    $("login-root").classList.add("hidden"); $("login-root").innerHTML = ""; $("app").classList.remove("hidden");
    if (!shellBuilt) buildShell(user);
    current = name; setNav(false);
    side.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
    $("pageTitle").textContent = TITLES[name]; document.title = TITLES[name] + " · Student Insight Portal";
    const c = $("content");
    c.innerHTML = (window.TEC.API.demo ? `<div class="demo-note"><b>Demo mode:</b> sample students are stored in this browser and predictions use a simple demo formula. Connect the Flask backend (set <code>API_BASE</code> in js/config.js) to use the trained Random Forest model.</div>` : "") + tpl(name);
    watchTables(c); window.scrollTo(0, 0);
    Promise.resolve().then(() => PAGES[name]()).catch(e => UI.toast("Page error: " + e.message, true));
  }
  window.ROUTER = { go(name) { if (location.hash === "#" + name) route(); else location.hash = "#" + name; }, get current() { return current; } };
  window.addEventListener("hashchange", route);
  route();
})();
