export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://monarquegrp.com").replace(/\/$/, "");
export const SITE_READY = process.env.NEXT_PUBLIC_SITE_READY === "true";

export function isLocale(value: string): value is Locale {
  return value === "fr" || value === "en";
}

export function localPath(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return `/${locale}/${clean ? `${clean}/` : ""}`;
}

export const publicPaths = [
  "", "solutions", "solutions/zamurek", "solutions/monarque-connect", "solutions/happiguest",
  "groupe", "services", "partenariats", "contact", "contact/recu", "mentions-legales", "confidentialite"
] as const;

export function isPublicPath(path: string): boolean {
  return (publicPaths as readonly string[]).includes(path);
}
