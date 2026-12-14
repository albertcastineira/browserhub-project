import { useContext } from "react";
import {
  Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, Link, Stack, Typography,
} from "@mui/material";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import HelpOutline from "@mui/icons-material/HelpOutline";
import BookmarkBorder from "@mui/icons-material/BookmarkBorder";
import PaletteOutlined from "@mui/icons-material/PaletteOutlined";
import PersonOutline from "@mui/icons-material/PersonOutline";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import { GlobalContext } from "../context/GlobalContext";
import { useLanguage } from "../i18n/language";

const sections = [
  { key: "search", Icon: SearchOutlined },
  { key: "websites", Icon: BookmarkBorder },
  { key: "categories", Icon: FolderOutlined },
  { key: "profiles", Icon: PersonOutline },
  { key: "settings", Icon: PaletteOutlined },
  { key: "backups", Icon: StorageOutlined },
] as const;

export default function HelpDialog() {
  const { strings } = useLanguage();
  const { helpDialogOpen, setHelpDialogOpen } = useContext(GlobalContext);
  const close = () => setHelpDialogOpen(false);

  return (
    <Dialog open={helpDialogOpen} onClose={close} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle>
        <Stack direction="row" spacing={1} alignItems="center">
          <HelpOutline fontSize="small" />
          <span>{strings.help.title}</span>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <DialogContentText>{strings.help.intro}</DialogContentText>
          {sections.map(({ key, Icon }) => {
            const section = strings.help.sections[key];
            return (
              <Stack component="section" key={key} spacing={0.5} aria-labelledby={`help-${key}`}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Icon fontSize="small" />
                  <Typography id={`help-${key}`} component="h3" variant="subtitle1" fontWeight={750}>
                    {section.title}
                  </Typography>
                </Stack>
                {section.paragraphs.map((paragraph) => (
                  <DialogContentText key={paragraph} variant="body2">{paragraph}</DialogContentText>
                ))}
              </Stack>
            );
          })}
          <Divider />
          <DialogContentText variant="body2">
            {strings.help.author}{" "}
            <Link href="https://www.albertcasti.com" target="_blank" rel="noopener noreferrer" underline="always">
              Albert Castiñeira
            </Link>
          </DialogContentText>
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={close}>{strings.common.close}</Button></DialogActions>
    </Dialog>
  );
}
