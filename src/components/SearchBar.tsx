import { useState, type FormEvent } from "react";
import { Button, InputBase } from "@mui/material";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import PlayCircleOutline from "@mui/icons-material/PlayCircleOutline";
import MapOutlined from "@mui/icons-material/MapOutlined";
import NewspaperOutlined from "@mui/icons-material/NewspaperOutlined";
import { openExternalUrlInNewTab } from "../utils/helpers";
import { SEARCH_TYPES, type SearchType } from "../utils/constants";
import { useLanguage } from "../i18n/language";
import SearchClock from "./SearchClock";
import type { ClockPreferences } from "../domain/clockPreferences";

const modes = [
  { type: SEARCH_TYPES.DEFAULT, key: "web", Icon: SearchOutlined, params: {} },
  { type: SEARCH_TYPES.IMAGES, key: "images", Icon: ImageOutlined, params: { udm: "2" } },
  { type: SEARCH_TYPES.VIDEOS, key: "videos", Icon: PlayCircleOutline, params: { udm: "7" } },
  { type: SEARCH_TYPES.MAPS, key: "maps", Icon: MapOutlined, params: {} },
  { type: SEARCH_TYPES.NEWS, key: "news", Icon: NewspaperOutlined, params: { tbm: "nws" } },
] as const;

export default function SearchBar({ clock }: { clock: ClockPreferences }) {
  const { strings } = useLanguage();
  const [searchType, setSearchType] = useState<SearchType>(SEARCH_TYPES.DEFAULT);
  const [query, setQuery] = useState("");
  const mode = modes.find(({ type }) => type === searchType) ?? modes[0];

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;

    const path = searchType === SEARCH_TYPES.MAPS ? "maps" : "search";
    const url = new URL(path, "https://www.google.com/");
    url.search = new URLSearchParams({ q: term, ...mode.params }).toString();
    openExternalUrlInNewTab(url.href);
  }

  return (
    <section className="search-panel" aria-labelledby="search-title">
      <div className="search-header">
        <h1 id="search-title">{strings.search.title}</h1>
        <SearchClock {...clock} />
      </div>
      <div className="search-content">
        <form className="search-form" role="search" onSubmit={search}>
          <InputBase type="search" placeholder={strings.search.placeholders[mode.key]}
            inputProps={{ "aria-label": strings.search.placeholders[mode.key] }}
            autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
          <Button className="search-submit" type="submit" variant="contained" endIcon={<ArrowForwardRounded />}>
            {strings.search.submit}
          </Button>
        </form>
        <div className="search-modes" role="group" aria-label={strings.search.modeLabel}>
          {modes.map(({ type, key, Icon }) => (
            <Button key={type} startIcon={<Icon />} aria-pressed={searchType === type}
              onClick={() => setSearchType(type)}>{strings.search.modes[key]}</Button>
          ))}
        </div>
      </div>
    </section>
  );
}
