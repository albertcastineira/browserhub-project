import { useRef, useState, type FormEvent } from "react";
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, Divider,
  IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Stack, TextField,
} from "@mui/material";
import CheckRounded from "@mui/icons-material/CheckRounded";
import DeleteOutline from "@mui/icons-material/DeleteOutline";
import EditOutlined from "@mui/icons-material/EditOutlined";
import PersonOutline from "@mui/icons-material/PersonOutline";
import DialogHeading from "./DialogHeading";
import { isProfileNameTaken, PROFILE_NAME_MAX_LENGTH, type Profile } from "../context/profileState";
import { useLanguage } from "../i18n/language";

interface ProfileDialogProps {
  activeId: string;
  profiles: Profile[];
  onClose: () => void;
  onCreate: (name: string) => boolean;
  onSelect: (id: string) => boolean;
  onRename: (id: string, name: string) => boolean;
  onDelete: (id: string) => boolean;
}

export default function ProfileDialog({ activeId, profiles, onClose, onCreate, onSelect, onRename, onDelete }: ProfileDialogProps) {
  const { strings } = useLanguage();
  const labels = strings.profile;
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState<"empty" | "duplicate" | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);
  const [deleteError, setDeleteError] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setNameError(null);
    setStorageError(false);
  }

  function startRename(profile: Profile) {
    resetForm();
    setEditingId(profile.id);
    setName(profile.name);
    nameInput.current?.focus();
  }

  function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError("empty");
      return;
    }
    if (isProfileNameTaken(profiles, cleanName, editingId ?? undefined)) {
      setNameError("duplicate");
      return;
    }
    if (editingId) {
      if (onRename(editingId, cleanName)) resetForm();
      else setStorageError(true);
    } else if (onCreate(cleanName)) onClose();
    else setStorageError(true);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    if (onDelete(deleteTarget.id)) {
      if (deleteTarget.id === editingId) resetForm();
      setDeleteTarget(null);
    }
    else setDeleteError(true);
  }

  return (
    <>
      <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
        <DialogHeading icon={PersonOutline}>{labels.title}</DialogHeading>
        <DialogContent>
          <List disablePadding>
            {profiles.map((profile) => (
              <ListItem key={profile.id} disablePadding secondaryAction={(
                <Stack direction="row">
                  <IconButton aria-label={labels.rename(profile.name)} onClick={() => startRename(profile)}>
                    <EditOutlined fontSize="small" />
                  </IconButton>
                  {profiles.length > 1 && (
                    <IconButton edge="end" aria-label={labels.delete(profile.name)} onClick={() => {
                      setDeleteError(false);
                      setDeleteTarget(profile);
                    }}>
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  )}
                </Stack>
              )}>
                <ListItemButton selected={profile.id === activeId} aria-current={profile.id === activeId ? "true" : undefined}
                  sx={{ pr: profiles.length > 1 ? 9 : 5 }}
                  onClick={() => {
                    if (profile.id === activeId || onSelect(profile.id)) onClose();
                    else setStorageError(true);
                  }}>
                  <ListItemIcon><PersonOutline /></ListItemIcon>
                  <ListItemText primary={profile.name} sx={{ overflowWrap: "anywhere" }} />
                  {profile.id === activeId && <CheckRounded />}
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider sx={{ my: 2 }} />
          <Stack component="form" spacing={1.5} onSubmit={saveName} noValidate>
            <TextField id="profile-name" inputRef={nameInput} fullWidth size="small" label={labels.name} value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameError(null);
                setStorageError(false);
              }}
              error={nameError !== null}
              helperText={nameError === "empty" ? strings.common.nameError : nameError === "duplicate" ? labels.duplicate : undefined}
              slotProps={{ htmlInput: { maxLength: PROFILE_NAME_MAX_LENGTH } }} />
            <Stack direction="row" spacing={1}>
              <Button variant="contained" type="submit">{editingId ? strings.common.save : labels.create}</Button>
              {editingId && <Button onClick={resetForm}>{strings.common.cancel}</Button>}
            </Stack>
          </Stack>
          {storageError && <Alert severity="error" sx={{ mt: 2 }}>{strings.common.storageError}</Alert>}
        </DialogContent>
        <DialogActions><Button onClick={onClose}>{strings.common.close}</Button></DialogActions>
      </Dialog>
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogHeading icon={DeleteOutline} danger>{deleteTarget && labels.deleteTitle(deleteTarget.name)}</DialogHeading>
        <DialogContent>
          <DialogContentText>{labels.deleteMessage}</DialogContentText>
          {deleteError && <Alert severity="error" sx={{ mt: 2 }}>{strings.common.storageError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={() => setDeleteTarget(null)}>{strings.common.cancel}</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>{strings.common.delete}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
