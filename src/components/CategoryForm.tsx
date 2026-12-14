import { useContext, useState, type FormEvent } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, TextField } from "@mui/material";
import CreateNewFolderOutlined from "@mui/icons-material/CreateNewFolderOutlined";
import DriveFileRenameOutline from "@mui/icons-material/DriveFileRenameOutline";
import DialogHeading from "./DialogHeading";
import { GlobalContext } from "../context/GlobalContext";
import { useLanguage } from "../i18n/language";

export default function CategoryForm() {
  const { categoryFormOpen, currentCategoryId } = useContext(GlobalContext);
  return categoryFormOpen ? <CategoryEditor key={currentCategoryId} /> : null;
}

function CategoryEditor() {
  const { strings } = useLanguage();
  const { currentCategoryId, findCategory, createCategory, updateCategory,
    setCategoryFormOpen, categoryFormMode } = useContext(GlobalContext);
  const [name, setName] = useState(() => findCategory(currentCategoryId)?.name ?? "");
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const close = () => setCategoryFormOpen(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const cleanName = name.trim();
    if (!cleanName) return;

    const success = currentCategoryId
      ? updateCategory(currentCategoryId, { name: cleanName })
      : createCategory({ id: "", name: cleanName });
    if (success) close();
    else setSaveError(true);
  }

  return (
    <Dialog open onClose={close} maxWidth="xs" fullWidth
      PaperProps={{ component: "form", noValidate: true, onSubmit: save }}>
      <DialogHeading icon={currentCategoryId ? DriveFileRenameOutline : CreateNewFolderOutlined}>
        {strings.category.dialogTitle(categoryFormMode)}
      </DialogHeading>
      <DialogContent>
        <TextField id="category-name" autoFocus required fullWidth margin="dense"
          label={strings.category.name} placeholder={strings.category.placeholder}
          value={name} onChange={(event) => setName(event.target.value)} autoComplete="off"
          error={submitted && !name.trim()}
          helperText={submitted && !name.trim() ? strings.common.nameError : undefined} />
        {saveError && <Alert severity="error">{strings.common.storageError}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{strings.common.cancel}</Button>
        <Button type="submit" variant="contained">{strings.common.save}</Button>
      </DialogActions>
    </Dialog>
  );
}
