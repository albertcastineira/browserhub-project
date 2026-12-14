import { useContext, useRef, useState } from "react";
import { Button, IconButton, InputAdornment, TextField } from "@mui/material";
import Add from "@mui/icons-material/Add";
import CloseRounded from "@mui/icons-material/CloseRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import BookmarkBorderRounded from "@mui/icons-material/BookmarkBorderRounded";
import Website from "./Website";
import { GlobalContext } from "../context/GlobalContext";
import { filterWebsitesByText } from "../context/websiteState";
import { ALL_CATEGORY_ID, FORM_MODES, NEW_WEBSITE_ID } from "../utils/constants";
import { useLanguage } from "../i18n/language";

export default function WebsiteList() {
  const { strings } = useLanguage();
  const {
    categories, selectedCategory, filteredWebsites, setWebsiteFormOpen,
    setWebsiteFormMode, setCurrentWebsiteId, deleteWebsite,
  } = useContext(GlobalContext);
  const [filter, setFilter] = useState("");
  const filterInput = useRef<HTMLInputElement>(null);
  const visibleWebsites = filterWebsitesByText(filteredWebsites, filter);
  const categoryName = selectedCategory === ALL_CATEGORY_ID
    ? strings.category.all
    : categories.find(({ id }) => id === selectedCategory)?.name;

  function openForm(id: string) {
    setWebsiteFormMode(id === NEW_WEBSITE_ID ? FORM_MODES.CREATE : FORM_MODES.EDIT);
    setCurrentWebsiteId(id);
    setWebsiteFormOpen(true);
  }

  return (
    <section className="website-section" aria-labelledby="websites-title">
      <div className="website-heading">
        <div>
          <h2 id="websites-title">{categoryName}</h2>
          <p role="status">{strings.website.count(visibleWebsites.length)}</p>
        </div>
        <div className="website-toolbar">
          <TextField type="search" size="small" className="bookmark-filter" inputRef={filterInput}
            placeholder={strings.website.filter} value={filter}
            onChange={(event) => setFilter(event.target.value)}
            slotProps={{
              htmlInput: { "aria-label": strings.website.filter },
              input: {
                startAdornment: (
                  <InputAdornment className="bookmark-filter-icon" position="start" disablePointerEvents>
                    <SearchRounded aria-hidden="true" />
                  </InputAdornment>
                ),
                endAdornment: filter && (
                  <InputAdornment position="end">
                    <IconButton size="small" aria-label={strings.website.clearFilter} onClick={() => {
                      setFilter("");
                      filterInput.current?.focus();
                    }}>
                      <CloseRounded fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }} />
          <Button variant="contained" startIcon={<Add />} onClick={() => openForm(NEW_WEBSITE_ID)}>
            {strings.website.createButton}
          </Button>
        </div>
      </div>
      {visibleWebsites.length ? (
        <ul className="website-grid">
          {visibleWebsites.map((website) => (
            <Website key={website.id} name={website.name} url={website.url}
              onEdit={() => openForm(website.id)} onDelete={() => deleteWebsite(website.id)} />
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <BookmarkBorderRounded />
          <p>{filter.trim() ? strings.website.noMatches : strings.website.emptyState}</p>
        </div>
      )}
    </section>
  );
}
