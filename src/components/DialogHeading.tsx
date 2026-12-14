import { DialogTitle } from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";
import type { ReactNode } from "react";

interface DialogHeadingProps {
  id?: string;
  icon: SvgIconComponent;
  danger?: boolean;
  children: ReactNode;
}

export default function DialogHeading({ id, icon: Icon, danger, children }: DialogHeadingProps) {
  return (
    <DialogTitle id={id} className="dialog-heading">
      <Icon color={danger ? "error" : "primary"} aria-hidden="true" />
      <span>{children}</span>
    </DialogTitle>
  );
}
