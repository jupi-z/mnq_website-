import { existsSync,readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const ready = process.env.NEXT_PUBLIC_SITE_READY === "true";
const officialRccm = "CD/KWZ/RCCM/26-B-00523";
const officialIdNat = "14-F4300-N00001Y";
const publicRoutes = ["", "solutions", "solutions/zamurek", "solutions/monarque-connect", "solutions/happiguest", "groupe", "services", "partenariats", "contact", "contact/recu", "mentions-legales", "confidentialite"];
const intentionallyNoindex = new Set(["contact/recu"]);
const canonicalUrl = (locale, route) => `https://monarquegrp.com/${locale}/${route ? route+"/" : ""}`;
const metaContent = (html, pattern, path) => {
  const match=html.match(pattern);
  assert.ok(match,"Missing metadata in "+path);
  return match[1];
};

for (const locale of ["fr","en"]) {
  const titles=new Set(),descriptions=new Set();
  for (const route of publicRoutes) {
    const path = "out/"+locale+(route?"/"+route:"")+"/index.html";
    assert.ok(existsSync(path),"Missing generated page: "+path);
    const html = readFileSync(path,"utf8");
    assert.match(html,/<h1[ >]/,"Missing H1 in "+path);
    assert.match(html,/MonarQue Group/,"Missing identity in "+path);
    assert.doesNotMatch(html,/Ameno Kizele Mwine|Manels Muvumbi Mundu/i,"Director names must not appear in public page HTML: "+path);
    const title=metaContent(html,/<title>([^<]+)<\/title>/,path);
    const description=metaContent(html,/<meta name="description" content="([^"]+)"\/>/,path);
    assert.ok(!titles.has(title),"Duplicate page title in "+locale+": "+title); titles.add(title);
    assert.ok(!descriptions.has(description),"Duplicate meta description in "+locale+": "+description); descriptions.add(description);
    assert.ok(html.includes(`<link rel="canonical" href="${canonicalUrl(locale,route)}"/>`),"Wrong/missing canonical URL in "+path);
    for(const [alternate,alternateLocale] of [["fr","fr"],["en","en"],["x-default","fr"]]) {
      assert.ok(html.includes(`<link rel="alternate" hrefLang="${alternate}" href="${canonicalUrl(alternateLocale,route)}"/>`),"Wrong/missing "+alternate+" alternate in "+path);
    }
    const ogImage=metaContent(html,/<meta property="og:image" content="([^"]+)"\/>/,path);
    assert.ok(ogImage.startsWith("https://monarquegrp.com/"),"Open Graph image must be absolute and first-party in "+path);
    const imagePath="public/"+ogImage.replace("https://monarquegrp.com/","");
    assert.ok(existsSync(imagePath),"Open Graph image file missing: "+imagePath);
    assert.ok(html.includes(`<meta name="twitter:image" content="${ogImage}"/>`),"Twitter image differs from Open Graph in "+path);
    const slug=route;
    if(ready && intentionallyNoindex.has(slug)) {
      assert.match(html,/<meta[^>]*name="robots"[^>]*content="noindex, nofollow/i,"Placeholder page must remain noindexed: "+path);
    } else if(ready) {
      assert.doesNotMatch(html,/<meta[^>]*name="robots"[^>]*content="noindex/i,"Public launch accidentally noindexed: "+path);
    } else {
      assert.match(html,/<meta[^>]*name="robots"[^>]*content="noindex/i,"Preview indexation gate missing: "+path);
    }
  }
  const legal = readFileSync("out/"+locale+"/mentions-legales/index.html","utf8");
  assert.ok(legal.includes(officialRccm),"Verified RCCM missing in "+locale);
  assert.ok(legal.includes(officialIdNat),"Verified national ID missing in "+locale);
  const contact = readFileSync("out/"+locale+"/contact/index.html","utf8");
  assert.ok(contact.includes("contact@monarquegrp.com"),"Official email missing in "+locale);
  const home=readFileSync(`out/${locale}/index.html`,"utf8");
  const ldJson=[...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(ldJson.length>0,"Structured data missing in "+locale);
  for(const [,json] of ldJson) {
    const parsed=JSON.parse(json);
    const entities=Array.isArray(parsed)?parsed:[parsed];
    const org=entities.find(entity=>entity["@type"]==="Organization");
    const website=entities.find(entity=>entity["@type"]==="WebSite");
    assert.ok(org,"Organization schema missing in "+locale);
    assert.ok(website,"WebSite schema missing in "+locale);
    assert.equal(website.publisher?.["@id"],"https://monarquegrp.com/#organization","WebSite publisher is not linked to the organization");
    assert.equal(org.logo,"https://monarquegrp.com/brand/monarque-mark.svg","Organization logo URL is unexpected");
  }
}

for(const image of ["public/brand/logo-horizontal.svg","public/brand/logo-footer.svg","public/brand/monarque-mark.svg","out/favicon.ico"]) {
  assert.ok(existsSync(image),"Brand asset missing: "+image);
}
for(const image of ["public/brand/logo-horizontal.svg","public/brand/monarque-mark.svg"]) {
  const svg=readFileSync(image,"utf8");
  assert.match(svg,/<svg[\s>]/i,"Invalid SVG root: "+image);
  assert.doesNotMatch(svg,/clip-path=/i,"SVG export contains a clipping mask that hid its artwork: "+image);
}
const robots=readFileSync("out/robots.txt","utf8");
const sitemap=readFileSync("out/sitemap.xml","utf8");
assert.ok(existsSync("out/sitemap.xml"),"Sitemap missing");
assert.equal((sitemap.match(/<loc>/g)||[]).length,22,"Sitemap should contain only canonical public URLs");
assert.doesNotMatch(sitemap,/contact\/recu/,"Sitemap contains the contact confirmation page");
if(ready) {
  assert.match(robots,/Allow:\s*\//i,"Public robots.txt does not allow crawling");
} else {
  assert.match(robots,/Disallow:\s*\//i,"Preview robots.txt does not block indexing");
}
console.log("Static FR/EN routes, legal identity, local SVG brand assets and "+(ready?"public":"preview")+" indexation gates passed.");
