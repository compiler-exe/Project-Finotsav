import type { Metadata } from "next";
import { Chakra_Petch, Unbounded } from "next/font/google";
import localFont from "next/font/local";
import { JumpLink } from "@/components/JumpLink";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_URL } from "@/content/site";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
});

/**
 * Only the ₹ of Unbounded (1 KB, SIL Open Font License). Google keeps that sign
 * in a file of 115 KB, which the browser would otherwise fetch for it.
 */
const unboundedRupee = localFont({
  src: "./fonts/unbounded-rupee.woff2",
  variable: "--font-unbounded-rupee",
  weight: "200 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20B9" }],
});

const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  weight: ["500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Finotsav 4.0", template: "%s | Finotsav 4.0" },
  // "./" is the address of the page itself, on every page.
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "Finotsav 4.0",
    locale: "en_IN",
    url: "./",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${unbounded.variable} ${unboundedRupee.variable} ${chakraPetch.variable} antialiased`}
    >
      <body className="relative flex min-h-dvh flex-col">
        <JumpLink
          href="#content"
          className="fixed top-2 left-2 z-50 bg-lime px-5 py-3 text-[18px] font-bold text-ink not-focus:sr-only"
        >
          Skip to content
        </JumpLink>
        <SiteHeader />
        <main
          id="content"
          tabIndex={-1}
          className="flex flex-1 flex-col outline-none enlarged:hyphens-auto"
        >
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
