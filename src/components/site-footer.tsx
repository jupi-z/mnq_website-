"use client";

import Link from "./static-link";
import { usePathname } from "next/navigation";
import { copy, initiatives } from "@/lib/atlas-content";
import { localPath, type Locale } from "@/lib/site";

export function SiteFooter({locale}:{locale:Locale}) {
  const t=copy[locale],pathname=usePathname(),other=locale==="fr"?"en":"fr";
  const suffix=pathname.replace(/^\/(fr|en)(?=\/|$)/,"").replace(/^\/+|\/+$/g,"");
  return <footer className="site-footer"><div className="atlas-shell footer-main">
    <div className="footer-brand"><Link href={localPath(locale)} aria-label="MonarQue Group — accueil"><img src="/brand/logo-footer.svg" width="220" height="36" alt="MonarQue Group"/></Link><p>{t.footer.tagline}</p></div>
    <div className="footer-column"><h2>{t.footer.solutions}</h2><nav>{initiatives[locale].map(item=><Link href={localPath(locale,`solutions/${item.slug}`)} key={item.slug}>{item.name}</Link>)}</nav></div>
    <div className="footer-column"><h2>{t.footer.group}</h2><nav><Link href={localPath(locale,"groupe")}>{locale==="fr"?"Notre vision":"Our vision"}</Link><Link href={localPath(locale,"services")}>{locale==="fr"?"Nos services":"Our services"}</Link><Link href={localPath(locale,"partenariats")}>{locale==="fr"?"Partenariats":"Partnerships"}</Link></nav></div>
    <div className="footer-column footer-contact"><h2>{t.footer.exchange}</h2><nav><Link href={localPath(locale,"contact")}>{t.footer.contact}</Link><a href="mailto:contact@monarquegrp.com">contact@monarquegrp.com</a><span>{t.footer.location}</span></nav></div>
  </div><div className="atlas-shell footer-bottom"><span>© 2027 MonarQue Group S.A.S.</span><nav><Link href={localPath(locale,"mentions-legales")}>{t.footer.legal}</Link><Link href={localPath(locale,"confidentialite")}>{t.footer.privacy}</Link></nav><div className="footer-locales"><Link href={localPath("fr",suffix)} lang="fr" hrefLang="fr" aria-current={locale==="fr"?"page":undefined}>FR</Link><span aria-hidden="true">/</span><Link href={localPath("en",suffix)} lang="en" hrefLang="en" aria-current={locale==="en"?"page":undefined}>EN</Link><span className="footer-place">{t.footer.location}</span></div></div></footer>;
}
