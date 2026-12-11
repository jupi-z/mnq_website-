import type { MetadataRoute } from "next";
import { locales, localPath, publicPaths, SITE_URL } from "@/lib/site";

export const dynamic="force-static";
export default function sitemap():MetadataRoute.Sitemap {
  const paths=publicPaths.filter(path=>path!=="contact/recu");
  return locales.flatMap(locale=>paths.map(path=>({url:SITE_URL+localPath(locale,path)})));
}
