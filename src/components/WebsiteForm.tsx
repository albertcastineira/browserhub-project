import { useContext, useState, type FormEvent } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from "@mui/material";
import { GlobalContext } from "../context/GlobalContext";
import { EMPTY_WEBSITE } from "../context/defaultValues";
import { getFallbackCategoryId } from "../context/websiteState";
import { ALL_CATEGORY_ID, NEW_WEBSITE_ID } from "../utils/constants";
import { normalizeExternalUrl } from "../utils/helpers";
import { useLanguage } from "../i18n/language";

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
      <DialogTitle>{strings.website.dialogTitle(websiteFormMode)}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <TextField id="website-name" label={strings.website.name} autoFocus required
            value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            autoComplete="off" error={submitted && !name}
            helperText={submitted && !name ? strings.common.nameError : undefined} />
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
