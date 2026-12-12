import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/contact-form";
import { ContactIntro, ConfirmationPage, GroupPage, InitiativePage, LegalPage, PartnershipsPage, ServicesPage, SolutionsPage } from "@/components/atlas-pages";
import { copy, initiatives } from "@/lib/atlas-content";
import { isLocale, isPublicPath, localPath, locales, publicPaths, SITE_READY, SITE_URL } from "@/lib/site";

type Params=Promise<{locale:string;path:string[]}>;
export const dynamicParams=false;

export function generateStaticParams() {
  return locales.flatMap(locale=>publicPaths.filter(path=>path!=="").map(path=>({locale,path:path.split("/")})));
}

export async function generateMetadata({params}:{params:Params}):Promise<Metadata> {
  const {locale,path}=await params;if(!isLocale(locale))return{};
  const key=path.join("/"),t=copy[locale];let title="",description="";
  if(key==="solutions"){title=locale==="fr"?"Nos solutions":"Our solutions";description=t.solutions.intro;}
  else if(key.startsWith("solutions/")){const item=initiatives[locale].find(x=>key===`solutions/${x.slug}`);if(!item)return{};title=item.name;description=item.intro;}
  else if(key==="groupe"){title=t.group.title.replace("\n"," ");description=t.group.intro;}
  else if(key==="services"){title=t.services.title.replace("\n"," ");description=t.services.intro;}
  else if(key==="partenariats"){title=t.partnerships.title.replace("\n"," ");description=t.partnerships.intro;}
  else if(key==="contact"){title=t.contact.title.replace("\n"," ");description=t.contact.intro;}
  else if(key==="contact/recu"){title=t.confirmation.title.replace("\n"," ");description=t.confirmation.intro;}
  else if(key==="mentions-legales"){title=t.legal.title;description=t.legal.intro;}
  else if(key==="confidentialite"){title=t.privacy.title;description=t.privacy.intro;}
  else return{};
  const robots=key==="contact/recu"?{index:false,follow:false}:{index:SITE_READY,follow:SITE_READY};
  const initiative=key.startsWith("solutions/")?initiatives[locale].find(item=>key===`solutions/${item.slug}`):undefined;
  const image=initiative?.heroImage ?? (key==="services"?"/images/digital-services.webp":key==="partenariats"||key==="groupe"?"/images/collaboration-tablet.webp":"/images/hero-workspace.webp");
  const imageAlt=initiative?.heroAlt ?? (locale==="fr"?`MonarQue Group — ${title}`:`MonarQue Group — ${title}`);
  const pageTitle=`${title} | MonarQue Group`;
  return {title:pageTitle,description,robots,openGraph:{type:"website",siteName:"MonarQue Group",title:pageTitle,description,url:SITE_URL+localPath(locale,key),locale:locale==="fr"?"fr_CD":"en_CD",images:[{url:image,width:initiative?1440:1440,height:initiative?960:810,alt:imageAlt}]},twitter:{card:"summary_large_image",title:pageTitle,description,images:[image]},alternates:{canonical:localPath(locale,key),languages:{fr:localPath("fr",key),en:localPath("en",key),"x-default":localPath("fr",key)}}};
}

export default async function LocalPage({params}:{params:Params}) {
  const {locale,path}=await params;if(!isLocale(locale))notFound();
  const key=path.join("/");if(!isPublicPath(key))notFound();
  if(key==="solutions")return <SolutionsPage locale={locale}/>;
  if(key.startsWith("solutions/"))return <InitiativePage locale={locale} slug={key.slice("solutions/".length)}/>;
  if(key==="groupe")return <GroupPage locale={locale}/>;
  if(key==="services")return <ServicesPage locale={locale}/>;
  if(key==="partenariats")return <PartnershipsPage locale={locale}/>;
  if(key==="contact")return <section className="contact-layout atlas-shell"><ContactIntro locale={locale}/><ContactForm locale={locale}/></section>;
  if(key==="contact/recu")return <ConfirmationPage locale={locale}/>;
  if(key==="mentions-legales")return <LegalPage locale={locale} kind="mentions-legales"/>;
  if(key==="confidentialite")return <LegalPage locale={locale} kind="confidentialite"/>;
  notFound();
}
