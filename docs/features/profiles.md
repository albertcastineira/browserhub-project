# Profiles

Use the active profile button above Help in the desktop sidebar or below the categories in the mobile header. The profile picker lets you switch libraries, create a named profile or rename an existing one without changing its data. Use the delete action beside a profile to remove it after confirmation. Deleting the active profile switches to the first remaining profile. At least one profile must remain. New profiles start with an empty library and a copy of the active profile’s appearance and language. Later changes apply only to the selected profile.

The first run with profiles creates a profile named User. BrowserHub migrates the previously saved bookmarks, categories, language, accent color and light or dark mode. It keeps the old storage entries in place. The selected profile is restored after reloading.

Import, export and reset in Settings apply to the active profile’s library. The bookmark backup format stays compatible with previous BrowserHub versions.

See [profile storage](../../src/context/profileState.ts) and the [profile picker](../../src/components/ProfileDialog.tsx).
