import { useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import Sidebar from "./SideBar";
import SearchBar from "./SearchBar";
import WebsiteList from "./WebsiteList";
import { useLanguage } from "../i18n/language";
import type { ClockPreferences } from "../domain/clockPreferences";

interface LayoutProps {
  profileName: string;
  clock: ClockPreferences;
  onOpenProfiles: () => void;
}

export default function Layout({ profileName, clock, onOpenProfiles }: LayoutProps) {
  const { strings } = useLanguage();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const desktop = useMediaQuery("(min-width: 900px)");
  const compact = desktop && sidebarCollapsed;

  return (
    <div className="workspace" data-compact={compact}>
      <a className="skip-link" href="#main-content">{strings.common.skip}</a>
      <Sidebar desktop={desktop} compact={compact} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        profileName={profileName} onOpenProfiles={onOpenProfiles} />
      <Box component="main" id="main-content" tabIndex={-1} className="main-content">
        <SearchBar clock={clock} />
        <WebsiteList />
      </Box>
    </div>
  );
}
