import Link from "next/link";
import type { ReactNode } from "react";

type LogoProps = {
  compact?: boolean;
  href?: string | null;
};

export function Logo({ compact = false, href = "/" }: LogoProps) {
  const content: ReactNode = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/lumi-beauty-logo.svg"
        alt="Lumi Beauty"
        className={`logo-img block w-auto ${compact ? "logo-img--compact" : ""}`}
        width={160}
        height={compact ? 36 : 48}
        decoding="async"
        style={{ height: compact ? "36px" : "48px", width: "auto" }}
      />
      {!compact ? <span className="logo-sub">Mỹ phẩm cao cấp</span> : null}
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
