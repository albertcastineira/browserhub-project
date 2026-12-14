import { lazy, Suspense, useState, useMemo } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { buildAppTheme } from "./theme/theme";
import SettingsDialog from "./components/SettingsDialog";
import Layout from "./components/Layout";
import { GlobalContextProvider } from "./context/GlobalContextProvider";
import { useProfiles } from "./context/useProfiles";
import FirstTimeDialog from "./components/FirstTimeDialog";
import WebsiteForm from "./components/WebsiteForm";
import CategoryForm from "./components/CategoryForm";
import LanguageProvider from "./i18n/LanguageProvider";

const ProfileDialog = lazy(() => import("./components/ProfileDialog"));

export default function App() {
  const { active, profiles, invalidData, createProfile, selectProfile, renameProfile, deleteProfile, updatePreferences, saveLibrary } = useProfiles();
  const [profilesOpen, setProfilesOpen] = useState(false);
  const { language, mode, primaryColor, clock } = active.preferences;
  const theme = useMemo(() => buildAppTheme(mode, primaryColor), [mode, primaryColor]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <LanguageProvider language={language} setLanguage={(next) => updatePreferences({ language: next })}>
        <GlobalContextProvider key={active.id} data={active.library} saveData={saveLibrary}
          initialInvalidData={invalidData && active.id === "0"}>
          <Layout profileName={active.name} clock={clock} onOpenProfiles={() => setProfilesOpen(true)} />
          <SettingsDialog mode={mode} primaryColor={primaryColor} clock={clock}
            onChangeClock={(nextClock) => updatePreferences({ clock: nextClock })}
            onChangePrimaryColor={(color) => updatePreferences({ primaryColor: color })}
            onChangeThemeMode={(nextMode) => updatePreferences({ mode: nextMode })} />
          <WebsiteForm />
          <CategoryForm />
        </GlobalContextProvider>
        <FirstTimeDialog />
        {profilesOpen && (
          <Suspense fallback={null}>
            <ProfileDialog activeId={active.id} profiles={profiles}
              onClose={() => setProfilesOpen(false)} onCreate={createProfile}
              onSelect={selectProfile} onRename={renameProfile} onDelete={deleteProfile} />
          </Suspense>
        )}
      </LanguageProvider>
    </ThemeProvider>
  );
}
