import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { termsSections } from "@/content/terms";

const title = "Terms of service";
const intro =
  "The rules for using the Finotsav website. By using the site, you agree to them.";

export const metadata: Metadata = { title, description: intro };

export default function TermsPage() {
  return (
    <LegalPage
      title={title}
      intro={intro}
      lastUpdated="27 December 2026"
      sections={termsSections}
    />
  );
}
