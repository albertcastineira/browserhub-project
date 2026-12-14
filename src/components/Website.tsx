import { useRef } from "react";
import OpenInNewRounded from "@mui/icons-material/OpenInNewRounded";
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
            <OpenInNewRounded aria-hidden="true" />
          </a>
        ) : <div className="site-link">{details}</div>}
        <ItemActions ref={actions} name={name} onEdit={onEdit} onDelete={onDelete}
          deleteMessage={strings.website.deleteMessage} />
      </div>
    </li>
  );
}
