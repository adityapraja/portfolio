export type ThemePresetId = "default" | "gruvbox" | "phosphor" | "cyber";

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  description: string;
  primary: string;
  primaryHover: string;
  primaryRgb: string;
  accent: string;
  accentRgb: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  default: {
    id: "default",
    label: "default",
    description: "Modern Orange (#FF5A36) + Slate Violet (#756A9F)",
    primary: "#FF5A36",
    primaryHover: "#FF7352",
    primaryRgb: "255, 90, 54",
    accent: "#756A9F",
    accentRgb: "117, 106, 159",
  },
  gruvbox: {
    id: "gruvbox",
    label: "gruvbox",
    description: "Warm Amber (#FE8019) + Sage Aqua (#8EC07C)",
    primary: "#FE8019",
    primaryHover: "#FABD2F",
    primaryRgb: "254, 128, 25",
    accent: "#8EC07C",
    accentRgb: "142, 192, 124",
  },
  phosphor: {
    id: "phosphor",
    label: "phosphor",
    description: "CRT Emerald (#34D399) + Ice Teal (#38BDF8)",
    primary: "#34D399",
    primaryHover: "#6EE7B7",
    primaryRgb: "52, 211, 153",
    accent: "#38BDF8",
    accentRgb: "56, 189, 248",
  },
  cyber: {
    id: "cyber",
    label: "cyber",
    description: "Electric Cyan (#22D3EE) + Neon Rose (#F472B6)",
    primary: "#22D3EE",
    primaryHover: "#67E8F9",
    primaryRgb: "34, 211, 238",
    accent: "#F472B6",
    accentRgb: "244, 114, 182",
  },
};

export const THEME_STORAGE_KEY = "portfolio-theme";
export const THEME_EVENT_NAME = "portfolio-theme-change";

export function isThemePresetId(value: string | null | undefined): value is ThemePresetId {
  return Boolean(value && value in THEME_PRESETS);
}

export function getActiveThemePreset(): ThemePreset {
  if (typeof window === "undefined") return THEME_PRESETS.default;
  const attr = document.documentElement.dataset.theme;
  if (isThemePresetId(attr)) return THEME_PRESETS[attr];
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePresetId(saved)) return THEME_PRESETS[saved];
  } catch {
    // Ignore storage access errors
  }
  return THEME_PRESETS.default;
}

export function applyThemePreset(id: ThemePresetId): ThemePreset {
  const preset = THEME_PRESETS[id] ?? THEME_PRESETS.default;
  if (typeof document === "undefined") return preset;

  const root = document.documentElement;
  root.dataset.theme = preset.id;
  root.style.setProperty("--primary", preset.primary);
  root.style.setProperty("--primary-hover", preset.primaryHover);
  root.style.setProperty("--primary-rgb", preset.primaryRgb);
  root.style.setProperty("--accent", preset.accent);
  root.style.setProperty("--accent-rgb", preset.accentRgb);

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preset.id);
  } catch {
    // Ignore storage access errors
  }

  window.dispatchEvent(new CustomEvent(THEME_EVENT_NAME, { detail: preset }));
  return preset;
}
