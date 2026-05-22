"use client";

import { swatchColorsFromVariants } from "@/lib/utils";

import { useCallback, useMemo, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type ShopCategoryNavSerial = {
  slug: string;
  name: string;
  children: Array<{ slug: string; name: string }>;
};

function parseList(param: string | null) {
  if (!param) return [];
  return [...new Set(param.split(",").map((s) => s.trim()).filter(Boolean))];
}

function joinList(list: string[]) {
  return [...new Set(list)].filter(Boolean).join(",");
}

function useShopQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const push = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams.toString());
      mutate(next);
      next.delete("page");
      const q = next.toString();
      startTransition(() => {
        router.push(q ? `${pathname}?${q}` : pathname);
      });
    },
    [pathname, router, searchParams],
  );

  const cats = useMemo(() => parseList(searchParams.get("cats")), [searchParams]);
  const colors = useMemo(() => parseList(searchParams.get("colors")), [searchParams]);
  const sizes = useMemo(() => parseList(searchParams.get("sizes")), [searchParams]);
  const priceMin = searchParams.get("priceMin");
  const priceMax = searchParams.get("priceMax");

  return { push, cats, colors, sizes, priceMin, priceMax, pending };
}

export function ShopPlpCategoryFilter({
  tree,
  counts,
}: {
  tree: ShopCategoryNavSerial[];
  counts: Record<string, number>;
}) {
  const { push, cats, pending } = useShopQuery();

  const toggle = (slug: string) => {
    push((p) => {
      const set = new Set(parseList(p.get("cats")));
      if (set.has(slug)) set.delete(slug);
      else set.add(slug);
      const s = joinList([...set]);
      if (s) p.set("cats", s);
      else p.delete("cats");
    });
  };

  return (
    <div className="shop-filter-block">
      <h3 className="shop-filter-block__title">Danh mục</h3>
      <ul className="shop-filter-cat">
        {tree.map((cat) => {
          const cParent = counts[cat.slug] ?? 0;
          const hasKids = cat.children.length > 0;
          return (
            <li key={cat.slug} className="shop-filter-cat__item">
              <label className="shop-filter-cat__row">
                <input
                  type="checkbox"
                  checked={cats.includes(cat.slug)}
                  disabled={pending}
                  onChange={() => toggle(cat.slug)}
                />
                <span className="shop-filter-cat__name">{cat.name}</span>
                <span className="shop-filter-cat__count">({cParent})</span>
              </label>
              {hasKids ? (
                <details className="shop-filter-cat__subwrap">
                  <summary className="shop-filter-cat__more" aria-label="Danh mục con">
                    +
                  </summary>
                  <ul className="shop-filter-cat__sub">
                    {cat.children.map((ch) => (
                      <li key={ch.slug}>
                        <label className="shop-filter-cat__row shop-filter-cat__row--sub">
                          <input
                            type="checkbox"
                            checked={cats.includes(ch.slug)}
                            disabled={pending}
                            onChange={() => toggle(ch.slug)}
                          />
                          <span>{ch.name}</span>
                          <span className="shop-filter-cat__count">
                            ({counts[ch.slug] ?? 0})
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ShopPlpPriceFilter({
  bounds,
}: {
  bounds: { min: number; max: number };
}) {
  const { push, priceMin, priceMax, pending } = useShopQuery();
  const min = bounds.min;
  const max = Math.max(bounds.max, min + 1);
  const curMin = priceMin != null ? Number(priceMin) : min;
  const curMax = priceMax != null ? Number(priceMax) : max;
  const lo = Number.isFinite(curMin) ? Math.min(Math.max(curMin, min), max) : min;
  const hi = Number.isFinite(curMax) ? Math.min(Math.max(curMax, min), max) : max;
  const [a, b] = lo <= hi ? [lo, hi] : [hi, lo];

  return (
    <div className="shop-filter-block">
      <h3 className="shop-filter-block__title">Giá</h3>
      <div className="shop-filter-price">
        <div className="shop-filter-price__values">
          <span>{a.toLocaleString("vi-VN")} đ</span>
          <span>—</span>
          <span>{b.toLocaleString("vi-VN")} đ</span>
        </div>
        <div className="shop-filter-price__ranges">
          <label className="sr-only" htmlFor="plp-pmin">
            Giá tối thiểu
          </label>
          <input
            id="plp-pmin"
            type="range"
            min={min}
            max={max}
            value={a}
            disabled={pending}
            onChange={(e) => {
              const v = Number(e.target.value);
              push((p) => {
                const hiNow = priceMax != null ? Number(priceMax) : max;
                const fixedHi = Number.isFinite(hiNow) ? hiNow : max;
                const nextLo = Math.min(v, fixedHi);
                p.set("priceMin", String(nextLo));
                p.set("priceMax", String(fixedHi));
              });
            }}
            className="shop-filter-price__range"
          />
          <label className="sr-only" htmlFor="plp-pmax">
            Giá tối đa
          </label>
          <input
            id="plp-pmax"
            type="range"
            min={min}
            max={max}
            value={b}
            disabled={pending}
            onChange={(e) => {
              const v = Number(e.target.value);
              push((p) => {
                const loNow = priceMin != null ? Number(priceMin) : min;
                const fixedLo = Number.isFinite(loNow) ? loNow : min;
                const nextHi = Math.max(v, fixedLo);
                p.set("priceMin", String(fixedLo));
                p.set("priceMax", String(nextHi));
              });
            }}
            className="shop-filter-price__range"
          />
        </div>
      </div>
    </div>
  );
}

function facetToggle(
  param: "colors" | "sizes",
  label: string,
  push: (mutate: (p: URLSearchParams) => void) => void,
  current: string[],
) {
  push((p) => {
    const set = new Set(current);
    if (set.has(label)) set.delete(label);
    else set.add(label);
    const s = joinList([...set]);
    if (s) p.set(param, s);
    else p.delete(param);
  });
}

export function ShopPlpColorFilter({
  items,
}: {
  items: Array<{ label: string; count: number }>;
}) {
  const { push, colors, pending } = useShopQuery();
  if (!items.length) return null;

  const swatchFor = (label: string): string => {
    const c = swatchColorsFromVariants([{ optionValues: { Màu: label } }], 1);
    return c[0] ?? "#ccc";
  };

  return (
    <div className="shop-filter-block">
      <h3 className="shop-filter-block__title">Màu sắc</h3>
      <ul className="shop-filter-facet">
        {items.map((row) => (
          <li key={row.label}>
            <label className="shop-filter-facet__row">
              <input
                type="checkbox"
                checked={colors.includes(row.label)}
                disabled={pending}
                onChange={() => facetToggle("colors", row.label, push, colors)}
              />
              <span
                className="shop-filter-facet__dot"
                style={{ background: swatchFor(row.label) }}
              />
              <span>
                {row.label} ({row.count})
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ShopPlpSizeFilter({
  items,
}: {
  items: Array<{ label: string; count: number }>;
}) {
  const { push, sizes, pending } = useShopQuery();
  if (!items.length) return null;
  return (
    <div className="shop-filter-block">
      <h3 className="shop-filter-block__title">Kích thước</h3>
      <ul className="shop-filter-facet shop-filter-facet--grid">
        {items.map((row) => (
          <li key={row.label}>
            <label className="shop-filter-facet__row">
              <input
                type="checkbox"
                checked={sizes.includes(row.label)}
                disabled={pending}
                onChange={() => facetToggle("sizes", row.label, push, sizes)}
              />
              <span>
                {row.label}{" "}
                <span className="shop-filter-cat__count">({row.count})</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ShopPlpClearFilters() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <button
      type="button"
      className="shop-filter-clear"
      onClick={() => {
        router.push(pathname);
      }}
    >
      Xóa bộ lọc
    </button>
  );
}
