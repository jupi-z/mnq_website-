"use client";

import Link from "./static-link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { copy } from "@/lib/atlas-content";
import { localPath, type Locale } from "@/lib/site";

export function SiteHeader({locale}:{locale:Locale}) {
  const [open,setOpen]=useState(false);const pathname=usePathname();const t=copy[locale];
  const other=locale==="fr"?"en":"fr";
  const suffix=pathname.replace(/^\/(fr|en)(?=\/|$)/,"").replace(/^\/+|\/+$/g,"");
  const languageHref=localPath(other,suffix);
  useEffect(()=>setOpen(false),[pathname]);
  useEffect(()=>{document.body.classList.toggle("menu-open",open);return()=>document.body.classList.remove("menu-open")},[open]);
  useEffect(()=>{if(!open)return;const onKeyDown=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus()}};document.addEventListener("keydown",onKeyDown);return()=>document.removeEventListener("keydown",onKeyDown)},[open]);
  return <header className="site-header">
    <div className="header-inner">
      <Link className="brand" href={localPath(locale)} aria-label="MonarQue Group — accueil"><img src="/brand/logo-horizontal.svg" width="220" height="36" alt="MonarQue Group"/></Link>
      <nav className="desktop-nav" aria-label={locale==="fr"?"Navigation principale":"Main navigation"}>{t.nav.map(item=><Link key={item.path} href={localPath(locale,item.path)} aria-current={pathname===localPath(locale,item.path)?"page":undefined}>{item.label}</Link>)}</nav>
      <div className="header-actions"><Link href={localPath(locale,"contact")} className="header-contact"><span>{t.actions.talk}</span><span aria-hidden="true">↗</span></Link><button className={`menu-toggle${open?" is-open":""}`} type="button" aria-label={open?(locale==="fr"?"Fermer le menu":"Close menu"):(locale==="fr"?"Ouvrir le menu":"Open menu")} aria-controls="mobile-navigation" aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/><span/></button></div>
    </div>
    <div id="mobile-navigation" className={`mobile-navigation${open?" is-open":""}`} aria-hidden={!open}>
      <nav aria-label={locale==="fr"?"Navigation mobile":"Mobile navigation"}>{t.nav.map((item,i)=><Link href={localPath(locale,item.path)} key={item.path} onClick={()=>setOpen(false)}><span className="menu-index">0{i+1}</span>{item.label}<span className="menu-arrow" aria-hidden="true">↗</span></Link>)}<Link className="mobile-contact" href={localPath(locale,"contact")} onClick={()=>setOpen(false)}><span className="menu-index">06</span>{t.actions.talk}<span className="menu-arrow" aria-hidden="true">↗</span></Link></nav>
      <Link className="mobile-language" href={languageHref} lang={other} hrefLang={other}>{locale==="fr"?"English":"Français"} <span aria-hidden="true">↗</span></Link>
    </div>
  </header>;
}
