export const timeFormats = ["12h", "24h"] as const;
export const dateFormats = ["long", "dmy", "mdy", "ymd"] as const;

export interface ClockPreferences {
  timeFormat: (typeof timeFormats)[number];
  dateFormat: (typeof dateFormats)[number];
}
