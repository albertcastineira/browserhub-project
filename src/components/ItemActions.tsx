import { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import {
  Button, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, IconButton, Menu, MenuItem,
} from "@mui/material";
import MoreHoriz from "@mui/icons-material/MoreHoriz";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutline";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import { useLanguage } from "../i18n/language";

export interface ItemActionsHandle {
  open: () => void;
}

interface ItemActionsProps {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
  onCopy?: () => void;
  deleteMessage: string;
}

export default forwardRef<ItemActionsHandle, ItemActionsProps>(function ItemActions(
  { name, onEdit, onDelete, onCopy, deleteMessage }, ref,
) {
  const { strings } = useLanguage();
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  useImperativeHandle(ref, () => ({ open: () => setMenuOpen(true) }), []);

  return (
    <>
      <IconButton ref={button} id={`${menuId}-trigger`} className="item-actions" size="small"
        aria-label={strings.common.actions(name)} aria-haspopup="menu"
        aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined}
        onClick={() => setMenuOpen(true)}>
        <MoreHoriz fontSize="small" />
      </IconButton>
      <Menu id={menuId} anchorEl={button.current} open={menuOpen} onClose={() => setMenuOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        MenuListProps={{ "aria-labelledby": `${menuId}-trigger` }}
        slotProps={{ paper: { className: "item-action-menu" } }}>
        {onCopy && (
          <MenuItem onClick={() => { setMenuOpen(false); onCopy(); }}>
            <ContentCopyOutlined fontSize="small" />{strings.website.copyLink}
          </MenuItem>
        )}
        <MenuItem onClick={() => { setMenuOpen(false); onEdit(); }}>
          <EditOutlined fontSize="small" />{strings.common.edit}
        </MenuItem>
        <MenuItem sx={{ color: "error.main" }} onClick={() => {
          setMenuOpen(false);
          setConfirming(true);
        }}>
          <DeleteOutline fontSize="small" color="error" />{strings.common.delete}
        </MenuItem>
      </Menu>
      <Dialog open={confirming} onClose={() => setConfirming(false)} fullWidth maxWidth="xs">
        <DialogTitle>{strings.common.deleteTitle(name)}</DialogTitle>
        <DialogContent><DialogContentText>{deleteMessage}</DialogContentText></DialogContent>
        <DialogActions>
          <Button autoFocus onClick={() => setConfirming(false)}>{strings.common.cancel}</Button>
          <Button color="error" variant="contained" onClick={() => { setConfirming(false); onDelete(); }}>
            {strings.common.delete}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});
