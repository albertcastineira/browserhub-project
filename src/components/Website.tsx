import { useRef, useState } from "react";
import { Snackbar } from "@mui/material";
import ItemActions, { type ItemActionsHandle } from "./ItemActions";
import WebsiteIcon from "./WebsiteIcon";
import { normalizeExternalUrl } from "../utils/helpers";
import { useLanguage } from "../i18n/language";

interface WebsiteProps {
  name: string;
  url: string;
  onDelete: () => void;
  onEdit: () => void;
}

export default function Website({ name, url, onDelete, onEdit }: WebsiteProps) {
  const { strings } = useLanguage();
  const actions = useRef<ItemActionsHandle>(null);
  const href = normalizeExternalUrl(url);
  const [copyStatus, setCopyStatus] = useState<"copied" | "copyError" | null>(null);
  const host = href ? new URL(href).hostname.replace(/^www\./, "") : "";
  const displayAddress = host || url;
  const details = (
    <>
      <WebsiteIcon host={host} />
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
    <li className="website-card" onContextMenu={(event) => {
      event.preventDefault();
      actions.current?.open();
    }}>
      <div className="site-card-top">
        {href ? (
          <a className="site-link" href={href} target="_blank" rel="noopener noreferrer"
            aria-label={strings.website.open(name)}>
            {details}
          </a>
        ) : <div className="site-link">{details}</div>}
        <ItemActions ref={actions} name={name} onEdit={onEdit} onDelete={onDelete}
          onCopy={href ? () => void copyLink(href) : undefined}
          deleteMessage={strings.website.deleteMessage} />
      </div>
      <Snackbar open={copyStatus !== null} autoHideDuration={3500}
        onClose={(_, reason) => { if (reason !== "clickaway") setCopyStatus(null); }}
        message={copyStatus ? strings.website[copyStatus] : undefined} />
    </li>
  );
}
