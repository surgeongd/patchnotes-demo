/* Apply the saved appearance before the stylesheet paints the page. */
(() => {
  const { defaultTheme, themeStorageKey } = window.PATCH_NOTES.settings;
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const isTheme = (value) => value === "light" || value === "dark";
  let savedTheme;

  try {
    savedTheme = localStorage.getItem(themeStorageKey);
  } catch {
    // The site still works when the browser blocks local storage.
  }

  let followsSystem = !isTheme(savedTheme) && defaultTheme === "system";
  const systemTheme = () => preference.matches ? "dark" : "light";
  const apply = (theme) => { root.dataset.theme = theme; };

  apply(isTheme(savedTheme) ? savedTheme : followsSystem ? systemTheme() : isTheme(defaultTheme) ? defaultTheme : "dark");

  preference.addEventListener("change", () => {
    if (!followsSystem) return;
    apply(systemTheme());
    document.dispatchEvent(new Event("patchnotes-theme-change"));
  });

  window.PatchNotesTheme = {
    toggle() {
      followsSystem = false;
      const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      apply(nextTheme);
      try {
        localStorage.setItem(themeStorageKey, nextTheme);
      } catch {
        // The visual setting remains active for this page.
      }
    }
  };
})();
