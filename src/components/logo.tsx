import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Swoosh: Wikimedia Commons â€” https://commons.wikimedia.org/wiki/File:Logo_NIKE.svg
 * (file Ä‘áº·t táº¡i /public/nike-swoosh.svg; kiá»ƒm tra Ä‘iá»u khoáº£n sá»­ dá»¥ng thÆ°Æ¡ng hiá»‡u khi dÃ¹ng thÆ°Æ¡ng máº¡i).
 */
type LogoProps = {
  compact?: boolean;
  href?: string | null;
};

export function Logo({ compact = false, href = "/" }: LogoProps) {
  const content: ReactNode = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/nike-swoosh.svg"
        alt="Nike"
        className={`logo-img block w-auto ${compact ? "logo-img--compact" : ""}`}
        width={110}
        height={40}
        decoding="async"
      />
      {!compact ? <span className="logo-sub">Performance Store</span> : null}
    </>
  );

  if (!href) {
    return (
      <div className="logo-link inline-flex flex-col items-center gap-1">
        {content}
      </div>
    );
  }

  return (
    <Link href={href} className="logo-link inline-flex flex-col items-center gap-1">
      {content}
    </Link>
  );
}
