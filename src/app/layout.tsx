import type { Metadata } from "next";
import { Montserrat, Playfair_Display, Work_Sans } from "next/font/google";
import Script from "next/script";
import { ToastProvider } from "@/components/toast-provider";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin", "vietnamese"],
  variable: "--font-work",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  variable: "--font-montserrat",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nike Performance Store",
    template: "%s | Nike Store",
  },
  description:
    "Giày, quần áo và phụ kiện thể thao — lấy cảm hứng từ tinh thần Nike: hiệu năng, phong cách và Just Do It.",
};

const extensionAttributeSanitizer = `
(() => {
  const knownNames = new Set(["bis_skin_checked", "bis_register"]);
  const shouldStrip = (name) =>
    knownNames.has(name) ||
    name.startsWith("__processed_") ||
    name === "data-cursor-ref";

  const scrubElement = (node) => {
    if (!(node instanceof Element)) return;
    for (const attr of Array.from(node.attributes)) {
      if (shouldStrip(attr.name)) {
        node.removeAttribute(attr.name);
      }
    }
  };

  const scrubTree = (root) => {
    scrubElement(root);
    if (!(root instanceof Element)) return;
    for (const el of root.querySelectorAll("*")) {
      scrubElement(el);
    }
  };

  scrubTree(document.documentElement);

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "attributes") {
        scrubElement(record.target);
      }
      for (const node of record.addedNodes) {
        scrubTree(node);
      }
    }
  });

  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
  });

  window.addEventListener("load", () => observer.disconnect(), { once: true });
  setTimeout(() => observer.disconnect(), 5000);
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${workSans.variable} ${montserrat.variable} ${playfair.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className={montserrat.className} suppressHydrationWarning>
        <Script id="strip-extension-hydration-attrs" strategy="beforeInteractive">
          {extensionAttributeSanitizer}
        </Script>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
