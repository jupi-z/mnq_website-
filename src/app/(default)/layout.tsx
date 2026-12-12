import type { Metadata } from "next";
import "../globals.css";
import { SITE_READY, SITE_URL } from "@/lib/site";
import {atlasManrope,atlasInstrument} from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), applicationName:"MonarQue Group",
  title:"MonarQue Group | Des idées utiles. Des activités qui prennent vie.",
  description:"MonarQue Group S.A.S., groupe entrepreneurial établi à Kolwezi. Solutions numériques, commerce et événementiel : projets en préparation, lancement commercial envisagé en mars 2027.",
  robots:{index:SITE_READY,follow:SITE_READY}, icons:{icon:[{url:"/brand/monarque-mark.svg",type:"image/svg+xml"}]},
  openGraph:{type:"website",siteName:"MonarQue Group",locale:"fr_CD",url:SITE_URL+"/",title:"MonarQue Group | Des idées utiles. Des activités qui prennent vie.",description:"Groupe entrepreneurial établi à Kolwezi. Solutions en préparation.",images:[{url:"/images/hero-workspace.webp",width:1440,height:810,alt:"MonarQue Group — des idées qui prennent vie"}]},
  twitter:{card:"summary_large_image",title:"MonarQue Group S.A.S.",description:"Des idées utiles. Des activités qui prennent vie.",images:["/images/hero-workspace.webp"]},
  alternates:{canonical:"/fr/",languages:{fr:"/fr/",en:"/en/","x-default":"/fr/"}}
};
export default function DefaultLayout({children}:{children:React.ReactNode}) {
  return <html lang="fr" className={atlasManrope.variable+" "+atlasInstrument.variable}><body>{children}</body></html>;
}
