import { lazy, Suspense, useContext, useState, type MouseEvent } from "react";
import { Box, Button, IconButton, Popover, Tooltip } from "@mui/material";
import SpaceDashboardOutlined from "@mui/icons-material/SpaceDashboardOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import HelpOutline from "@mui/icons-material/HelpOutline";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import KeyboardDoubleArrowLeft from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRight from "@mui/icons-material/KeyboardDoubleArrowRight";
import Add from "@mui/icons-material/Add";
import UnfoldMore from "@mui/icons-material/UnfoldMore";
import CategoryList from "./CategoryList";
import { GlobalContext } from "../context/GlobalContext";
import { FORM_MODES } from "../utils/constants";
import { useLanguage } from "../i18n/language";

const HelpDialog = lazy(() => import("./HelpDialog"));

interface SidebarProps {
  desktop: boolean;
  compact: boolean;
  onToggle: () => void;
  profileName: string;
  onOpenProfiles: () => void;
}

export default function Sidebar({ desktop, compact, onToggle, profileName, onOpenProfiles }: SidebarProps) {
  const { strings } = useLanguage();
  const {
    setCategoryFormOpen, setCategoryFormMode, setCurrentCategoryId,
    helpDialogOpen, setHelpDialogOpen, setSettingsOpen,
  } = useContext(GlobalContext);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const labels = strings.sidebar;
  const toggleLabel = compact ? labels.expand : labels.collapse;
  const showMenu = compact && Boolean(anchor?.isConnected);

  function createCategory() {
    setAnchor(null);
    setCurrentCategoryId("");
    setCategoryFormMode(FORM_MODES.CREATE);
    setCategoryFormOpen(true);
  }

  function browseCategories(event: MouseEvent<HTMLButtonElement>) {
    setAnchor(event.currentTarget);
  }

  const categoryNavigation = (
    <nav className="category-nav" aria-label={strings.category.title}>
      <div className="nav-heading">
        <h2>{strings.category.title}</h2>
        <Tooltip title={labels.newCategory}>
          <IconButton aria-label={labels.newCategory} onClick={createCategory}>
            <Add fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>
      <CategoryList onSelect={() => setAnchor(null)} onManage={() => setAnchor(null)} />
    </nav>
  );

  return (
    <Box component="aside" className="sidebar">
      <div className="sidebar-header">
        <div className="wordmark">
          <span className="brand-icon"><SpaceDashboardOutlined fontSize="small" /></span>
          <span className="wordmark-name">BrowserHub</span>
        </div>
        {desktop && (
          <Tooltip title={toggleLabel}>
            <IconButton size="small" aria-label={toggleLabel} aria-expanded={!compact}
              onClick={() => { setAnchor(null); onToggle(); }}>
              {compact ? <KeyboardDoubleArrowRight fontSize="small" /> : <KeyboardDoubleArrowLeft fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </div>
      {compact ? (
        <>
          <Tooltip title={labels.library}>
            <IconButton className="category-launcher" aria-label={labels.library}
              aria-haspopup="dialog" aria-expanded={showMenu} onClick={browseCategories}>
              <FolderOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
          <Popover open={showMenu} anchorEl={anchor} onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
            TransitionProps={{ onEntered: (node) => node.querySelector<HTMLElement>('[aria-current="true"]')?.focus() }}
            slotProps={{ paper: { className: "category-popover", role: "dialog", "aria-label": strings.category.title } }}>
            {categoryNavigation}
          </Popover>
        </>
      ) : categoryNavigation}
      <div className="sidebar-footer">
        <Tooltip title={strings.profile.open(profileName)} placement="top">
          <Button className="sidebar-profile" aria-label={strings.profile.open(profileName)}
            aria-haspopup="dialog" onClick={onOpenProfiles}>
            <span className="profile-avatar" aria-hidden="true">{Array.from(profileName)[0]?.toLocaleUpperCase()}</span>
            <span className="profile-name">{profileName}</span>
            <UnfoldMore className="profile-chevron" fontSize="small" />
          </Button>
        </Tooltip>
        <div className="sidebar-footer-actions">
          <Tooltip title={strings.common.help} placement="top">
            <Button startIcon={<HelpOutline />} aria-label={strings.common.help} onClick={() => setHelpDialogOpen(true)}>
              <span>{strings.common.help}</span>
            </Button>
          </Tooltip>
          <Tooltip title={strings.common.settings} placement="top">
            <Button startIcon={<SettingsOutlined />} aria-label={strings.common.settings} onClick={() => setSettingsOpen(true)}>
              <span>{strings.common.settings}</span>
            </Button>
          </Tooltip>
        </div>
      </div>
      {helpDialogOpen && <Suspense fallback={null}><HelpDialog /></Suspense>}
    </Box>
  );
}
