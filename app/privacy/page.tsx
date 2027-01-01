import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { privacySections } from "@/content/privacy";

const title = "Privacy policy";
const intro = "What this website does, and does not do, with your information.";

export const metadata: Metadata = { title, description: intro };

export default function PrivacyPage() {
  return (
    <LegalPage
      title={title}
      intro={intro}
      lastUpdated="30 December 2026"
      sections={privacySections}
    />
  );
}
