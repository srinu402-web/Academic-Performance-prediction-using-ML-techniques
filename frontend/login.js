window.PAGES = window.PAGES || {};
PAGES.login = function () {
    const { API } = window.TEC, $ = id => document.getElementById(id);
  if (API.demo) $("demohint").innerHTML = `<b>Demo:</b> use any email with password <code>${window.CONFIG.DEMO_PASSWORD}</code>`;
  $("form").addEventListener("submit", async e => {
    e.preventDefault(); $("err").textContent = ""; $("go").disabled = true; $("go").textContent = "Signing in…";
    try {
      const r = await API.login($("email").value.trim(), $("pw").value, $("role").value);
      sessionStorage.setItem("tec_token", r.token || ""); sessionStorage.setItem("tec_user", JSON.stringify(r.user));
      ROUTER.go("dashboard");
    } catch (ex) { $("err").textContent = ex.message; $("go").disabled = false; $("go").textContent = "Sign in"; }
  });
};
