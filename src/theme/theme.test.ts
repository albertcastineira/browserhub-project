import { getContrastRatio } from "@mui/material/styles";
import { describe, expect, it } from "vitest";
import { buildAppTheme, defaultThemePrimaryColors } from "./theme";

describe.each(["light", "dark"] as const)("%s color theme", (mode) => {
  it.each(defaultThemePrimaryColors)("$name keeps text and interactive colors readable", ({ color }) => {
    const { palette } = buildAppTheme(mode, color);

    for (const surface of [palette.background.default, palette.background.paper]) {
      for (const foreground of [palette.text.primary, palette.text.secondary, palette.primary.main, palette.error.main]) {
        expect(getContrastRatio(foreground, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }

    for (const background of [palette.primary.main, palette.primary.dark]) {
      expect(getContrastRatio(palette.primary.contrastText, background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
