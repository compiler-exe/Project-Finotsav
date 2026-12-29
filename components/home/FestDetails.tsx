import { SITE_URL } from "@/content/site";

/** The fest weekend in the form that search engines read (schema.org). */
const fest = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Finotsav 4.0",
  description: "The finance fest of NIT Rourkela",
  url: SITE_URL,
  image: `${SITE_URL}/opengraph-image.jpg`,
  startDate: "2027-01-30",
  endDate: "2027-01-31",
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "NIT Rourkela",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Rourkela",
      addressRegion: "Odisha",
      addressCountry: "IN",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "Finance Club, NIT Rourkela",
    url: `${SITE_URL}/about`,
  },
};

export function FestDetails() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(fest).replace(/</g, "\\u003c"),
      }}
    />
  );
}
