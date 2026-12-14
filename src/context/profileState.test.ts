import { describe, expect, it } from "vitest";
import { LOCAL_STORAGE_KEYS } from "../utils/constants";
import { languages } from "../i18n/language";
import { loadProfileState, parseProfileState, removeProfile, renameProfile } from "./profileState";

const legacyLibrary = {
  categories: [{ id: "0", name: "All websites" }, { id: "3", name: "Personal" }],
  websites: [{ id: "9", categoryId: "3", name: "Saved site", url: "https://example.com" }],
};

describe("profile storage", () => {
  it("creates User for a new browser and keeps the starter bookmarks", () => {
    const { state, shouldMigrate } = loadProfileState(() => null);
    expect(shouldMigrate).toBe(true);
    expect(state.activeId).toBe(state.profiles[0].id);
    expect(state.profiles[0].name).toBe("User");
    expect(state.profiles[0].library.websites.length).toBeGreaterThan(0);
  });

  it("migrates the existing library and valid settings to User", () => {
    const values: Record<string, string> = {
      [LOCAL_STORAGE_KEYS.STORED_DATA]: JSON.stringify(legacyLibrary),
      [LOCAL_STORAGE_KEYS.THEME_COLOR]: "#8052e8",
      [LOCAL_STORAGE_KEYS.THEME_MODE]: "dark",
      [LOCAL_STORAGE_KEYS.LANGUAGE]: "es",
    };
    const { state, shouldMigrate, invalidData } = loadProfileState((key) => values[key] ?? null);

    expect(shouldMigrate).toBe(true);
    expect(invalidData).toBe(false);
    expect(state.profiles).toEqual([{
      id: state.activeId,
      name: "User",
      preferences: { primaryColor: "#8052e8", mode: "dark", language: "es", clock: { timeFormat: "12h", dateFormat: "long" } },
      library: legacyLibrary,
    }]);
  });

  it("reloads the selected profile without re-importing the old library", () => {
    const { state } = loadProfileState(() => null);
    const personal = state.profiles[0];
    const work = {
      ...personal,
      id: "1",
      name: "Work",
      preferences: { ...personal.preferences, language: "es", clock: { timeFormat: "24h", dateFormat: "ymd" } },
      library: legacyLibrary,
    };
    const saved = { ...state, profiles: [personal, work], activeId: work.id };
    const loaded = loadProfileState((key) => key === LOCAL_STORAGE_KEYS.PROFILES ? JSON.stringify(saved) : "{");

    expect(loaded.shouldMigrate).toBe(false);
    expect(loaded.state).toEqual(saved);
    expect(parseProfileState({ ...saved, activeId: "missing" }).activeId).toBe(personal.id);
  });

  it("uses the original clock formats for profiles saved before clock preferences were added", () => {
    const { state } = loadProfileState(() => null);
    const user = state.profiles[0];
    const olderProfile = { ...user, preferences: { primaryColor: "#8052e8", mode: "dark", language: "es" } };
    const loaded = parseProfileState({ ...state, profiles: [olderProfile] });
    expect(loaded.profiles[0].preferences.clock).toEqual({ timeFormat: "12h", dateFormat: "long" });
  });

  it("flags unreadable legacy data without automatically replacing it", () => {
    const result = loadProfileState((key) => key === LOCAL_STORAGE_KEYS.STORED_DATA ? "{" : null);
    expect(result.invalidData).toBe(true);
    expect(result.shouldMigrate).toBe(false);
  });

  it("removes only the requested profile and selects a survivor if needed", () => {
    const { state } = loadProfileState(() => null);
    const user = state.profiles[0];
    const other = { ...user, id: "other", name: "Other", library: legacyLibrary };
    const both = { ...state, profiles: [user, other] };

    expect(removeProfile(both, other.id)).toEqual(state);
    expect(removeProfile({ ...both, activeId: other.id }, other.id)).toEqual(state);
    expect(removeProfile(both, user.id)).toEqual({ ...both, profiles: [other], activeId: other.id });
    expect(removeProfile(both, "missing")).toBeNull();
    expect(removeProfile(state, user.id)).toBeNull();
  });

  it("renames a profile without changing its ID, selection, library or preferences", () => {
    const { state } = loadProfileState(() => null);
    const user = state.profiles[0];
    const work = { ...user, id: "work", name: "Work", library: legacyLibrary };
    const both = { ...state, profiles: [user, work], activeId: work.id };

    expect(renameProfile(both, work.id, "  Reading  ")).toEqual({
      ...both,
      profiles: [user, { ...work, name: "Reading" }],
    });
    expect(renameProfile(both, work.id, "work")?.profiles[1].name).toBe("work");
    expect(renameProfile(both, work.id, "user")).toBeNull();
    expect(renameProfile(both, "missing", "Reading")).toBeNull();
  });

  it("displays the Spanish language name with the correct character", () => {
    expect(languages.es).toBe("Espa\u00f1ol");
  });
});
