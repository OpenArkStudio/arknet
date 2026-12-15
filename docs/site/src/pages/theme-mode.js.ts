import type { APIRoute } from "astro";

export const prerender = true;

const source = `(() => {
  const key = "ui-mode";
  const selector = "[data-site-theme]";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const next = { system: "light", light: "dark", dark: "system" };
  const glyph = { system: "desktop_windows", light: "light_mode", dark: "dark_mode" };
  const normalize = value => value === "light" || value === "dark" ? value : "system";
  let preference = "system";

  try {
    preference = normalize(localStorage.getItem(key));
  } catch {
    // The current page can still switch themes when storage is unavailable.
  }

  function applyTheme() {
    const dark = preference === "dark" || (preference === "system" && system.matches);
    const root = document.documentElement;
    root.dataset.mode = dark ? "dark" : "light";
    root.dataset.themeMode = preference;
    root.style.colorScheme = root.dataset.mode;
    for (const button of document.querySelectorAll(selector)) {
      const labels = { system: button.dataset.themeSystem, light: button.dataset.themeLight, dark: button.dataset.themeDark };
      const current = button.dataset.themeCurrent.replace("{mode}", labels[preference]);
      const hint = button.dataset.themeNext.replace("{mode}", labels[next[preference]]);
      button.dataset.themeMode = preference;
      button.dataset.tooltip = hint;
      button.setAttribute("aria-label", current + " " + hint);
      button.querySelector("[data-theme-glyph]").textContent = glyph[preference];
    }
  }

  document.addEventListener("click", event => {
    const button = event.target instanceof Element && event.target.closest(selector);
    if (!(button instanceof HTMLButtonElement)) return;
    preference = next[preference];
    try {
      if (preference === "system") localStorage.removeItem(key);
      else localStorage.setItem(key, preference);
    } catch {
      // Keep the selection in memory for this page.
    }
    applyTheme();
  });

  document.addEventListener("DOMContentLoaded", applyTheme, { once: true });
  document.addEventListener("astro:after-swap", applyTheme);
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    preference = normalize(event.newValue);
    applyTheme();
  });
  applyTheme();
})();
`;

export const GET: APIRoute = () => new Response(source, {
  headers: { "Content-Type": "text/javascript; charset=utf-8" },
});
