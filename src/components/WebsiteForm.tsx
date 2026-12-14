import { useContext, useState, type FormEvent } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, MenuItem, Stack, TextField } from "@mui/material";
import BookmarkAddOutlined from "@mui/icons-material/BookmarkAddOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DialogHeading from "./DialogHeading";
import { GlobalContext } from "../context/GlobalContext";
import { EMPTY_WEBSITE } from "../context/defaultValues";
import { getFallbackCategoryId } from "../context/websiteState";
import { ALL_CATEGORY_ID, NEW_WEBSITE_ID } from "../utils/constants";
import { normalizeExternalUrl } from "../utils/helpers";
import { useLanguage } from "../i18n/language";
import { isWebsiteIconChoice, websiteIconChoices } from "../domain/websiteIcons";
import WebsiteIcon from "./WebsiteIcon";

export default function WebsiteForm() {
  const { websiteFormOpen, currentWebsiteId } = useContext(GlobalContext);
  return websiteFormOpen ? <WebsiteEditor key={currentWebsiteId} /> : null;
}

function WebsiteEditor() {
  const { strings } = useLanguage();
  const { setWebsiteFormOpen, websiteFormMode, categories, selectedCategory,
    createWebsite, currentWebsiteId, findWebsite, updateWebsite } = useContext(GlobalContext);
  const selectable = categories.filter(({ id }) => id !== ALL_CATEGORY_ID);
  const [draft, setDraft] = useState(() => findWebsite(currentWebsiteId) ?? {
    ...EMPTY_WEBSITE,
    categoryId: selectedCategory === ALL_CATEGORY_ID ? getFallbackCategoryId(categories) : selectedCategory,
  });
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const close = () => setWebsiteFormOpen(false);
  const name = draft.name.trim();
  const url = normalizeExternalUrl(draft.url);
  const host = url ? new URL(url).hostname.replace(/^www\./, "") : "";

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!name || !url) return;
    const updated = { ...draft, name, url };
    const success = currentWebsiteId === NEW_WEBSITE_ID
      ? createWebsite(updated)
      : updateWebsite(currentWebsiteId, updated);
    if (success) close();
    else setSaveError(true);
  }

  return (
    <Dialog open onClose={close} maxWidth="xs" fullWidth
      PaperProps={{ component: "form", noValidate: true, onSubmit: save }}>
      <DialogHeading icon={currentWebsiteId === NEW_WEBSITE_ID ? BookmarkAddOutlined : EditOutlined}>
        {strings.website.dialogTitle(websiteFormMode)}
      </DialogHeading>
      <DialogContent>
        <Stack spacing={2}>
          <TextField id="website-name" label={strings.website.name} autoFocus required
            value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            autoComplete="off" error={submitted && !name}
            helperText={submitted && !name ? strings.common.nameError : undefined} />
          <TextField select id="website-icon" label={strings.website.icon} value={draft.icon ?? ""}
            onChange={(event) => {
              const choice = event.target.value;
              setDraft({ ...draft, icon: isWebsiteIconChoice(choice) ? choice : undefined });
            }}
            slotProps={{
              inputLabel: { shrink: true },
              select: { displayEmpty: true, MenuProps: { slotProps: { paper: { sx: { maxHeight: "min(360px, calc(100dvh - 48px))" } } } } },
            }}>
            <MenuItem value="">
              <span className="website-icon-option">
                <WebsiteIcon host={host} />{strings.website.automaticIcon}
              </span>
            </MenuItem>
            {websiteIconChoices.map((choice) => (
              <MenuItem value={choice} key={choice}>
                <span className="website-icon-option">
                  <WebsiteIcon host="" choice={choice} />{strings.website.icons[choice]}
                </span>
              </MenuItem>
            ))}
          </TextField>
          <TextField id="website-url" label={strings.website.url} required
            placeholder="https://example.com" value={draft.url}
            onChange={(event) => setDraft({ ...draft, url: event.target.value })}
            slotProps={{ htmlInput: { inputMode: "url" } }}
            error={submitted && !url} helperText={submitted && !url ? strings.website.urlError : undefined} />
          <TextField select id="website-category" label={strings.category.name}
            value={draft.categoryId} disabled={!selectable.length}
            onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })}>
            <MenuItem value={ALL_CATEGORY_ID}>{strings.website.uncategorized}</MenuItem>
            {selectable.map(({ id, name }) => <MenuItem key={id} value={id}>{name}</MenuItem>)}
          </TextField>
          {saveError && <Alert severity="error">{strings.common.storageError}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{strings.common.cancel}</Button>
        <Button type="submit" variant="contained">{strings.common.save}</Button>
      </DialogActions>
    </Dialog>
  );
}
