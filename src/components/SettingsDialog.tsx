import { useContext, useRef, useState, type ChangeEvent } from "react";
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText,
  Divider, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography, type PaletteMode,
} from "@mui/material";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import UploadOutlined from "@mui/icons-material/UploadOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import DialogHeading from "./DialogHeading";
import { defaultThemePrimaryColors } from "../theme/theme";
import { GlobalContext } from "../context/GlobalContext";
import { downloadBrowserData } from "../utils/helpers";
import { defaultBrowserData, parseBrowserData, type BrowserData } from "../context/browserData";
import { languages, useLanguage } from "../i18n/language";
import { dateFormats, timeFormats, type ClockPreferences } from "../domain/clockPreferences";

interface SettingsDialogProps {
  mode: PaletteMode;
  primaryColor: string;
  clock: ClockPreferences;
  onChangeClock: (clock: ClockPreferences) => boolean;
  onChangePrimaryColor: (newColor: string) => boolean;
  onChangeThemeMode: (mode: PaletteMode) => boolean;
}

export default function SettingsDialog(props: SettingsDialogProps) {
  const { settingsOpen } = useContext(GlobalContext);
  return settingsOpen ? <SettingsPanel {...props} /> : null;
}

function SettingsPanel({ mode, primaryColor, clock, onChangeClock, onChangePrimaryColor, onChangeThemeMode }: SettingsDialogProps) {
  const { strings, language, setLanguage } = useLanguage();
  const { setSettingsOpen, categories, websites, replaceData } = useContext(GlobalContext);
  const [pending, setPending] = useState<{ kind: "import" | "reset"; data: BrowserData } | null>(null);
  const [feedback, setFeedback] = useState<"importError" | "storageError" | "saved" | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const labels = strings.settings;
  const close = () => setSettingsOpen(false);

  async function readBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setReading(true);
    setFeedback(null);
    try {
      const data = parseBrowserData(JSON.parse(await file.text()));
      setPending({ kind: "import", data });
    } catch {
      setFeedback("importError");
    } finally {
      setReading(false);
    }
  }

  function applyReplacement() {
    if (!pending) return;
    const success = replaceData(pending.data);
    setFeedback(success ? "saved" : "storageError");
    if (success) setPending(null);
  }

  return (
    <>
      <Dialog open onClose={close} maxWidth="xs" fullWidth aria-labelledby="settings-title">
        <DialogHeading id="settings-title" icon={SettingsOutlined}>{labels.title}</DialogHeading>
        <DialogContent>
          <Stack spacing={2}>
            <TextField select id="settings-language" label={labels.language} value={language}
              onChange={(event) => {
                const next = event.target.value;
                if (next === "en" || next === "es") {
                  if (!setLanguage(next)) setFeedback("storageError");
                }
              }}>
              <MenuItem value="en" lang="en">{languages.en}</MenuItem>
              <MenuItem value="es" lang="es">{languages.es}</MenuItem>
            </TextField>
            <Divider />
            <Stack spacing={1}>
              <Typography component="h3" variant="subtitle1" fontWeight={700}>{labels.themeSectionTitle}</Typography>
              <FormControlLabel control={<Switch checked={mode === "dark"} onChange={(_, checked) => {
                if (!onChangeThemeMode(checked ? "dark" : "light")) setFeedback("storageError");
              }} />}
                label={labels.toggleDarkMode} />
              <Typography variant="body2" color="text.secondary">{labels.selectTheme}</Typography>
              <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
                {defaultThemePrimaryColors.map(({ name, color }) => (
                  <Button key={color} size="small" variant={primaryColor === color ? "contained" : "outlined"}
                    color={primaryColor === color ? "primary" : "inherit"}
                    aria-pressed={primaryColor === color} onClick={() => {
                      if (!onChangePrimaryColor(color)) setFeedback("storageError");
                    }}
                    startIcon={<span aria-hidden="true" style={{
                      background: color, border: "1px solid currentColor", borderRadius: "50%", width: 12, height: 12,
                    }} />}>{labels.colors[name]}</Button>
                ))}
              </Stack>
            </Stack>
            <Divider />
            <Stack spacing={2}>
              <Typography component="h3" variant="subtitle1" fontWeight={700}>{labels.clock.title}</Typography>
              <TextField select id="settings-time-format" size="small" label={labels.clock.timeFormat} value={clock.timeFormat}
                onChange={(event) => {
                  const timeFormat = timeFormats.find((format) => format === event.target.value);
                  if (timeFormat && !onChangeClock({ ...clock, timeFormat })) setFeedback("storageError");
                }}>
                {timeFormats.map((format) => <MenuItem key={format} value={format}>{labels.clock.times[format]}</MenuItem>)}
              </TextField>
              <TextField select id="settings-date-format" size="small" label={labels.clock.dateFormat} value={clock.dateFormat}
                onChange={(event) => {
                  const dateFormat = dateFormats.find((format) => format === event.target.value);
                  if (dateFormat && !onChangeClock({ ...clock, dateFormat })) setFeedback("storageError");
                }}>
                {dateFormats.map((format) => <MenuItem key={format} value={format}>{labels.clock.dates[format]}</MenuItem>)}
              </TextField>
            </Stack>
            <Divider />
            <Typography component="h3" variant="subtitle1" fontWeight={700}>{labels.manageDataSectionTitle}</Typography>
            <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
              <input ref={input} type="file" accept=".json,application/json" hidden onChange={readBackup} />
              <Button color="inherit" variant="outlined" startIcon={<UploadOutlined color="inherit" />} disabled={reading}
                onClick={() => input.current?.click()}>{labels.import}</Button>
              <Button color="inherit" variant="outlined" startIcon={<DownloadOutlined color="inherit" />}
                onClick={() => downloadBrowserData({ categories, websites })}>{labels.export}</Button>
            </Stack>
            {feedback && <Alert severity={feedback === "saved" ? "success" : "error"}>{feedback === "storageError" ? strings.common.storageError : labels[feedback]}</Alert>}
            <Divider />
            <Button color="error" variant="outlined" startIcon={<WarningAmberOutlined color="inherit" />}
              sx={{ alignSelf: "flex-start" }} disabled={reading} onClick={() => {
                setFeedback(null);
                setPending({ kind: "reset", data: defaultBrowserData });
              }}>{labels.resetData}</Button>
          </Stack>
        </DialogContent>
        <DialogActions><Button color="inherit" variant="outlined" onClick={close}>{strings.common.close}</Button></DialogActions>
      </Dialog>
      <Dialog open={Boolean(pending)} onClose={() => setPending(null)} maxWidth="xs" fullWidth
        aria-labelledby="settings-confirm-title" aria-describedby="settings-confirm-description">
        <DialogHeading id="settings-confirm-title" icon={pending?.kind === "reset" ? WarningAmberOutlined : UploadOutlined}
          danger={pending?.kind === "reset"}>
          {pending?.kind === "reset" ? labels.resetData : labels.import}
        </DialogHeading>
        <DialogContent>
          <DialogContentText id="settings-confirm-description">{labels.replaceWarning}</DialogContentText>
          {feedback === "storageError" && <Alert severity="error" sx={{ mt: 2 }}>{strings.common.storageError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={() => setPending(null)}>{strings.common.cancel}</Button>
          <Button variant="contained" color="error" onClick={applyReplacement}>{labels.replace}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
