import { useRef, useState } from "react";
import { Snackbar } from "@mui/material";
import ItemActions, { type ItemActionsHandle } from "./ItemActions";
import WebsiteIcon from "./WebsiteIcon";
import { normalizeExternalUrl } from "../utils/helpers";
import { useLanguage } from "../i18n/language";
import type { WebsiteIconChoice } from "../domain/websiteIcons";

interface WebsiteProps {
  id: string;
  name: string;
  url: string;
  icon?: WebsiteIconChoice;
  onDelete: () => void;
  onEdit: () => void;
  onMove?: () => void;
  moving: boolean;
  dragOffset: { x: number; y: number } | null;
  dropSide?: "before" | "after";
}

export default function Website({ id, name, url, icon, onDelete, onEdit, onMove, moving, dragOffset, dropSide }: WebsiteProps) {
  const { strings } = useLanguage();
  const actions = useRef<ItemActionsHandle>(null);
  const href = normalizeExternalUrl(url);
  const [copyStatus, setCopyStatus] = useState<"copied" | "copyError" | null>(null);
  const host = href ? new URL(href).hostname.replace(/^www\./, "") : "";
  const displayAddress = host || url;
  const details = (
    <>
      <WebsiteIcon host={host} choice={icon} />
      <span className="site-details">
        <strong title={name}>{name}</strong>
        <span title={href ?? url}>{displayAddress}</span>
      </span>
    </>
  );

  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("copyError");
    }
  }

  return (
    <li className="website-card" data-website-id={id} data-moving={moving || undefined}
      data-drop-side={dropSide} data-dragging={Boolean(dragOffset) || undefined}
      style={dragOffset ? { transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)` } : undefined}
      tabIndex={moving ? -1 : undefined} onContextMenu={(event) => {
      if (moving) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      actions.current?.open();
    }}>
      <div className="site-card-top">
        {href ? (
          <a className="site-link" href={moving ? undefined : href} target="_blank" rel="noopener noreferrer"
            draggable={false}
            aria-label={strings.website.open(name)}>
            {details}
          </a>
        ) : <div className="site-link">{details}</div>}
        <ItemActions ref={actions} name={name} onEdit={onEdit} onDelete={onDelete} onMove={onMove}
          onCopy={href ? () => void copyLink(href) : undefined}
          deleteMessage={strings.website.deleteMessage} />
      </div>
      <Snackbar open={copyStatus !== null} autoHideDuration={3500}
        onClose={(_, reason) => { if (reason !== "clickaway") setCopyStatus(null); }}
        message={copyStatus ? strings.website[copyStatus] : undefined} />
    </li>
  );
}
