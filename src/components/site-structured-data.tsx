import { SITE_URL, type Locale } from "@/lib/site";

export function SiteStructuredData({ locale }: { locale: Locale }) {
  const base = SITE_URL + "/";
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": base + "#website-" + locale,
    name: "MonarQue Group",
    alternateName: "MonarQue Group S.A.S.",
    url: base + locale + "/",
    inLanguage: locale === "fr" ? "fr-CD" : "en"
  };
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": base + "#organization",
    name: "MonarQue Group",
    legalName: "MonarQue Group S.A.S.",
    url: base,
    logo: SITE_URL + "/brand/monarque-mark.svg",
    email: "contact@monarquegrp.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kolwezi",
      addressRegion: "Lualaba",
      addressCountry: "CD"
    },
    identifier: [
      { "@type": "PropertyValue", propertyID: "RCCM", value: "CD/KWZ/RCCM/26-B-00523" },
      { "@type": "PropertyValue", propertyID: "Identification nationale", value: "14-F4300-N00001Y" }
    ]
  };
  const json = JSON.stringify([website, organization]).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
