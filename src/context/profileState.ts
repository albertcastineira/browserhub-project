import type { PaletteMode } from "@mui/material";
import type { Language } from "../i18n/language";
import { DEFAULT_THEME_COLOR } from "../theme/theme";
import { LOCAL_STORAGE_KEYS } from "../utils/constants";
import { defaultBrowserData, parseBrowserData, type BrowserData } from "./browserData";
import { dateFormats, timeFormats, type ClockPreferences } from "../domain/clockPreferences";

export interface ProfilePreferences {
  primaryColor: string;
  mode: PaletteMode;
  language: Language;
  clock: ClockPreferences;
}

export interface Profile {
  id: string;
  name: string;
  preferences: ProfilePreferences;
  library: BrowserData;
}

export interface ProfileState {
  version: 1;
  activeId: string;
  profiles: Profile[];
}

export const PROFILE_NAME_MAX_LENGTH = 40;

export function isProfileNameTaken(profiles: Profile[], name: string, exceptId?: string): boolean {
  const foldedName = name.trim().toLowerCase();
  return profiles.some((profile) => profile.id !== exceptId && profile.name.toLowerCase() === foldedName);
}

export function renameProfile(state: ProfileState, id: string, rawName: string): ProfileState | null {
  const name = rawName.trim();
  if (!name || name.length > PROFILE_NAME_MAX_LENGTH || isProfileNameTaken(state.profiles, name, id)
    || !state.profiles.some((profile) => profile.id === id)) return null;

  return {
    ...state,
    profiles: state.profiles.map((profile) => profile.id === id ? { ...profile, name } : profile),
  };
}

export function removeProfile(state: ProfileState, id: string): ProfileState | null {
  if (state.profiles.length <= 1 || !state.profiles.some((profile) => profile.id === id)) return null;

  const profiles = state.profiles.filter((profile) => profile.id !== id);
  return { ...state, profiles, activeId: state.activeId === id ? profiles[0].id : state.activeId };
}

function readPreferences(color: unknown, mode: unknown, language: unknown, clock?: unknown): ProfilePreferences {
  const savedClock = isRecord(clock) ? clock : {};
  return {
    primaryColor: typeof color === "string" && /^#[\da-f]{6}$/i.test(color) ? color : DEFAULT_THEME_COLOR,
    mode: mode === "dark" ? "dark" : "light",
    language: language === "es" ? "es" : "en",
    clock: {
      timeFormat: timeFormats.find((format) => format === savedClock.timeFormat) ?? "12h",
      dateFormat: dateFormats.find((format) => format === savedClock.dateFormat) ?? "long",
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseProfileState(value: unknown): ProfileState {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.profiles) || !value.profiles.length) {
    throw new Error("Invalid profile storage");
  }

  const ids = new Set<string>();
  const profiles = value.profiles.map((profile: unknown): Profile => {
    if (!isRecord(profile) || typeof profile.id !== "string" || !profile.id
      || typeof profile.name !== "string" || !profile.name.trim()
      || !isRecord(profile.preferences) || ids.has(profile.id)) {
      throw new Error("Invalid profile");
    }

    ids.add(profile.id);
    return {
      id: profile.id,
      name: profile.name,
      preferences: readPreferences(
        profile.preferences.primaryColor, profile.preferences.mode, profile.preferences.language, profile.preferences.clock,
      ),
      library: parseBrowserData(profile.library),
    };
  });

  const activeId = typeof value.activeId === "string" && ids.has(value.activeId) ? value.activeId : profiles[0].id;
  return { version: 1, activeId, profiles };
}

export function loadProfileState(read: (key: string) => string | null) {
  const saved = read(LOCAL_STORAGE_KEYS.PROFILES);
  let invalidData = false;

  if (saved !== null) {
    try {
      return { state: parseProfileState(JSON.parse(saved)), shouldMigrate: false, invalidData };
    } catch {
      invalidData = true;
    }
  }

  let library = defaultBrowserData;
  const legacyLibrary = read(LOCAL_STORAGE_KEYS.STORED_DATA);
  if (legacyLibrary !== null) {
    try {
      library = parseBrowserData(JSON.parse(legacyLibrary));
    } catch {
      invalidData = true;
    }
  }

  const profile: Profile = {
    id: "0",
    name: "User",
    preferences: readPreferences(
      read(LOCAL_STORAGE_KEYS.THEME_COLOR),
      read(LOCAL_STORAGE_KEYS.THEME_MODE),
      read(LOCAL_STORAGE_KEYS.LANGUAGE),
    ),
    library,
  };
  const state: ProfileState = { version: 1, activeId: profile.id, profiles: [profile] };
  return { state, shouldMigrate: saved === null && !invalidData, invalidData };
}
