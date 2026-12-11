import { NotFoundView } from "@/components/atlas-pages";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return <SiteShell locale="fr"><NotFoundView locale="fr"/></SiteShell>;
}
