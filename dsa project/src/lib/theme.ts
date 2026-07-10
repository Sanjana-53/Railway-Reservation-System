export type Theme = "dark" | "light" | "blue";

const THEME_KEY = "rrs_theme";

export function getTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY) as Theme | null;
  return saved || "dark";
}

export function setTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  
  // Remove all theme classes
  root.classList.remove("theme-light", "theme-blue", "theme-dark");
  
  if (theme === "light") {
    root.classList.add("theme-light");
  } else if (theme === "blue") {
    root.classList.add("theme-blue");
  } else {
    root.classList.add("theme-dark");
  }
}

// Initialize on load
export function initTheme() {
  applyTheme(getTheme());
}
