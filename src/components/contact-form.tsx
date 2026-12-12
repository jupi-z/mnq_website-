"use client";

import { useState, type FormEvent } from "react";
import { copy } from "@/lib/atlas-content";
import { localPath, type Locale } from "@/lib/site";

export function ContactForm({locale}:{locale:Locale}) {
  const t=copy[locale].contact;const [topic,setTopic]=useState(0);const [sending,setSending]=useState(false);const [error,setError]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(sending)return;
    const form=new FormData(event.currentTarget);
    const name=String(form.get("name")||"").trim(),email=String(form.get("email")||"").trim();
    const organization=String(form.get("organization")||"").trim(),project=String(form.get("project")||"").trim(),website=String(form.get("website")||"");
    setSending(true);setError(false);
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,name,email,organization,topic:t.topics[topic],project,website})});
      if(!response.ok)throw new Error("contact_request_failed");
      window.location.assign(localPath(locale,"contact/recu"));
    } catch {
      setError(true);setSending(false);
    }
  }
  return <form className="contact-form" onSubmit={submit}>
    <h2>{t.formTitle}</h2>
    <label>{t.name}<input name="name" autoComplete="name" required maxLength={120} placeholder={locale==="fr"?"Nom et prénom":"Full name"}/></label>
    <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label>
    <label>{t.organization}<input name="organization" autoComplete="organization" maxLength={160} placeholder={locale==="fr"?"Entreprise ou organisation (facultatif)":"Company or organization (optional)"}/></label>
    <fieldset className="topic-fieldset"><legend>{t.topic}</legend><div className="topic-options">{t.topics.map((label,i)=><button className={topic===i?"topic-choice is-selected":"topic-choice"} type="button" key={label} aria-pressed={topic===i} onClick={()=>setTopic(i)}>{label}</button>)}</div></fieldset>
    <label>{t.project}<textarea name="project" rows={4} maxLength={4000} placeholder={locale==="fr"?"Ce que vous souhaitez mettre en place…":"What you would like to put in place…"}/></label>
    <label className="form-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button className="action-link form-submit" type="submit" disabled={sending}><span>{sending?(locale==="fr"?"Envoi…":"Sending…"):t.submit}</span><span className="action-icon" aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 15 15 5M6 5h9v9" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span></button>
    {error&&<p className="form-error" role="alert">{locale==="fr"?"L’envoi n’a pas abouti. Réessayez ou écrivez-nous directement à":"Your message could not be sent. Please try again or email us at"} <a href="mailto:contact@monarquegrp.com">contact@monarquegrp.com</a>.</p>}
    <p className="form-note">{t.note}</p><p className="form-consent">{t.consent}</p>
  </form>;
}
