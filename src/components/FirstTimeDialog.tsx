import { useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText } from "@mui/material";
import NewReleasesOutlined from "@mui/icons-material/NewReleasesOutlined";
import DialogHeading from "./DialogHeading";
import { CURRENT_VERSION_APP, CURRENT_VERSION_DATE_RELEASE, LOCAL_STORAGE_KEYS } from "../utils/constants";
import { readStorage, writeStorage } from "../utils/storage";
import { useLanguage } from "../i18n/language";

export default function FirstTimeDialog() {
  const { strings } = useLanguage();
  const signature = `${CURRENT_VERSION_APP}|${CURRENT_VERSION_DATE_RELEASE}`;
  const [open, setOpen] = useState(() => readStorage(LOCAL_STORAGE_KEYS.DISMISSED_PATCH) !== signature);
  const [storageError, setStorageError] = useState(false);

  function dismissPatch() {
    if (writeStorage(LOCAL_STORAGE_KEYS.DISMISSED_PATCH, signature)) setOpen(false);
    else setStorageError(true);
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
      <DialogHeading icon={NewReleasesOutlined}>{strings.firstTime.title(CURRENT_VERSION_APP)}</DialogHeading>
      <DialogContent>
        <DialogContentText>{strings.firstTime.description}</DialogContentText>
        <Box component="ul" sx={{ mb: 0, pl: 2.5, color: "text.secondary", "& li + li": { mt: 1 } }}>
          {strings.firstTime.changes.map((change) => <li key={change}>{change}</li>)}
        </Box>
        {storageError && <Alert severity="error" sx={{ mt: 2 }}>{strings.common.storageError}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button autoFocus variant="contained" onClick={dismissPatch}>{strings.firstTime.dismissPatch}</Button>
      </DialogActions>
    </Dialog>
  );
}
