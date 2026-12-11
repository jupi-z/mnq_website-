"use client";

import { useState, type FormEvent } from "react";
import { copy } from "@/lib/atlas-content";
import { localPath, type Locale } from "@/lib/site";

export function ContactForm({locale}:{locale:Locale}) {
  const t=copy[locale].contact;const [topic,setTopic]=useState(0);const [sending,setSending]=useState(false);
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(sending)return;
    const form=new FormData(event.currentTarget);
    const name=String(form.get("name")||"").trim(),email=String(form.get("email")||"").trim();
    const organization=String(form.get("organization")||"").trim(),project=String(form.get("project")||"").trim();
    const body=[`${locale==="fr"?"Nom":"Name"}: ${name}`,`${locale==="fr"?"Adresse e-mail":"Email"}: ${email}`,organization?`${locale==="fr"?"Organisation":"Organization"}: ${organization}`:"",`${locale==="fr"?"Sujet":"Topic"}: ${t.topics[topic]}`,"",project].filter(Boolean).join("\n");
    const mailto=`mailto:contact@monarquegrp.com?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(body)}`;
    setSending(true);
    window.open(mailto,"_blank");
    window.setTimeout(()=>window.location.assign(localPath(locale,"contact/recu")),250);
  }
  return <form className="contact-form" onSubmit={submit}>
    <h2>{t.formTitle}</h2>
    <label>{t.name}<input name="name" autoComplete="name" required maxLength={120} placeholder={locale==="fr"?"Nom et prénom":"Full name"}/></label>
    <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label>
    <label>{t.organization}<input name="organization" autoComplete="organization" maxLength={160} placeholder={locale==="fr"?"Entreprise ou organisation (facultatif)":"Company or organization (optional)"}/></label>
    <fieldset className="topic-fieldset"><legend>{t.topic}</legend><div className="topic-options">{t.topics.map((label,i)=><button className={topic===i?"topic-choice is-selected":"topic-choice"} type="button" key={label} aria-pressed={topic===i} onClick={()=>setTopic(i)}>{label}</button>)}</div></fieldset>
    <label>{t.project}<textarea name="project" rows={4} maxLength={4000} placeholder={locale==="fr"?"Ce que vous souhaitez mettre en place…":"What you would like to put in place…"}/></label>
    <button className="action-link form-submit" type="submit" disabled={sending}><span>{sending?(locale==="fr"?"Préparation…":"Preparing…"):t.submit}</span><span className="action-icon" aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 15 15 5M6 5h9v9" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span></button>
    <p className="form-note">{t.note}</p><p className="form-consent">{t.consent}</p>
  </form>;
}
