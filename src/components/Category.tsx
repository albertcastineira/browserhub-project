import { useRef } from "react";
import { ButtonBase } from "@mui/material";
import GridViewRounded from "@mui/icons-material/GridViewRounded";
import FolderOpenOutlined from "@mui/icons-material/FolderOpenOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import ItemActions, { type ItemActionsHandle } from "./ItemActions";
import { ALL_CATEGORY_ID } from "../utils/constants";
import { useLanguage } from "../i18n/language";

interface CategoryProps {
  name: string;
  id: string;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

export default function Category({ name, id, active, onSelect, onEdit, onDelete }: CategoryProps) {
  const { strings } = useLanguage();
  const actions = useRef<ItemActionsHandle>(null);
  const isAll = id === ALL_CATEGORY_ID;

  return (
    <li className="category-row" data-active={active} onContextMenu={(event) => {
      if (actions.current) {
        event.preventDefault();
        actions.current.open();
      }
    }}>
      <ButtonBase className="category-select" onClick={onSelect} aria-current={active ? "true" : undefined}>
        {isAll ? <GridViewRounded fontSize="small" /> : active ? <FolderOpenOutlined fontSize="small" /> : <FolderOutlined fontSize="small" />}
        <span>{isAll ? strings.category.all : name}</span>
      </ButtonBase>
      {!isAll && (
        <ItemActions ref={actions} name={name} onEdit={onEdit} onDelete={onDelete}
          deleteMessage={strings.category.deleteMessage} />
      )}
    </li>
  );
}
