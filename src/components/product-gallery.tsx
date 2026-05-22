"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { imageUrl } from "@/lib/utils";

type Image = { id: bigint; path: string };

export function ProductGallery({ images }: { images: Image[] }) {
  const imgs = images.filter((i) => i.path);
  const [active, setActive] = useState(0);

  if (imgs.length === 0) {
    return (
      <div className="prod-gallery">
        <div className="prod-gallery__main prod-gallery__main--empty">
          <span>Lumi Beauty</span>
        </div>
      </div>
    );
  }

  const current = imgs[active];
  const currentUrl = imageUrl(current.path);

  function prev() {
    setActive((i) => (i - 1 + imgs.length) % imgs.length);
  }

  function next() {
    setActive((i) => (i + 1) % imgs.length);
  }

  return (
    <div className="prod-gallery">
      {imgs.length > 1 ? (
        <button
          type="button"
          className="prod-gallery__arrow prod-gallery__arrow--prev"
          onClick={prev}
          aria-label="Ảnh trước"
        >
          <ChevronLeft size={20} />
        </button>
      ) : null}

      <div className="prod-gallery__main">
        {currentUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentUrl}
            alt={`Ảnh ${active + 1}`}
            className="prod-gallery__main-img"
          />
        ) : null}
        {imgs.length > 1 && (
          <div className="prod-gallery__counter" aria-hidden>
            {active + 1} / {imgs.length}
          </div>
        )}
      </div>

      {imgs.length > 1 ? (
        <button
          type="button"
          className="prod-gallery__arrow prod-gallery__arrow--next"
          onClick={next}
          aria-label="Ảnh sau"
        >
          <ChevronRight size={20} />
        </button>
      ) : null}

      {imgs.length > 1 && (
        <div className="prod-gallery__thumbs" role="list">
          {imgs.map((img, i) => {
            const url = imageUrl(img.path);
            return (
              <button
                key={img.id.toString()}
                type="button"
                className={`prod-gallery__thumb ${i === active ? "is-active" : ""}`}
                onClick={() => setActive(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                role="listitem"
              >
                {url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={url} alt="" />
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
