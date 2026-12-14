import { useEffect, useRef, useState } from "react";
import { LOCAL_STORAGE_KEYS } from "../utils/constants";
import { readStorage, writeStorage } from "../utils/storage";
import { parseBrowserData, type BrowserData } from "./browserData";
import {
  isProfileNameTaken, loadProfileState, parseProfileState, PROFILE_NAME_MAX_LENGTH, removeProfile, renameProfile,
  type Profile, type ProfilePreferences, type ProfileState,
} from "./profileState";

export function useProfiles() {
  const [initial] = useState(() => loadProfileState(readStorage));
  const [state, setState] = useState(initial.state);
  const latest = useRef(initial.state);
  const active = state.profiles.find(({ id }) => id === state.activeId) ?? state.profiles[0];

  useEffect(() => {
    if (initial.shouldMigrate && readStorage(LOCAL_STORAGE_KEYS.PROFILES) === null) {
      writeStorage(LOCAL_STORAGE_KEYS.PROFILES, JSON.stringify(initial.state));
    }

    function sync(event: StorageEvent) {
      if (event.key !== LOCAL_STORAGE_KEYS.PROFILES || !event.newValue) return;
      try {
        const next = parseProfileState(JSON.parse(event.newValue));
        latest.current = next;
        setState(next);
      } catch {
        // Keep the loaded library if another tab contains an invalid entry.
      }
    }

    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [initial]);

  function commit(change: (current: ProfileState) => ProfileState | null) {
    const saved = readStorage(LOCAL_STORAGE_KEYS.PROFILES);
    let current = latest.current;
    if (saved !== null) {
      try {
        current = parseProfileState(JSON.parse(saved));
      } catch {
        return false;
      }
    }

    const next = change(current);
    if (!next || !writeStorage(LOCAL_STORAGE_KEYS.PROFILES, JSON.stringify(next))) return false;
    latest.current = next;
    setState(next);
    return true;
  }

  function updateActive(update: (profile: Profile) => Profile) {
    return commit((current) => current.profiles.some(({ id }) => id === active.id) ? {
      ...current,
      profiles: current.profiles.map((profile) => profile.id === active.id ? update(profile) : profile),
    } : null);
  }

  function selectProfile(id: string) {
    return commit((current) => current.profiles.some((profile) => profile.id === id)
      ? { ...current, activeId: id } : null);
  }

  function createProfile(rawName: string) {
    const name = rawName.trim();
    if (!name || name.length > PROFILE_NAME_MAX_LENGTH) return false;

    return commit((current) => {
      if (isProfileNameTaken(current.profiles, name)) return null;
      const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
      const profile = {
        id,
        name,
        preferences: active.preferences,
        library: parseBrowserData({ categories: [], websites: [] }),
      };
      return { ...current, activeId: id, profiles: [...current.profiles, profile] };
    });
  }

  return {
    active,
    profiles: state.profiles,
    invalidData: initial.invalidData,
    createProfile,
    selectProfile,
    renameProfile: (id: string, name: string) => commit((current) => renameProfile(current, id, name)),
    deleteProfile: (id: string) => commit((current) => removeProfile(current, id)),
    updatePreferences: (preferences: Partial<ProfilePreferences>) =>
      updateActive((profile) => ({ ...profile, preferences: { ...profile.preferences, ...preferences } })),
    saveLibrary: (update: (library: BrowserData) => BrowserData) =>
      updateActive((profile) => ({ ...profile, library: update(profile.library) })),
  };
}
