import Link from "./static-link";
import { copy, initiatives } from "@/lib/atlas-content";
import type { Locale } from "@/lib/site";

const collabImage = "/images/collaboration-tablet.webp";
const heroImage = "/images/hero-workspace.webp";
const digitalImage = "/images/digital-services.webp";
const creativeImage = "/images/creative-studio.webp";
const shopImage = "/images/zamurek-store.webp";
const connectImage = "/images/monarque-connect-team.webp";
const eventImage = "/images/happiguest-event.webp";

export function ActionLink({href,children,light=false,className=""}:{href:string;children:string;light?:boolean;className?:string}) {
  return <Link className={`action-link${light?" action-link-light":""}${className?` ${className}`:""}`} href={href}><span>{children}</span><span className="action-icon" aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 15 15 5M6 5h9v9" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span></Link>;
}

function Photo({src,alt,className="",priority=false}:{src:string;alt:string;className?:string;priority?:boolean}) {
  return <img className={`atlas-photo${className?` ${className}`:""}`} src={src} alt={alt} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async"/>;
}

function Eyebrow({children}:{children:string}) { return <p className="eyebrow">{children}</p>; }

function InitiativeCard({item,locale}:{item:(typeof initiatives)[Locale][number];locale:Locale}) {
  return <Link className="initiative-card" href={`/${locale}/solutions/${item.slug}/`}>
    <Photo src={item.heroImage} alt={item.heroAlt}/><span className="card-shade" aria-hidden="true"/>
    <span className="pill">{item.category}</span><span className="initiative-copy"><strong>{item.name}</strong><span>{item.cardText}</span></span>
    <span className="card-arrow" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M5 15 15 5M6 5h9v9" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
  </Link>;
}

function ClosingCallout({locale}:{locale:Locale}) {
  const t=copy[locale];
  return <section className="closing-wrap"><div className="closing-card">
    <Photo src={heroImage} alt={locale==="fr"?"Une entrepreneuse travaille sur une tablette dans un espace lumineux.":"An entrepreneur works on a tablet in a sunlit workspace."}/><span className="closing-shade" aria-hidden="true"/>
    <div className="closing-copy"><Eyebrow>{locale==="fr"?"ET SI ON CONSTRUISAIT LA SUITE ?":"WHAT COULD WE BUILD NEXT?"}</Eyebrow><h2>{locale==="fr"?<>Votre prochain<br/>élan commence ici.</>:<>Your next idea<br/>starts here.</>}</h2><ActionLink href={`/${locale}/contact/`} light>{t.actions.talk}</ActionLink></div>
  </div></section>;
}

function ReferenceCards({locale}:{locale:Locale}) {
  const labels=copy[locale].partnerships.referenceNames;
  const marks:Record<string,{src:string;className:string;alt:string}>={
    "MYM ADVISOR":{src:"/brand/clients/mym-advisor.svg",className:"reference-card-mym",alt:locale==="fr"?"Logo de MYM Advisor":"MYM Advisor logo"},
    "JT2J":{src:"/brand/clients/jt2j-company.png",className:"reference-card-jt2j",alt:locale==="fr"?"Logo de JT2J Company":"JT2J Company logo"},
    "Les Délices de Lolita":{src:"/brand/clients/delices-lolita.svg",className:"reference-card-lolita",alt:locale==="fr"?"Logo des Délices de Lolita":"Les Délices de Lolita logo"},
    "Maison Malkia":{src:"/brand/clients/maison-malkia.svg",className:"reference-card-malkia",alt:locale==="fr"?"Logo Maison Malkia":"Maison Malkia logo"},
    "SEL":{src:"/brand/clients/sel.svg",className:"reference-card-sel",alt:locale==="fr"?"Logo de S.E.L. SASU":"S.E.L. SASU logo"}
  };
  return <div className="reference-grid">{labels.map(item=>{const mark=marks[item.name];return <div className={`reference-card${mark?` ${mark.className}`:" reference-card-pending"}`} key={item.name}>{mark?<img src={mark.src} alt={mark.alt} loading="lazy" decoding="async"/>:<span>{item.name}</span>}</div>;})}</div>;
}

export function HomePage({locale}:{locale:Locale}) {
  const t=copy[locale],items=initiatives[locale];
  return <>
    <section className="home-hero page-gutter">
      <Photo src={heroImage} alt={locale==="fr"?"Une entrepreneuse prépare son activité sur une tablette.":"An entrepreneur plans her business on a tablet."} priority/><span className="hero-shade" aria-hidden="true"/>
      <div className="home-hero-copy"><Eyebrow>{t.home.eyebrow}</Eyebrow><h1><span>{t.home.title.split("\n")[0]}</span><em>{t.home.title.split("\n")[1]}</em></h1><p>{t.home.lead}</p><ActionLink href={`/${locale}/solutions/`} light>{t.home.action}</ActionLink><span className="hero-note">{t.home.note}</span></div>
    </section>
    <section className="references-strip">
      <div className="atlas-shell"><div className="references-heading"><div><Eyebrow>{t.home.referencesLabel}</Eyebrow><h2>{t.home.referencesTitle}</h2></div><div className="references-aside"><p>{t.home.referencesText}</p><ActionLink href={`/${locale}/partenariats/`}>{t.home.referencesAction}</ActionLink></div></div><ReferenceCards locale={locale}/></div>
    </section>
    <section className="home-solutions atlas-shell section-pad">
      <div className="section-heading"><div><Eyebrow>{t.home.solutionsLabel}</Eyebrow><h2>{t.home.solutionsTitle}</h2></div><p>{t.home.solutionsText}</p></div>
      <div className="initiative-grid">{items.map(item=><InitiativeCard item={item} locale={locale} key={item.slug}/>)}</div>
    </section>
    <section className="support-band"><div className="atlas-shell support-grid"><div><Eyebrow>{t.home.supportLabel}</Eyebrow><h2>{t.home.supportTitle}</h2><p>{t.home.supportText}</p><ActionLink href={`/${locale}/services/`}>{t.home.supportAction}</ActionLink></div><Photo src={collabImage} alt={locale==="fr"?"Deux collègues échangent autour d’une tablette.":"Two colleagues discuss a project around a tablet."}/></div></section>
    <section className="services-preview atlas-shell section-pad">
      <div className="section-heading"><div><Eyebrow>{t.home.servicesLabel}</Eyebrow><h2>{t.home.servicesTitle}</h2></div><p>{locale==="fr"?"Un accompagnement ciblé pour concevoir, créer et déployer.":"Focused support to design, create and deploy."}</p></div>
      <div className="service-preview-grid">
        {[{img:digitalImage,tag:"TECHNOLOGIE",title:t.home.serviceTechnology,body:t.home.serviceTechnologyText},{img:creativeImage,tag:"CRÉATION",title:t.home.serviceCreation,body:t.home.serviceCreationText}].map((item)=><Link className="service-card" href={`/${locale}/services/`} key={item.tag}><Photo src={item.img} alt=""/><span className="card-shade"/><span className="pill">{item.tag}</span><span className="service-card-copy"><strong>{item.title}</strong><span>{item.body}</span></span><span className="card-arrow" aria-hidden="true">↗</span></Link>)}
      </div><ActionLink href={`/${locale}/services/`}>{t.home.servicesAction}</ActionLink>
    </section>
    <section className="group-preview"><div className="atlas-shell group-preview-inner"><div><Eyebrow>{t.home.groupLabel}</Eyebrow><h2>{t.home.groupTitle}</h2></div><div><p>{t.home.groupText.split("\n\n")[0]}</p><p>{t.home.groupText.split("\n\n")[1]}</p><ActionLink href={`/${locale}/groupe/`}>{t.home.groupAction}</ActionLink></div><div className="values-line">{t.group.values.map(v=><span key={v.title}>{v.title}</span>)}</div></div></section>
    <ClosingCallout locale={locale}/>
  </>;
}

export function SolutionsPage({locale}:{locale:Locale}) {
  const t=copy[locale];
  return <>
    <section className="solutions-top atlas-shell section-pad"><Eyebrow>{t.solutions.eyebrow}</Eyebrow><h1><span className="desktop-copy">{t.solutions.titleDesktop}</span><span className="mobile-copy">{t.solutions.titleMobile}</span></h1><p className="page-intro">{t.solutions.intro}</p><div className="initiative-grid">{initiatives[locale].map(item=><InitiativeCard item={item} locale={locale} key={item.slug}/>)}</div></section>
    <section className="solutions-support"><div className="atlas-shell support-grid"><Photo src={collabImage} alt={locale==="fr"?"Deux collègues échangent autour d’une tablette.":"Two colleagues discuss a project around a tablet."}/><div><Eyebrow>{t.solutions.supportEyebrow}</Eyebrow><h2>{t.solutions.supportTitle}</h2><p>{t.solutions.supportText}</p><ActionLink href={`/${locale}/contact/`}>{t.solutions.supportAction}</ActionLink></div></div></section>
    <ClosingCallout locale={locale}/>
  </>;
}

function Steps({label,items}:{label:string;items:{title:string;body:string}[]}) {
  return <section className="steps-band"><div className="atlas-shell"><Eyebrow>{label}</Eyebrow><div className="steps-grid">{items.map((step,i)=><article className="step" key={step.title}><span className="step-index">{String(i+1).padStart(2,"0")}</span><h3>{step.title}</h3><p>{step.body}</p></article>)}</div></div></section>;
}

function SupportSection({locale,photo=collabImage}:{locale:Locale;photo?:string}) {
  const isFr=locale==="fr";
  return <section className="initiative-support"><div className="atlas-shell support-grid"><Photo src={photo} alt={isFr?"Une équipe échange sur les besoins d’un projet.":"A team discusses a project’s needs."}/><div><Eyebrow>{isFr?"AVANCER ENSEMBLE":"MOVE FORWARD TOGETHER"}</Eyebrow><h2>{isFr?<>Votre besoin d’abord.<br/>La bonne solution ensuite.</>:<>Your needs first.<br/>Then the right solution.</>}</h2><p>{isFr?"Faisons le point sur votre contexte, les usages à couvrir et les modalités de mise en œuvre.":"Let’s discuss your context, the needs to address and a practical way forward."}</p></div></div></section>;
}

export function InitiativePage({locale,slug}:{locale:Locale;slug:string}) {
  const item=initiatives[locale].find(x=>x.slug===slug);if(!item)return null;
  const alt=locale==="fr";
  return <>
    <section className="initiative-hero atlas-shell"><div className="initiative-hero-copy"><Eyebrow>{item.eyebrow}</Eyebrow><h1>{item.title}</h1><p>{item.intro}</p><ActionLink href={`/${locale}/contact/`}>{copy[locale].actions.talk}</ActionLink></div><Photo src={item.heroImage} alt={item.heroAlt} priority/></section>
    <Steps label={item.stepsLabel} items={item.steps}/>
    <section className={`product-story atlas-shell${slug==="happiguest"?" product-story-event":""}`}>
      <div className="product-visual"><Photo src={item.storyImage} alt={item.storyAlt}/>{slug==="happiguest"&&<div className="invitation-preview"><Eyebrow>{alt?"EXEMPLE D’INVITATION":"INVITATION PREVIEW"}</Eyebrow><Photo src={eventImage} alt=""/><h3>{alt?"Votre événement":"Your event"}</h3><p>{alt?"Les informations utiles. Votre réponse. Un accueil préparé.":"Useful information. Your response. A prepared welcome."}</p><ActionLink href={`/${locale}/contact/`}>{alt?"Confirmer ma présence":"Confirm attendance"}</ActionLink></div>}</div>
      <div className="product-story-copy"><Eyebrow>{item.storyLabel}</Eyebrow><h2>{item.storyTitle}</h2><p>{item.storyBody}</p><ActionLink href={`/${locale}/contact/`}>{item.storyAction}</ActionLink></div>
    </section>
    <SupportSection locale={locale}/><ClosingCallout locale={locale}/>
  </>;
}

export function GroupPage({locale}:{locale:Locale}) {
  const t=copy[locale];return <>
    <section className="feature-hero atlas-shell"><div><Eyebrow>{t.group.eyebrow}</Eyebrow><h1>{t.group.title}</h1><p>{t.group.intro}</p><ActionLink href={`/${locale}/contact/`}>{t.actions.talk}</ActionLink></div><Photo src={collabImage} alt={locale==="fr"?"Deux collègues de MonarQue Group travaillent autour d’une tablette.":"Two MonarQue Group colleagues work around a tablet."}/></section>
    <section className="values-band"><div className="atlas-shell"><Eyebrow>{t.group.approach}</Eyebrow><h2>{t.group.approachTitle}</h2><div className="values-grid">{t.group.values.map((v,i)=><article key={v.title}><span className="step-index">0{i+1}</span><h3>{v.title}</h3><p>{v.body}</p></article>)}</div></div></section>
    <section className="group-skills atlas-shell section-pad"><Eyebrow>{t.group.skills}</Eyebrow><h2>{t.group.skillsTitle}</h2><div className="group-skill-grid"><Link href={`/${locale}/services/`} className="service-card"><Photo src={digitalImage} alt=""/><span className="card-shade"/><span className="pill">{locale==="fr"?"PÔLE TECHNOLOGIQUE":"TECHNOLOGY UNIT"}</span><span className="service-card-copy"><strong>{t.group.tech}</strong><span>{t.group.techText}</span></span><span className="card-arrow">↗</span></Link><Link href={`/${locale}/services/`} className="service-card"><Photo src={creativeImage} alt=""/><span className="card-shade"/><span className="pill">{locale==="fr"?"ACTIVITÉ CRÉATIVE":"CREATIVE ACTIVITY"}</span><span className="service-card-copy"><strong>{t.group.creative}</strong><span>{t.group.creativeText}</span></span><span className="card-arrow">↗</span></Link></div></section>
    <section className="ambition-band"><div className="atlas-shell support-grid"><div><Eyebrow>{t.group.ambition}</Eyebrow><h2>{t.group.ambitionTitle}</h2><p>{t.group.ambitionText}</p><ActionLink href={`/${locale}/partenariats/`}>{t.group.action}</ActionLink></div><Photo src={shopImage} alt={locale==="fr"?"Une commerçante accueille une cliente dans sa boutique.":"A shop owner welcomes a customer."}/></div></section>
    <ClosingCallout locale={locale}/>
  </>;
}

export function ServicesPage({locale}:{locale:Locale}) {
  const t=copy[locale];const imgs=[digitalImage,connectImage,creativeImage,collabImage];
  return <>
    <section className="feature-hero atlas-shell"><div><Eyebrow>{t.services.eyebrow}</Eyebrow><h1>{t.services.title}</h1><p>{t.services.intro}</p><ActionLink href={`/${locale}/contact/`}>{t.actions.talk}</ActionLink></div><Photo src={digitalImage} alt={locale==="fr"?"Un professionnel conçoit une solution numérique sur ordinateur.":"A professional designs a digital solution on a laptop."}/></section>
    <section className="services-list atlas-shell section-pad"><Eyebrow>{t.services.skills}</Eyebrow><h2>{t.services.skillsTitle}</h2><div className="service-preview-grid four-cards">{t.services.cards.map((card,i)=><Link className="service-card" href={`/${locale}/contact/`} key={card.title}><Photo src={imgs[i]} alt=""/><span className="card-shade"/><span className="pill">{card.category}</span><span className="service-card-copy"><strong>{card.title}</strong><span>{card.body}</span></span><span className="card-arrow">↗</span></Link>)}</div></section>
    <Steps label={t.services.method} items={t.services.steps}/><ClosingCallout locale={locale}/>
  </>;
}

export function PartnershipsPage({locale}:{locale:Locale}) {
  const t=copy[locale];return <>
    <section className="feature-hero atlas-shell"><div><Eyebrow>{t.partnerships.eyebrow}</Eyebrow><h1>{t.partnerships.title}</h1><p>{t.partnerships.intro}</p><ActionLink href={`/${locale}/contact/`}>{t.actions.talk}</ActionLink></div><Photo src={collabImage} alt={locale==="fr"?"Deux professionnels échangent autour d’une tablette.":"Two professionals discuss a project around a tablet."}/></section>
    <section className="references-section"><div className="atlas-shell"><Eyebrow>{t.partnerships.references}</Eyebrow><h2>{t.partnerships.referenceTitle}</h2><p>{t.partnerships.referenceText}</p><ReferenceCards locale={locale}/></div></section>
    <section className="partnership-steps"><div className="atlas-shell"><Eyebrow>{t.partnerships.cooperation}</Eyebrow><h2>{t.partnerships.cooperationTitle}</h2><div className="steps-grid">{t.partnerships.cooperationSteps.map((s,i)=><article className="step" key={s.title}><span className="step-index">0{i+1}</span><h3>{s.title}</h3><p>{s.body}</p></article>)}</div></div></section>
    <section className="partnership-meet atlas-shell"><Photo src={shopImage} alt={locale==="fr"?"Une commerçante accueille une cliente.":"A shop owner welcomes a customer."}/><div><Eyebrow>{t.partnerships.meet}</Eyebrow><h2>{t.partnerships.meetTitle}</h2><p>{t.partnerships.meetText}</p><ActionLink href={`/${locale}/contact/`}>{t.partnerships.action}</ActionLink></div></section>
    <ClosingCallout locale={locale}/>
  </>;
}

export function ContactIntro({locale}:{locale:Locale}) {
  const t=copy[locale];return <div className="contact-intro"><Eyebrow>{t.contact.eyebrow}</Eyebrow><h1>{t.contact.title}</h1><p>{t.contact.intro}</p><a className="contact-email" href="mailto:contact@monarquegrp.com">contact@monarquegrp.com</a><p className="contact-location">{t.contact.location}</p><Photo src={collabImage} alt={locale==="fr"?"Deux collègues échangent autour d’une tablette.":"Two colleagues discuss a project around a tablet."}/></div>;
}

export function ConfirmationPage({locale}:{locale:Locale}) {
  const t=copy[locale];return <section className="feature-hero confirmation-page atlas-shell"><div><Eyebrow>{t.confirmation.eyebrow}</Eyebrow><h1>{t.confirmation.title}</h1><p>{t.confirmation.intro}</p><ActionLink href={`/${locale}/`}>{t.confirmation.action}</ActionLink><p className="confirmation-reminder">{t.confirmation.reminder}</p></div><Photo src={collabImage} alt={locale==="fr"?"Deux collègues échangent autour d’une tablette.":"Two colleagues discuss a project around a tablet."}/></section>;
}

export function LegalPage({locale,kind}:{locale:Locale;kind:"mentions-legales"|"confidentialite"}) {
  const t=copy[locale],page=kind==="mentions-legales"?t.legal:t.privacy;
  return <article className="legal-page atlas-shell section-pad"><Eyebrow>{page.eyebrow}</Eyebrow><h1>{page.title}</h1><p className="legal-intro">{page.intro}</p><div className="legal-sections">{page.sections.map(section=><section className="legal-section" key={section.title}><Eyebrow>{section.tag}</Eyebrow><div><h2>{section.title}</h2><p>{section.body}</p></div></section>)}</div><p className="legal-closing">{page.closing}</p></article>;
}

export function NotFoundView({locale}:{locale:Locale}) {
  const t=copy[locale];return <section className="not-found atlas-shell"><div><Eyebrow>{t.notFound.eyebrow}</Eyebrow><h1>{t.notFound.title}</h1><p>{t.notFound.body}</p><div className="not-found-actions"><ActionLink href={`/${locale}/`}>{t.notFound.home}</ActionLink><ActionLink href={`/${locale}/solutions/`}>{t.notFound.solutions}</ActionLink></div></div><div className="not-found-graphic"><strong>{t.notFound.code}</strong><h2>{t.notFound.codeTitle}</h2><img src="/brand/logo-footer.svg" alt="MonarQue Group" width="220" height="36"/></div></section>;
}
