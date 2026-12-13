"use client";

import { useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  CATEGORY_COUNTS,
  getSnacksByCategory,
  pickRandomSnack,
} from "@/data/snacks";
import type { Category, CategoryFilter } from "@/data/snacks";
import SnackCard from "./SnackCard";

function categoryLabel(key: Category): string {
  return CATEGORIES.find((category) => category.key === key)?.label ?? key;
}

export default function SnackExplorer() {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState({ text: "", seq: 0 });

  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const announcementSeq = useRef(0);

  const filtered = useMemo(
    () => getSnacksByCategory(activeFilter),
    [activeFilter],
  );

  const filterLower =
    activeFilter === "all"
      ? null
      : categoryLabel(activeFilter).toLowerCase();
  const resultText = filterLower
    ? `Showing ${filtered.length} ${filterLower} snacks`
    : `Showing ${filtered.length} snacks`;

  const countsSummary = `${CATEGORY_COUNTS.all} snacks on the stand today — ${CATEGORIES.filter(
    (category) => category.key !== "all",
  )
    .map(
      (category) =>
        `${CATEGORY_COUNTS[category.key]} ${category.label.toLowerCase()}`,
    )
    .join(", ")}.`;

  function announce(text: string) {
    announcementSeq.current += 1;
    setAnnouncement({ text, seq: announcementSeq.current });
  }

  function handleFilterChange(filter: CategoryFilter) {
    setActiveFilter(filter);
    setHighlightedId(null);
    const count = CATEGORY_COUNTS[filter];
    const label =
      filter === "all"
        ? "snacks"
        : `${categoryLabel(filter).toLowerCase()} snacks`;
    announce(`Showing ${count} ${label}`);
  }

  function handleSurprise() {
    if (filtered.length === 0) {
      return;
    }
    const pick = pickRandomSnack(filtered, {
      excludeId: highlightedId ?? undefined,
    });
    if (!pick) {
      return;
    }
    setHighlightedId(pick.id);
    announce(`Surprise pick: ${pick.name}`);

    requestAnimationFrame(() => {
      const element = cardRefs.current.get(pick.id);
      if (!element) {
        return;
      }
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        element.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "nearest",
        });
      } catch {
        // Scrolling is a nicety; the highlight and announcement still land.
      }
    });
  }

  function setCardElement(id: string, element: HTMLElement | null) {
    if (element) {
      cardRefs.current.set(id, element);
    } else {
      cardRefs.current.delete(id);
    }
  }

  return (
    <>
      <a className="skip-link" href="#snack-options">
        Skip to snack options
      </a>
      <header className="site-header page-shell">
        <h1 className="site-title">Snack Quest</h1>
        <p className="intro">
          Browse the stand, filter by mood, or let fate pick your next bite.
        </p>
        <p className="counts-line">{countsSummary}</p>
      </header>

      <main id="snack-options" tabIndex={-1} className="page-shell site-main">
        <div className="controls">
          <div
            className="filter-group"
            role="group"
            aria-label="Filter snacks by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = category.key === activeFilter;
              const count = CATEGORY_COUNTS[category.key];
              const announceLabel =
                category.key === "all"
                  ? "all"
                  : category.label.toLowerCase();
              return (
                <button
                  key={category.key}
                  type="button"
                  className={isActive ? "filter-btn is-active" : "filter-btn"}
                  aria-pressed={isActive}
                  aria-label={`Show ${announceLabel} snacks, ${count} items`}
                  onClick={() => handleFilterChange(category.key)}
                >
                  {`${category.label} · ${count}`}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="surprise-btn"
            onClick={handleSurprise}
            disabled={filtered.length === 0}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              width="18"
              height="18"
            >
              <path
                fill="currentColor"
                d="M12 2c.7 5.1 2.1 8.9 10 10-7.9 1.1-9.3 4.9-10 10-.7-5.1-2.1-8.9-10-10C9.9 10.9 11.3 7.1 12 2Z"
              />
            </svg>
            Surprise me
          </button>
        </div>

        <p className="result-count">{resultText}</p>
        {filtered.length === 0 ? (
          <p className="surprise-hint">
            No snacks to pick from in this category — choose another filter to
            use Surprise me.
          </p>
        ) : null}

        <p role="status" className="visually-hidden">
          <span key={announcement.seq}>{announcement.text}</span>
        </p>

        {filtered.length > 0 ? (
          <div className="snack-grid">
            {filtered.map((snack, index) => (
              <SnackCard
                key={snack.id}
                snack={snack}
                categoryLabel={categoryLabel(snack.category)}
                isPicked={snack.id === highlightedId}
                eager={index < 3}
                cardRef={(element) => setCardElement(snack.id, element)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2 className="empty-state-title">Nothing on the stand here</h2>
            <p className="empty-state-text">
              This category is empty right now. Show everything and pick from
              the full stand.
            </p>
            <button
              type="button"
              className="filter-btn"
              onClick={() => handleFilterChange("all")}
            >
              Show all snacks
            </button>
          </div>
        )}
      </main>

      <footer className="site-footer page-shell">
        <p>
          Data served from <a href="/get">GET /get</a> · Images: see
          docs/image-sources.md
        </p>
      </footer>
    </>
  );
}
