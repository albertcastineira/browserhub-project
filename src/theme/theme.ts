import { createTheme, darken, getContrastRatio, lighten } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material";

export const DEFAULT_THEME_COLOR = "#176450";

export const defaultThemePrimaryColors = [
  { name: "Jade", color: DEFAULT_THEME_COLOR },
  { name: "Violet", color: "#8052e8" },
  { name: "Ocean", color: "#1976d2" },
  { name: "Sky", color: "#00acc1" },
  { name: "Forest", color: "#009688" },
  { name: "Nature", color: "#4caf50" },
  { name: "Pumpkin", color: "#e65100" },
  { name: "Cherry", color: "#bf360c" },
] as const;

function pickAccent(color: string, dark: boolean, surfaces: string[]) {
  for (let step = 0; step < 20; step += 1) {
    const tone = dark ? lighten(color, step / 20) : darken(color, step / 20);
    if (surfaces.every((surface) => getContrastRatio(tone, surface) >= 5)) return tone;
  }
  return dark ? "#fff" : "#000";
}

export function buildAppTheme(mode: PaletteMode, primaryColor: string) {
  const dark = mode === "dark";
  const background = dark ? "#0c0c0e" : "#f5f5f7";
  const paper = dark ? "#17171b" : "#ffffff";
  const ink = dark ? "#f8f8fa" : "#1d1c23";
  const secondary = dark ? "#bdbbc6" : "#565463";
  const divider = dark ? "#303038" : "#dbdae2";
  const border = dark ? "#827f90" : "#716e80";
  const panel = dark ? "#1c1c21" : "#fafafd";
  const accent = pickAccent(primaryColor, dark, [background, paper, panel]);
  const contrastText = getContrastRatio(accent, "#fff") >= getContrastRatio(accent, "#000") ? "#fff" : "#000";
  const accentHover = contrastText === "#fff" ? darken(accent, 0.13) : lighten(accent, 0.13);
  const error = dark ? "#ffb4ab" : "#a82524";
  const errorOn = dark ? "#33110e" : "#ffffff";

  return createTheme({
    palette: {
      mode,
      contrastThreshold: 4.5,
      primary: { main: accent, dark: accentHover, contrastText },
      error: { main: error, dark: dark ? lighten(error, 0.12) : darken(error, 0.13), contrastText: errorOn },
      background: { default: background, paper },
      text: { primary: ink, secondary },
      divider,
    },
    typography: {
      fontFamily: '"Segoe UI", system-ui, sans-serif',
      button: { textTransform: "none", fontWeight: 650 },
    },
    shape: { borderRadius: 4 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            "--surface": paper,
            "--sidebar-surface": dark ? "#121215" : "#fcfcfe",
            "--panel-surface": panel,
            "--icon-surface": dark ? "#2a2931" : "#edecf2",
            "--ink": ink,
            "--muted": secondary,
            "--line": divider,
            "--selection": dark ? "#2a2931" : "#ededf3",
            "--selection-hover": dark ? "#34333d" : "#e4e3ed",
            "--field-border": border,
            "--accent": accent,
            "--title-end": dark ? "#ffffff" : ink,
            "--accent-wash": `color-mix(in srgb, ${accent} ${dark ? 16 : 9}%, ${paper})`,
            "--accent-surface": `color-mix(in srgb, ${accent} ${dark ? 9 : 5}%, ${paper})`,
            "--aurora-opacity": dark ? 0.79 : 0.51,
            "--accent-on": contrastText,
            "--focus": accent,
            "--danger": error,
            "--danger-surface": `color-mix(in srgb, ${error} 8%, ${paper})`,
            "--dialog-gutter": "clamp(12px, 4vw, 32px)",
            "--dialog-padding": "clamp(16px, 4vw, 24px)",
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          contained: { "& .MuiSvgIcon-root": { color: "inherit" } },
          containedPrimary: {
            backgroundImage: `linear-gradient(145deg, ${accent}, ${accentHover})`,
            boxShadow: `0 2px 12px ${primaryColor}38`,
            "&:hover": {
              backgroundImage: "none",
              boxShadow: `0 2px 14px ${primaryColor}55`,
            },
          },
          outlined: ({ ownerState }) => ({
            borderColor: ownerState.color === "inherit" ? border : ownerState.color === "error" ? error : accent,
          }),
        },
      },
      MuiSvgIcon: {
        defaultProps: { color: "primary" },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: panel,
            borderRadius: 6,
            "&:hover:not(.Mui-disabled):not(.Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: ink },
            "&.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: accent },
          },
          notchedOutline: { borderColor: border },
        },
      },
      MuiSelect: {
        styleOverrides: { icon: { color: secondary } },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { backgroundImage: "none", border: `1px solid ${divider}`, borderRadius: 6 },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            color: "#f8f8fa",
            "&.Mui-checked": { color: "#f8f8fa" },
            "&.Mui-checked + .MuiSwitch-track": { backgroundColor: accent, opacity: 1 },
            "&.Mui-focusVisible": { outlineOffset: -4 },
          },
          thumb: { border: "1px solid #565463" },
          track: { backgroundColor: border, opacity: 1 },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: "none",
            border: `1px solid ${divider}`,
            borderRadius: 8,
            margin: "var(--dialog-gutter)",
            maxHeight: "calc(100dvh - 2 * var(--dialog-gutter))",
          },
          paperFullWidth: { width: "calc(100% - 2 * var(--dialog-gutter))" },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${divider}`,
            fontFamily: '"Manrope Variable", "Segoe UI", sans-serif',
            fontSize: "clamp(19px, 3vw, 23px)",
            fontWeight: 800,
            overflowWrap: "anywhere",
            padding: "14px var(--dialog-padding)",
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: "16px var(--dialog-padding)",
            ".MuiDialogTitle-root + &": { paddingTop: 16 },
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            borderTop: `1px solid ${divider}`,
            padding: "10px var(--dialog-padding)",
            flexWrap: "wrap",
            rowGap: 6,
          },
        },
      },
    },
  });
}
