import type { Metadata } from "next";
import { HomePage } from "@/components/atlas-pages";
import { copy } from "@/lib/atlas-content";
import { isLocale, locales, localPath, SITE_URL } from "@/lib/site";
import { notFound } from "next/navigation";

export function generateStaticParams(){return locales.map(locale=>({locale}));}
export const dynamicParams = false;

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
  const {locale}=await params;
  if(!isLocale(locale)) return {};
  return {
    title:copy[locale].title,
    description:copy[locale].description,
    openGraph:{type:"website",siteName:"MonarQue Group",title:copy[locale].title,description:copy[locale].description,url:SITE_URL+localPath(locale),locale:locale==="fr"?"fr_CD":"en_CD",images:[{url:"/images/hero-workspace.webp",width:1440,height:810,alt:locale==="fr"?"MonarQue Group — des idées qui prennent vie":"MonarQue Group — useful ideas that come to life"}]},
    twitter:{card:"summary_large_image",title:copy[locale].title,description:copy[locale].description,images:["/images/hero-workspace.webp"]},
    alternates:{canonical:localPath(locale),languages:{fr:localPath("fr"),en:localPath("en"),"x-default":localPath("fr")}}
  };
}
export default async function LocalHome({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return <HomePage locale={locale}/>;
}
