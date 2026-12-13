/* YSO appearance toggle: default to Pacific dark mode and remember each visitor's choice. */
(() => {
  const root = document.documentElement;
  const read = () => {
    try { return localStorage.getItem("yso-theme") || "dark"; }
    catch (_) { return "dark"; }
  };
  const apply = (theme) => {
    root.dataset.theme = theme;
    try { localStorage.setItem("yso-theme", theme); } catch (_) {}
    const button = document.querySelector(".theme-toggle");
    if (button) {
      const dark = theme === "dark";
      button.textContent = dark ? "☀" : "☾";
      button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      button.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
    }
  };
  apply(read());
  const mount = () => {
    if (document.querySelector(".theme-toggle")) return;
    const button = document.createElement("button");
    button.className = "theme-toggle";
    button.type = "button";
    button.addEventListener("click", () => apply(root.dataset.theme === "dark" ? "light" : "dark"));
    document.body.append(button);
    apply(root.dataset.theme || "dark");
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();