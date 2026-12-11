import { HomePage } from "@/components/atlas-pages";
import { SiteShell } from "@/components/site-shell";

export default function Index() {
  return <SiteShell locale="fr"><HomePage locale="fr"/></SiteShell>;
}
