"use client";

import { useState } from "react";
import type { SnackItem } from "@/data/snacks";

interface SnackCardProps {
  snack: SnackItem;
  categoryLabel: string;
  isPicked: boolean;
  eager?: boolean;
  cardRef?: (element: HTMLElement | null) => void;
}

export default function SnackCard({
  snack,
  categoryLabel,
  isPicked,
  eager = false,
  cardRef,
}: SnackCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article
      ref={cardRef}
      data-snack-id={snack.id}
      className={isPicked ? "snack-card is-picked" : "snack-card"}
    >
      {imageFailed ? (
        <div
          className="snack-img-fallback"
          role="img"
          aria-label={snack.alt}
        >
          <span className="snack-img-fallback-letter" aria-hidden="true">
            {snack.name.charAt(0)}
          </span>
        </div>
      ) : (
        <img
          className="snack-photo"
          src={snack.image}
          alt={snack.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      )}
      <span className="category-badge">{categoryLabel}</span>
      {isPicked ? (
        <span className="picked-badge">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            width="13"
            height="13"
          >
            <path
              fill="currentColor"
              d="M12 2c.7 5.1 2.1 8.9 10 10-7.9 1.1-9.3 4.9-10 10-.7-5.1-2.1-8.9-10-10C9.9 10.9 11.3 7.1 12 2Z"
            />
          </svg>
          Surprise pick
        </span>
      ) : null}
      <h2 className="snack-card-title">{snack.name}</h2>
      <div className="snack-card-content">
        <p className="snack-card-desc">{snack.description}</p>
        <ul className="tag-list" role="list">
          {snack.tags.map((tag) => (
            <li key={tag} className="tag-pill">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
