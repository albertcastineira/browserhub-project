import { useContext, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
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
    setWebsiteFormMode, setCurrentWebsiteId, deleteWebsite, moveWebsite,
  } = useContext(GlobalContext);
  const [filter, setFilter] = useState("");
  const filterInput = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const pointer = useRef<{
    id: number;
    startX: number;
    startY: number;
    startScroll: number;
    position: { x: number; y: number } | null;
  } | null>(null);
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [moveStatus, setMoveStatus] = useState("");
  const visibleWebsites = filterWebsitesByText(filteredWebsites, filter);
  const movingIndex = visibleWebsites.findIndex(({ id }) => id === movingId);
  const targetIndex = visibleWebsites.findIndex(({ id }) => id === targetId);
  const categoryName = selectedCategory === ALL_CATEGORY_ID
    ? strings.category.all
    : categories.find(({ id }) => id === selectedCategory)?.name;

  function openForm(id: string) {
    setWebsiteFormMode(id === NEW_WEBSITE_ID ? FORM_MODES.CREATE : FORM_MODES.EDIT);
    setCurrentWebsiteId(id);
    setWebsiteFormOpen(true);
  }

  useEffect(() => {
    pointer.current = null;
    setOffset(null);
    setMovingId(null);
    setTargetId(null);
    setMoveStatus("");
  }, [selectedCategory, filter]);

  useEffect(() => {
    if (movingId) grid.current?.querySelector<HTMLElement>('[data-moving="true"]')?.focus();
  }, [movingId]);

  useEffect(() => () => { pointer.current = null; }, []);

  function finishMove(destination?: string) {
    const source = movingId;
    if (source && destination && source !== destination && moveWebsite(source, destination, filter)) {
      const position = visibleWebsites.findIndex(({ id }) => id === destination) + 1;
      setMoveStatus(strings.website.movePosition(position, visibleWebsites.length));
    }
    pointer.current = null;
    setOffset(null);
    setMovingId(null);
    setTargetId(null);
    if (source) requestAnimationFrame(() => {
      grid.current?.querySelector<HTMLElement>(`[data-website-id="${CSS.escape(source)}"] .item-actions`)?.focus();
    });
  }

  function cardAt(element: Element | null) {
    const card = element?.closest<HTMLElement>(".website-card");
    return card?.parentElement === grid.current ? card?.dataset.websiteId : undefined;
  }

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    if (!movingId || event.button !== 0 || !event.isPrimary
      || !(event.target instanceof Element) || cardAt(event.target) !== movingId
      || event.target.closest("button")) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const active: NonNullable<typeof pointer.current> = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      startScroll: window.scrollY, position: null,
    };
    pointer.current = active;

    function scrollNearEdge() {
      if (pointer.current !== active) return;
      if (active.position) {
        const { y } = active.position;
        const edge = 56;
        const amount = y < edge ? -10 : y > window.innerHeight - edge ? 10 : 0;
        const previousScroll = window.scrollY;
        if (amount) window.scrollBy({ top: amount, behavior: "instant" });
        if (window.scrollY !== previousScroll) updateDrag(active, active.position);
      }
      requestAnimationFrame(scrollNearEdge);
    }

    requestAnimationFrame(scrollNearEdge);
  }

  function updateDrag(start: NonNullable<typeof pointer.current>, position: { x: number; y: number }) {
    setOffset({
      x: position.x - start.startX,
      y: position.y - start.startY + window.scrollY - start.startScroll,
    });
    setTargetId(cardAt(document.elementFromPoint(position.x, position.y)) ?? movingId);
  }

  function drag(event: PointerEvent<HTMLUListElement>) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    start.position = { x: event.clientX, y: event.clientY };
    updateDrag(start, start.position);
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    finishMove(cardAt(document.elementFromPoint(event.clientX, event.clientY)));
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLUListElement>) {
    if (!movingId || !(event.target instanceof HTMLElement) || event.target.dataset.websiteId !== movingId) return;
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault();
      finishMove(event.key === "Enter" ? targetId ?? undefined : undefined);
      return;
    }
    const previous = event.key === "ArrowLeft" || event.key === "ArrowUp";
    if (!previous && event.key !== "ArrowRight" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const next = (targetIndex < 0 ? movingIndex : targetIndex) + (previous ? -1 : 1);
    if (visibleWebsites[next]) setTargetId(visibleWebsites[next].id);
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
      {movingIndex >= 0 && (
        <div className="website-move-controls">
          <span>{strings.website.moveHint}</span>
          <Button size="small" color="inherit" variant="outlined" onClick={() => finishMove()}>{strings.common.cancel}</Button>
        </div>
      )}
      <span className="website-move-status" role="status">
        {movingIndex >= 0
          ? `${strings.website.moveHint} ${strings.website.movePosition((targetIndex < 0 ? movingIndex : targetIndex) + 1, visibleWebsites.length)}`
          : moveStatus}
      </span>
      {visibleWebsites.length ? (
        <ul className="website-grid" ref={grid} onKeyDown={moveWithKeyboard}
          onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag}
          onPointerCancel={(event) => { if (pointer.current?.id === event.pointerId) finishMove(); }}
          onLostPointerCapture={(event) => { if (pointer.current?.id === event.pointerId) finishMove(); }}>
          {visibleWebsites.map((website, index) => (
            <Website key={website.id} id={website.id} name={website.name} url={website.url} icon={website.icon}
              moving={index === movingIndex} dragOffset={index === movingIndex ? offset : null}
              dropSide={index === targetIndex && index !== movingIndex ? (index < movingIndex ? "before" : "after") : undefined}
              onMove={visibleWebsites.length > 1 ? () => {
                setMoveStatus("");
                setTargetId(website.id);
                setMovingId(website.id);
              } : undefined}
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
